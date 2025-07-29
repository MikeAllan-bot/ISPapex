"""
Customer Service Layer

Handles all business logic for customer management including CRUD operations,
search, filtering, customer code generation, and status management.
"""

import uuid
from datetime import datetime, date
from typing import List, Optional, Dict, Any, Tuple
from sqlalchemy import and_, or_, func, desc, asc
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.customer import Customer, CustomerStatus
from app.models.activity_log import ActivityLog
from app.services.base import BaseService
from app.schemas.customer import (
    CustomerCreateSchema,
    CustomerUpdateSchema,
    CustomerSearchSchema,
    CustomerResponse
)


class CustomerService(BaseService[Customer]):
    """
    Customer service class for managing customer operations
    """

    def __init__(self, db: AsyncSession):
        super().__init__(Customer, db)

    async def generate_customer_code(self) -> str:
        """
        Generate unique customer code with auto-incrementing sequence
        Format: CUST-YYYYMM-XXXX (e.g., CUST-202412-0001)
        """
        current_year_month = datetime.now().strftime("%Y%m")
        prefix = f"CUST-{current_year_month}-"
        
        # Find the latest customer code for this month
        result = await self.db.execute(
            self.model.select()
            .where(self.model.customer_code.like(f"{prefix}%"))
            .order_by(desc(self.model.customer_code))
            .limit(1)
        )
        latest_customer = result.scalars().first()
        
        if latest_customer:
            # Extract sequence number and increment
            try:
                sequence_part = latest_customer.customer_code.split('-')[-1]
                next_sequence = int(sequence_part) + 1
            except (ValueError, IndexError):
                next_sequence = 1
        else:
            next_sequence = 1
        
        # Format with leading zeros
        sequence_str = f"{next_sequence:04d}"
        return f"{prefix}{sequence_str}"

    async def create_customer(
        self, 
        customer_data: CustomerCreateSchema, 
        created_by_user_id: Optional[uuid.UUID] = None
    ) -> Customer:
        """
        Create a new customer with auto-generated customer code
        """
        # Generate customer code if not provided
        if not customer_data.customer_code:
            customer_code = await self.generate_customer_code()
        else:
            customer_code = customer_data.customer_code
            # Verify uniqueness
            existing = await self.get_by_customer_code(customer_code)
            if existing:
                raise ValueError(f"Customer code '{customer_code}' already exists")

        # Create customer data dict
        create_data = customer_data.model_dump(exclude={'customer_code'})
        create_data['customer_code'] = customer_code
        create_data['status'] = CustomerStatus.ACTIVE.value
        create_data['is_active'] = True
        create_data['registration_date'] = datetime.now()

        # Create customer
        customer = await self.create(create_data)
        
        # Log activity
        if created_by_user_id:
            await self._log_activity(
                user_id=created_by_user_id,
                action="customer_created",
                entity_type="customer",
                entity_id=customer.id,
                new_values=customer.to_dict(),
                description=f"Created customer {customer.display_name}"
            )
        
        return customer

    async def update_customer(
        self, 
        customer_id: uuid.UUID, 
        customer_data: CustomerUpdateSchema,
        updated_by_user_id: Optional[uuid.UUID] = None
    ) -> Customer:
        """
        Update customer information with audit logging
        """
        # Get existing customer
        existing_customer = await self.get_by_id(customer_id)
        if not existing_customer:
            raise ValueError(f"Customer with ID {customer_id} not found")

        # Store old values for audit
        old_values = existing_customer.to_dict()

        # Update customer
        update_data = customer_data.model_dump(exclude_unset=True)
        customer = await self.update(customer_id, update_data)
        
        # Log activity
        if updated_by_user_id:
            await self._log_activity(
                user_id=updated_by_user_id,
                action="customer_updated",
                entity_type="customer",
                entity_id=customer.id,
                old_values=old_values,
                new_values=customer.to_dict(),
                description=f"Updated customer {customer.display_name}"
            )
        
        return customer

    async def suspend_customer(
        self, 
        customer_id: uuid.UUID, 
        reason: str,
        suspended_by_user_id: Optional[uuid.UUID] = None
    ) -> Customer:
        """
        Suspend customer account
        """
        customer = await self.get_by_id(customer_id)
        if not customer:
            raise ValueError(f"Customer with ID {customer_id} not found")

        if customer.status == CustomerStatus.SUSPENDED.value:
            raise ValueError(f"Customer {customer.display_name} is already suspended")

        old_values = customer.to_dict()
        
        # Update status
        customer = await self.update(customer_id, {
            'status': CustomerStatus.SUSPENDED.value,
            'is_active': False,
            'notes': f"{customer.notes or ''}\n[{datetime.now()}] Suspended: {reason}".strip()
        })

        # Log activity
        if suspended_by_user_id:
            await self._log_activity(
                user_id=suspended_by_user_id,
                action="customer_suspended",
                entity_type="customer",
                entity_id=customer.id,
                old_values=old_values,
                new_values=customer.to_dict(),
                description=f"Suspended customer {customer.display_name} - {reason}"
            )

        return customer

    async def activate_customer(
        self, 
        customer_id: uuid.UUID,
        activated_by_user_id: Optional[uuid.UUID] = None
    ) -> Customer:
        """
        Activate customer account
        """
        customer = await self.get_by_id(customer_id)
        if not customer:
            raise ValueError(f"Customer with ID {customer_id} not found")

        if customer.status == CustomerStatus.ACTIVE.value:
            raise ValueError(f"Customer {customer.display_name} is already active")

        old_values = customer.to_dict()
        
        # Update status
        customer = await self.update(customer_id, {
            'status': CustomerStatus.ACTIVE.value,
            'is_active': True,
            'notes': f"{customer.notes or ''}\n[{datetime.now()}] Activated".strip()
        })

        # Log activity
        if activated_by_user_id:
            await self._log_activity(
                user_id=activated_by_user_id,
                action="customer_activated",
                entity_type="customer",
                entity_id=customer.id,
                old_values=old_values,
                new_values=customer.to_dict(),
                description=f"Activated customer {customer.display_name}"
            )

        return customer

    async def get_by_customer_code(self, customer_code: str) -> Optional[Customer]:
        """
        Get customer by customer code
        """
        result = await self.db.execute(
            self.model.select().where(self.model.customer_code == customer_code)
        )
        return result.scalars().first()

    async def search_customers(
        self, 
        search_params: CustomerSearchSchema
    ) -> Tuple[List[Customer], int]:
        """
        Search customers with filtering, pagination, and sorting
        """
        query = self.model.select()

        # Add search filters
        filters = []

        if search_params.query:
            search_term = f"%{search_params.query}%"
            filters.append(
                or_(
                    self.model.first_name.ilike(search_term),
                    self.model.last_name.ilike(search_term),
                    self.model.email.ilike(search_term),
                    self.model.phone.ilike(search_term),
                    self.model.customer_code.ilike(search_term),
                    self.model.company_name.ilike(search_term),
                    func.concat(self.model.first_name, ' ', self.model.last_name).ilike(search_term)
                )
            )

        if search_params.status:
            filters.append(self.model.status == search_params.status.value)

        if search_params.is_business is not None:
            if search_params.is_business:
                filters.append(self.model.company_name.isnot(None))
            else:
                filters.append(self.model.company_name.is_(None))

        if search_params.created_after:
            filters.append(func.date(self.model.registration_date) >= search_params.created_after)

        if search_params.created_before:
            filters.append(func.date(self.model.registration_date) <= search_params.created_before)

        # Apply filters
        if filters:
            query = query.where(and_(*filters))

        # Get total count
        count_query = query.with_only_columns(func.count())
        total_result = await self.db.execute(count_query)
        total = total_result.scalar()

        # Add sorting
        if search_params.sort_by:
            sort_column = getattr(self.model, search_params.sort_by, self.model.created_at)
            if search_params.sort_order == "desc":
                query = query.order_by(desc(sort_column))
            else:
                query = query.order_by(asc(sort_column))
        else:
            query = query.order_by(desc(self.model.created_at))

        # Add pagination
        offset = (search_params.page - 1) * search_params.size
        query = query.offset(offset).limit(search_params.size)

        # Execute query
        result = await self.db.execute(query)
        customers = result.scalars().all()

        return list(customers), total

    async def get_customer_with_services(self, customer_id: uuid.UUID) -> Optional[Customer]:
        """
        Get customer with their active services loaded
        """
        result = await self.db.execute(
            self.model.select()
            .options(selectinload(self.model.services))
            .where(self.model.id == customer_id)
        )
        return result.scalars().first()

    async def get_customers_due_for_billing(self) -> List[Customer]:
        """
        Get customers who have services due for billing
        """
        from app.models.customer_service import CustomerService as CustomerServiceModel
        
        result = await self.db.execute(
            self.model.select()
            .join(CustomerServiceModel)
            .where(
                and_(
                    self.model.is_active == True,
                    CustomerServiceModel.status == "active",
                    CustomerServiceModel.next_billing_date <= date.today()
                )
            )
            .distinct()
        )
        return result.scalars().all()

    async def get_business_customers(self) -> List[Customer]:
        """
        Get all business customers
        """
        result = await self.db.execute(
            self.model.select()
            .where(self.model.company_name.isnot(None))
            .order_by(self.model.company_name)
        )
        return result.scalars().all()

    async def get_customers_by_status(self, status: CustomerStatus) -> List[Customer]:
        """
        Get customers by status
        """
        result = await self.db.execute(
            self.model.select()
            .where(self.model.status == status.value)
            .order_by(self.model.created_at)
        )
        return result.scalars().all()

    async def _log_activity(
        self,
        user_id: uuid.UUID,
        action: str,
        entity_type: str,
        entity_id: uuid.UUID,
        old_values: Optional[Dict[str, Any]] = None,
        new_values: Optional[Dict[str, Any]] = None,
        description: Optional[str] = None
    ):
        """
        Log customer-related activities
        """
        activity_log = ActivityLog(
            user_id=user_id,
            action=action,
            entity_type=entity_type,
            entity_id=entity_id,
            old_values=old_values,
            new_values=new_values,
            description=description
        )
        self.db.add(activity_log)
        await self.db.flush()

    async def delete_customer(
        self, 
        customer_id: uuid.UUID,
        deleted_by_user_id: Optional[uuid.UUID] = None
    ) -> bool:
        """
        Soft delete customer (deactivate)
        """
        customer = await self.get_by_id(customer_id)
        if not customer:
            raise ValueError(f"Customer with ID {customer_id} not found")

        old_values = customer.to_dict()
        
        # Deactivate instead of hard delete
        customer = await self.update(customer_id, {
            'status': CustomerStatus.TERMINATED.value,
            'is_active': False,
            'notes': f"{customer.notes or ''}\n[{datetime.now()}] Account terminated".strip()
        })

        # Log activity
        if deleted_by_user_id:
            await self._log_activity(
                user_id=deleted_by_user_id,
                action="customer_deleted",
                entity_type="customer",
                entity_id=customer.id,
                old_values=old_values,
                new_values=customer.to_dict(),
                description=f"Terminated customer {customer.display_name}"
            )

        return True

    async def get_customer_statistics(self) -> Dict[str, Any]:
        """
        Get customer statistics for dashboard
        """
        from sqlalchemy import case

        result = await self.db.execute(
            self.model.select().with_only_columns([
                func.count().label('total'),
                func.sum(case((self.model.status == CustomerStatus.ACTIVE.value, 1), else_=0)).label('active'),
                func.sum(case((self.model.status == CustomerStatus.SUSPENDED.value, 1), else_=0)).label('suspended'),
                func.sum(case((self.model.status == CustomerStatus.TERMINATED.value, 1), else_=0)).label('terminated'),
                func.sum(case((self.model.company_name.isnot(None), 1), else_=0)).label('business'),
                func.sum(case((self.model.company_name.is_(None), 1), else_=0)).label('individual'),
                func.count(case((func.date(self.model.registration_date) == date.today(), 1))).label('new_today'),
                func.count(case((func.date(self.model.registration_date) >= date.today().replace(day=1), 1))).label('new_this_month')
            ])
        )
        
        stats = result.first()
        
        return {
            'total_customers': stats.total or 0,
            'active_customers': stats.active or 0,
            'suspended_customers': stats.suspended or 0,
            'terminated_customers': stats.terminated or 0,
            'business_customers': stats.business or 0,
            'individual_customers': stats.individual or 0,
            'new_customers_today': stats.new_today or 0,
            'new_customers_this_month': stats.new_this_month or 0
        } 