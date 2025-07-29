"""
Service Plan Service Layer

Handles all business logic for service plan management including CRUD operations,
search, filtering, plan code generation, and pricing calculations.
"""

import uuid
from datetime import datetime
from typing import List, Optional, Dict, Any, Tuple
from decimal import Decimal
from sqlalchemy import and_, or_, func, desc, asc
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.service_plan import ServicePlan, BillingCycle
from app.models.activity_log import ActivityLog
from app.services.base import BaseService
from app.schemas.service_plan import (
    ServicePlanCreateSchema,
    ServicePlanUpdateSchema,
    ServicePlanSearchSchema,
    ServicePlanResponse
)


class ServicePlanService(BaseService[ServicePlan]):
    """
    Service Plan service class for managing service plan operations
    """

    def __init__(self, db: AsyncSession):
        super().__init__(ServicePlan, db)

    async def generate_plan_code(self, name: str) -> str:
        """
        Generate unique plan code from name
        Format: Based on plan name, e.g., "Home 10Mbps" -> "HOME_10M"
        """
        # Extract speed and create base code
        import re
        
        # Remove common words and clean name
        cleaned_name = re.sub(r'\b(plan|package|internet|mbps|gb)\b', '', name.lower())
        cleaned_name = re.sub(r'[^\w\s]', '', cleaned_name)
        
        # Extract speed if present
        speed_match = re.search(r'(\d+)', name)
        speed_part = f"_{speed_match.group(1)}M" if speed_match else ""
        
        # Create base code from first words
        words = cleaned_name.split()[:2]  # Take first 2 meaningful words
        base_code = "_".join(word.upper() for word in words if len(word) > 2)
        
        if not base_code:
            base_code = "PLAN"
        
        # Add speed if found
        plan_code = f"{base_code}{speed_part}"
        
        # Ensure uniqueness
        counter = 1
        original_code = plan_code
        
        while await self.get_by_plan_code(plan_code):
            plan_code = f"{original_code}_{counter}"
            counter += 1
        
        return plan_code

    async def create_service_plan(
        self, 
        plan_data: ServicePlanCreateSchema, 
        created_by_user_id: Optional[uuid.UUID] = None
    ) -> ServicePlan:
        """
        Create a new service plan with auto-generated plan code if needed
        """
        # Generate plan code if not provided
        if not plan_data.plan_code:
            plan_code = await self.generate_plan_code(plan_data.name)
        else:
            plan_code = plan_data.plan_code
            # Verify uniqueness
            existing = await self.get_by_plan_code(plan_code)
            if existing:
                raise ValueError(f"Plan code '{plan_code}' already exists")

        # Verify name uniqueness
        existing_name = await self.get_by_name(plan_data.name)
        if existing_name:
            raise ValueError(f"Service plan with name '{plan_data.name}' already exists")

        # Create plan data dict
        create_data = plan_data.model_dump(exclude={'plan_code'})
        create_data['plan_code'] = plan_code
        create_data['is_active'] = True

        # Create service plan
        service_plan = await self.create(create_data)
        
        # Log activity
        if created_by_user_id:
            await self._log_activity(
                user_id=created_by_user_id,
                action="service_plan_created",
                entity_type="service_plan",
                entity_id=service_plan.id,
                new_values=service_plan.to_dict(),
                description=f"Created service plan {service_plan.name}"
            )
        
        return service_plan

    async def update_service_plan(
        self, 
        plan_id: uuid.UUID, 
        plan_data: ServicePlanUpdateSchema,
        updated_by_user_id: Optional[uuid.UUID] = None
    ) -> ServicePlan:
        """
        Update service plan information with audit logging
        """
        # Get existing plan
        existing_plan = await self.get_by_id(plan_id)
        if not existing_plan:
            raise ValueError(f"Service plan with ID {plan_id} not found")

        # Check name uniqueness if changing name
        if plan_data.name and plan_data.name != existing_plan.name:
            existing_name = await self.get_by_name(plan_data.name)
            if existing_name:
                raise ValueError(f"Service plan with name '{plan_data.name}' already exists")

        # Store old values for audit
        old_values = existing_plan.to_dict()

        # Update plan
        update_data = plan_data.model_dump(exclude_unset=True)
        service_plan = await self.update(plan_id, update_data)
        
        # Log activity
        if updated_by_user_id:
            await self._log_activity(
                user_id=updated_by_user_id,
                action="service_plan_updated",
                entity_type="service_plan",
                entity_id=service_plan.id,
                old_values=old_values,
                new_values=service_plan.to_dict(),
                description=f"Updated service plan {service_plan.name}"
            )
        
        return service_plan

    async def activate_plan(
        self, 
        plan_id: uuid.UUID,
        activated_by_user_id: Optional[uuid.UUID] = None
    ) -> ServicePlan:
        """
        Activate service plan
        """
        plan = await self.get_by_id(plan_id)
        if not plan:
            raise ValueError(f"Service plan with ID {plan_id} not found")

        if plan.is_active:
            raise ValueError(f"Service plan {plan.name} is already active")

        old_values = plan.to_dict()
        
        # Update status
        plan = await self.update(plan_id, {'is_active': True})

        # Log activity
        if activated_by_user_id:
            await self._log_activity(
                user_id=activated_by_user_id,
                action="service_plan_activated",
                entity_type="service_plan",
                entity_id=plan.id,
                old_values=old_values,
                new_values=plan.to_dict(),
                description=f"Activated service plan {plan.name}"
            )

        return plan

    async def deactivate_plan(
        self, 
        plan_id: uuid.UUID,
        deactivated_by_user_id: Optional[uuid.UUID] = None
    ) -> ServicePlan:
        """
        Deactivate service plan
        """
        plan = await self.get_by_id(plan_id)
        if not plan:
            raise ValueError(f"Service plan with ID {plan_id} not found")

        if not plan.is_active:
            raise ValueError(f"Service plan {plan.name} is already inactive")

        # Check if plan is in use
        active_services = await self.get_active_services_count(plan_id)
        if active_services > 0:
            raise ValueError(f"Cannot deactivate plan {plan.name} - {active_services} active services are using it")

        old_values = plan.to_dict()
        
        # Update status
        plan = await self.update(plan_id, {'is_active': False})

        # Log activity
        if deactivated_by_user_id:
            await self._log_activity(
                user_id=deactivated_by_user_id,
                action="service_plan_deactivated",
                entity_type="service_plan",
                entity_id=plan.id,
                old_values=old_values,
                new_values=plan.to_dict(),
                description=f"Deactivated service plan {plan.name}"
            )

        return plan

    async def get_by_plan_code(self, plan_code: str) -> Optional[ServicePlan]:
        """
        Get service plan by plan code
        """
        result = await self.db.execute(
            self.model.select().where(self.model.plan_code == plan_code)
        )
        return result.scalars().first()

    async def get_by_name(self, name: str) -> Optional[ServicePlan]:
        """
        Get service plan by name
        """
        result = await self.db.execute(
            self.model.select().where(self.model.name == name)
        )
        return result.scalars().first()

    async def search_service_plans(
        self, 
        search_params: ServicePlanSearchSchema
    ) -> Tuple[List[ServicePlan], int]:
        """
        Search service plans with filtering, pagination, and sorting
        """
        query = self.model.select()

        # Add search filters
        filters = []

        if search_params.query:
            search_term = f"%{search_params.query}%"
            filters.append(
                or_(
                    self.model.name.ilike(search_term),
                    self.model.plan_code.ilike(search_term),
                    self.model.description.ilike(search_term)
                )
            )

        if search_params.is_active is not None:
            filters.append(self.model.is_active == search_params.is_active)

        if search_params.is_featured is not None:
            filters.append(self.model.is_featured == search_params.is_featured)

        if search_params.billing_cycle:
            filters.append(self.model.billing_cycle == search_params.billing_cycle.value)

        if search_params.min_speed:
            filters.append(self.model.download_speed >= search_params.min_speed)

        if search_params.max_speed:
            filters.append(self.model.download_speed <= search_params.max_speed)

        if search_params.min_price:
            filters.append(self.model.price >= search_params.min_price)

        if search_params.max_price:
            filters.append(self.model.price <= search_params.max_price)

        # Apply filters
        if filters:
            query = query.where(and_(*filters))

        # Get total count
        count_query = query.with_only_columns(func.count())
        total_result = await self.db.execute(count_query)
        total = total_result.scalar()

        # Add sorting
        if search_params.sort_by:
            sort_column = getattr(self.model, search_params.sort_by, self.model.priority)
            if search_params.sort_order == "desc":
                query = query.order_by(desc(sort_column))
            else:
                query = query.order_by(asc(sort_column))
        else:
            # Default sorting by priority (higher first) then by name
            query = query.order_by(desc(self.model.priority), self.model.name)

        # Add pagination
        offset = (search_params.page - 1) * search_params.size
        query = query.offset(offset).limit(search_params.size)

        # Execute query
        result = await self.db.execute(query)
        plans = result.scalars().all()

        return list(plans), total

    async def get_featured_plans(self) -> List[ServicePlan]:
        """
        Get featured service plans
        """
        result = await self.db.execute(
            self.model.select()
            .where(and_(self.model.is_active == True, self.model.is_featured == True))
            .order_by(desc(self.model.priority), self.model.name)
        )
        return result.scalars().all()

    async def get_active_plans(self) -> List[ServicePlan]:
        """
        Get all active service plans
        """
        result = await self.db.execute(
            self.model.select()
            .where(self.model.is_active == True)
            .order_by(desc(self.model.priority), self.model.name)
        )
        return result.scalars().all()

    async def get_plans_by_billing_cycle(self, billing_cycle: BillingCycle) -> List[ServicePlan]:
        """
        Get plans by billing cycle
        """
        result = await self.db.execute(
            self.model.select()
            .where(and_(
                self.model.is_active == True,
                self.model.billing_cycle == billing_cycle.value
            ))
            .order_by(self.model.price)
        )
        return result.scalars().all()

    async def get_plans_by_speed_range(
        self, 
        min_speed: int, 
        max_speed: int
    ) -> List[ServicePlan]:
        """
        Get plans within speed range
        """
        result = await self.db.execute(
            self.model.select()
            .where(and_(
                self.model.is_active == True,
                self.model.download_speed >= min_speed,
                self.model.download_speed <= max_speed
            ))
            .order_by(self.model.download_speed, self.model.price)
        )
        return result.scalars().all()

    async def get_active_services_count(self, plan_id: uuid.UUID) -> int:
        """
        Get count of active customer services using this plan
        """
        from app.models.customer_service import CustomerService
        
        result = await self.db.execute(
            CustomerService.select().with_only_columns(func.count())
            .where(and_(
                CustomerService.service_plan_id == plan_id,
                CustomerService.status == "active"
            ))
        )
        return result.scalar() or 0

    async def get_plan_statistics(self) -> Dict[str, Any]:
        """
        Get service plan statistics for dashboard
        """
        from sqlalchemy import case

        result = await self.db.execute(
            self.model.select().with_only_columns([
                func.count().label('total'),
                func.sum(case((self.model.is_active == True, 1), else_=0)).label('active'),
                func.sum(case((self.model.is_featured == True, 1), else_=0)).label('featured'),
                func.avg(self.model.price).label('avg_price'),
                func.min(self.model.price).label('min_price'),
                func.max(self.model.price).label('max_price'),
                func.avg(self.model.download_speed).label('avg_speed'),
                func.min(self.model.download_speed).label('min_speed'),
                func.max(self.model.download_speed).label('max_speed')
            ])
        )
        
        stats = result.first()
        
        return {
            'total_plans': stats.total or 0,
            'active_plans': stats.active or 0,
            'featured_plans': stats.featured or 0,
            'average_price': float(stats.avg_price) if stats.avg_price else 0,
            'min_price': float(stats.min_price) if stats.min_price else 0,
            'max_price': float(stats.max_price) if stats.max_price else 0,
            'average_speed': float(stats.avg_speed) if stats.avg_speed else 0,
            'min_speed': stats.min_speed or 0,
            'max_speed': stats.max_speed or 0
        }

    async def calculate_prorated_price(
        self, 
        plan_id: uuid.UUID, 
        start_date: datetime, 
        end_date: datetime
    ) -> Decimal:
        """
        Calculate prorated price for partial billing period
        """
        plan = await self.get_by_id(plan_id)
        if not plan:
            raise ValueError(f"Service plan with ID {plan_id} not found")

        # Calculate days
        total_days = (end_date - start_date).days + 1

        # Calculate price based on billing cycle
        if plan.billing_cycle == BillingCycle.DAILY.value:
            return plan.price * total_days
        elif plan.billing_cycle == BillingCycle.WEEKLY.value:
            weeks = total_days / 7
            return plan.price * Decimal(str(weeks))
        elif plan.billing_cycle == BillingCycle.MONTHLY.value:
            # Assume 30 days per month for proration
            months = total_days / 30
            return plan.price * Decimal(str(months))
        elif plan.billing_cycle == BillingCycle.QUARTERLY.value:
            quarters = total_days / 90
            return plan.price * Decimal(str(quarters))
        elif plan.billing_cycle == BillingCycle.YEARLY.value:
            years = total_days / 365
            return plan.price * Decimal(str(years))
        else:
            return plan.price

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
        Log service plan related activities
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

    async def delete_service_plan(
        self, 
        plan_id: uuid.UUID,
        deleted_by_user_id: Optional[uuid.UUID] = None
    ) -> bool:
        """
        Delete service plan (only if not in use)
        """
        plan = await self.get_by_id(plan_id)
        if not plan:
            raise ValueError(f"Service plan with ID {plan_id} not found")

        # Check if plan is in use
        active_services = await self.get_active_services_count(plan_id)
        if active_services > 0:
            raise ValueError(f"Cannot delete plan {plan.name} - {active_services} active services are using it")

        old_values = plan.to_dict()
        
        # Perform soft delete by deactivating
        await self.update(plan_id, {'is_active': False})

        # Log activity
        if deleted_by_user_id:
            await self._log_activity(
                user_id=deleted_by_user_id,
                action="service_plan_deleted",
                entity_type="service_plan",
                entity_id=plan.id,
                old_values=old_values,
                description=f"Deleted service plan {plan.name}"
            )

        return True 