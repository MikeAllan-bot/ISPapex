"""
Customer API Endpoints

Provides RESTful API endpoints for customer management including CRUD operations,
search, filtering, status management, and role-based access control.
"""

import uuid
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db_session
from app.api.dependencies import (
    require_admin, 
    require_operator, 
    require_viewer,
    get_current_user,
    get_optional_user
)
from app.models.user import User
from app.services.customer import CustomerService
from app.schemas.customer import (
    CustomerCreateSchema,
    CustomerUpdateSchema,
    CustomerResponse,
    CustomerListResponse,
    CustomerStatusUpdateSchema,
    CustomerSearchSchema
)

router = APIRouter(prefix="/customers", tags=["customers"])


@router.get("/", response_model=CustomerListResponse)
async def list_customers(
    query: Optional[str] = Query(None, description="Search term for customer name, email, phone, or code"),
    status: Optional[str] = Query(None, description="Filter by customer status"),
    is_business: Optional[bool] = Query(None, description="Filter by business customers"),
    created_after: Optional[str] = Query(None, description="Filter by registration date (YYYY-MM-DD)"),
    created_before: Optional[str] = Query(None, description="Filter by registration date (YYYY-MM-DD)"),
    page: int = Query(1, ge=1, description="Page number"),
    size: int = Query(20, ge=1, le=100, description="Items per page"),
    sort_by: Optional[str] = Query("created_at", description="Field to sort by"),
    sort_order: Optional[str] = Query("desc", pattern="^(asc|desc)$", description="Sort order"),
    db: AsyncSession = Depends(get_db_session),
    current_user: User = Depends(require_viewer)  # Read permission required
):
    """
    List customers with search, filtering, and pagination
    
    Requires 'customers:read' permission (Viewer, Operator, or Admin role)
    """
    try:
        # Parse dates if provided
        created_after_date = None
        created_before_date = None
        
        if created_after:
            from datetime import datetime
            created_after_date = datetime.strptime(created_after, "%Y-%m-%d").date()
        
        if created_before:
            from datetime import datetime
            created_before_date = datetime.strptime(created_before, "%Y-%m-%d").date()

        # Create search parameters
        search_params = CustomerSearchSchema(
            query=query,
            status=status,
            is_business=is_business,
            created_after=created_after_date,
            created_before=created_before_date,
            page=page,
            size=size,
            sort_by=sort_by,
            sort_order=sort_order
        )

        # Search customers
        customer_service = CustomerService(db)
        customers, total = await customer_service.search_customers(search_params)

        # Convert to response models
        customer_responses = [CustomerResponse.from_customer(customer) for customer in customers]

        # Calculate pagination
        pages = (total + size - 1) // size

        return CustomerListResponse(
            customers=customer_responses,
            total=total,
            page=page,
            size=size,
            pages=pages
        )

    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error listing customers: {str(e)}"
        )


@router.post("/", response_model=CustomerResponse, status_code=status.HTTP_201_CREATED)
async def create_customer(
    customer_data: CustomerCreateSchema,
    db: AsyncSession = Depends(get_db_session),
    current_user: User = Depends(require_operator)  # Write permission required
):
    """
    Create a new customer
    
    Requires 'customers:write' permission (Operator or Admin role)
    """
    try:
        customer_service = CustomerService(db)
        customer = await customer_service.create_customer(
            customer_data, 
            created_by_user_id=current_user.id
        )
        return CustomerResponse.from_customer(customer)

    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error creating customer: {str(e)}"
        )


@router.get("/{customer_id}", response_model=CustomerResponse)
async def get_customer(
    customer_id: uuid.UUID,
    db: AsyncSession = Depends(get_db_session),
    current_user: User = Depends(require_viewer)  # Read permission required
):
    """
    Get customer by ID
    
    Requires 'customers:read' permission (Viewer, Operator, or Admin role)
    """
    try:
        customer_service = CustomerService(db)
        customer = await customer_service.get_by_id(customer_id)
        
        if not customer:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Customer with ID {customer_id} not found"
            )
        
        return CustomerResponse.from_customer(customer)

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error retrieving customer: {str(e)}"
        )


@router.put("/{customer_id}", response_model=CustomerResponse)
async def update_customer(
    customer_id: uuid.UUID,
    customer_data: CustomerUpdateSchema,
    db: AsyncSession = Depends(get_db_session),
    current_user: User = Depends(require_operator)  # Write permission required
):
    """
    Update customer information
    
    Requires 'customers:write' permission (Operator or Admin role)
    """
    try:
        customer_service = CustomerService(db)
        customer = await customer_service.update_customer(
            customer_id, 
            customer_data, 
            updated_by_user_id=current_user.id
        )
        return CustomerResponse.from_customer(customer)

    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error updating customer: {str(e)}"
        )


@router.delete("/{customer_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_customer(
    customer_id: uuid.UUID,
    db: AsyncSession = Depends(get_db_session),
    current_user: User = Depends(require_admin)  # Admin permission required
):
    """
    Delete customer (soft delete - deactivate account)
    
    Requires 'customers:delete' permission (Admin role only)
    """
    try:
        customer_service = CustomerService(db)
        await customer_service.delete_customer(
            customer_id, 
            deleted_by_user_id=current_user.id
        )

    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error deleting customer: {str(e)}"
        )


@router.post("/{customer_id}/suspend", response_model=CustomerResponse)
async def suspend_customer(
    customer_id: uuid.UUID,
    status_update: CustomerStatusUpdateSchema,
    db: AsyncSession = Depends(get_db_session),
    current_user: User = Depends(require_operator)  # Write permission required
):
    """
    Suspend customer account
    
    Requires 'customers:write' permission (Operator or Admin role)
    """
    try:
        customer_service = CustomerService(db)
        customer = await customer_service.suspend_customer(
            customer_id, 
            reason=status_update.reason or "No reason provided",
            suspended_by_user_id=current_user.id
        )
        return CustomerResponse.from_customer(customer)

    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error suspending customer: {str(e)}"
        )


@router.post("/{customer_id}/activate", response_model=CustomerResponse)
async def activate_customer(
    customer_id: uuid.UUID,
    db: AsyncSession = Depends(get_db_session),
    current_user: User = Depends(require_operator)  # Write permission required
):
    """
    Activate customer account
    
    Requires 'customers:write' permission (Operator or Admin role)
    """
    try:
        customer_service = CustomerService(db)
        customer = await customer_service.activate_customer(
            customer_id, 
            activated_by_user_id=current_user.id
        )
        return CustomerResponse.from_customer(customer)

    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error activating customer: {str(e)}"
        )


@router.get("/{customer_id}/services")
async def get_customer_services(
    customer_id: uuid.UUID,
    db: AsyncSession = Depends(get_db_session),
    current_user: User = Depends(require_viewer)  # Read permission required
):
    """
    Get customer's services
    
    Requires 'customers:read' permission (Viewer, Operator, or Admin role)
    """
    try:
        customer_service = CustomerService(db)
        customer = await customer_service.get_customer_with_services(customer_id)
        
        if not customer:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Customer with ID {customer_id} not found"
            )
        
        # Return customer services data
        services_data = []
        for service in customer.services:
            services_data.append({
                'id': str(service.id),
                'service_plan': {
                    'id': str(service.service_plan.id) if service.service_plan else None,
                    'name': service.service_plan.name if service.service_plan else None,
                    'speed_description': service.service_plan.speed_description if service.service_plan else None
                } if service.service_plan else None,
                'status': service.status,
                'start_date': service.start_date.isoformat() if service.start_date else None,
                'end_date': service.end_date.isoformat() if service.end_date else None,
                'ipv4_address': str(service.ipv4_address) if service.ipv4_address else None,
                'ipv6_address': str(service.ipv6_address) if service.ipv6_address else None,
                'username': service.username,
                'is_active': service.is_active(),
                'is_expired': service.is_expired(),
                'is_due_for_billing': service.is_due_for_billing()
            })
        
        return {
            'customer_id': str(customer.id),
            'customer_name': customer.display_name,
            'services': services_data,
            'total_services': len(services_data)
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error retrieving customer services: {str(e)}"
        )


@router.get("/code/{customer_code}", response_model=CustomerResponse)
async def get_customer_by_code(
    customer_code: str,
    db: AsyncSession = Depends(get_db_session),
    current_user: User = Depends(require_viewer)  # Read permission required
):
    """
    Get customer by customer code
    
    Requires 'customers:read' permission (Viewer, Operator, or Admin role)
    """
    try:
        customer_service = CustomerService(db)
        customer = await customer_service.get_by_customer_code(customer_code)
        
        if not customer:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Customer with code '{customer_code}' not found"
            )
        
        return CustomerResponse.from_customer(customer)

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error retrieving customer: {str(e)}"
        )


@router.get("/stats/dashboard")
async def get_customer_statistics(
    db: AsyncSession = Depends(get_db_session),
    current_user: User = Depends(require_viewer)  # Read permission required
):
    """
    Get customer statistics for dashboard
    
    Requires 'customers:read' permission (Viewer, Operator, or Admin role)
    """
    try:
        customer_service = CustomerService(db)
        stats = await customer_service.get_customer_statistics()
        return stats

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error retrieving customer statistics: {str(e)}"
        )


@router.get("/business/list", response_model=List[CustomerResponse])
async def list_business_customers(
    db: AsyncSession = Depends(get_db_session),
    current_user: User = Depends(require_viewer)  # Read permission required
):
    """
    Get all business customers
    
    Requires 'customers:read' permission (Viewer, Operator, or Admin role)
    """
    try:
        customer_service = CustomerService(db)
        business_customers = await customer_service.get_business_customers()
        return [CustomerResponse.from_customer(customer) for customer in business_customers]

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error retrieving business customers: {str(e)}"
        ) 