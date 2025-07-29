"""
Service Plan API Endpoints

Provides RESTful API endpoints for service plan management including CRUD operations,
search, filtering, pricing, and role-based access control.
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
from app.services.service_plan import ServicePlanService
from app.schemas.service_plan import (
    ServicePlanCreateSchema,
    ServicePlanUpdateSchema,
    ServicePlanResponse,
    ServicePlanListResponse,
    ServicePlanSearchSchema
)

router = APIRouter(prefix="/service-plans", tags=["service-plans"])


@router.get("/", response_model=ServicePlanListResponse)
async def list_service_plans(
    query: Optional[str] = Query(None, description="Search term for plan name or code"),
    is_active: Optional[bool] = Query(None, description="Filter by active status"),
    is_featured: Optional[bool] = Query(None, description="Filter by featured plans"),
    billing_cycle: Optional[str] = Query(None, description="Filter by billing cycle"),
    min_speed: Optional[int] = Query(None, ge=1, description="Minimum download speed (Mbps)"),
    max_speed: Optional[int] = Query(None, ge=1, description="Maximum download speed (Mbps)"),
    min_price: Optional[float] = Query(None, ge=0, description="Minimum price"),
    max_price: Optional[float] = Query(None, ge=0, description="Maximum price"),
    page: int = Query(1, ge=1, description="Page number"),
    size: int = Query(20, ge=1, le=100, description="Items per page"),
    sort_by: Optional[str] = Query("priority", description="Field to sort by"),
    sort_order: Optional[str] = Query("desc", pattern="^(asc|desc)$", description="Sort order"),
    db: AsyncSession = Depends(get_db_session),
    current_user: User = Depends(require_viewer)  # Read permission required
):
    """
    List service plans with search, filtering, and pagination
    
    Requires 'service_plans:read' permission (Viewer, Operator, or Admin role)
    """
    try:
        # Create search parameters
        search_params = ServicePlanSearchSchema(
            query=query,
            is_active=is_active,
            is_featured=is_featured,
            billing_cycle=billing_cycle,
            min_speed=min_speed,
            max_speed=max_speed,
            min_price=min_price,
            max_price=max_price,
            page=page,
            size=size,
            sort_by=sort_by,
            sort_order=sort_order
        )

        # Search service plans
        service_plan_service = ServicePlanService(db)
        plans, total = await service_plan_service.search_service_plans(search_params)

        # Convert to response models
        plan_responses = [ServicePlanResponse.from_service_plan(plan) for plan in plans]

        # Calculate pagination
        pages = (total + size - 1) // size

        return ServicePlanListResponse(
            plans=plan_responses,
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
            detail=f"Error listing service plans: {str(e)}"
        )


@router.post("/", response_model=ServicePlanResponse, status_code=status.HTTP_201_CREATED)
async def create_service_plan(
    plan_data: ServicePlanCreateSchema,
    db: AsyncSession = Depends(get_db_session),
    current_user: User = Depends(require_admin)  # Admin permission required
):
    """
    Create a new service plan
    
    Requires 'service_plans:write' permission (Admin role only)
    """
    try:
        service_plan_service = ServicePlanService(db)
        service_plan = await service_plan_service.create_service_plan(
            plan_data, 
            created_by_user_id=current_user.id
        )
        return ServicePlanResponse.from_service_plan(service_plan)

    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error creating service plan: {str(e)}"
        )


@router.get("/{plan_id}", response_model=ServicePlanResponse)
async def get_service_plan(
    plan_id: uuid.UUID,
    db: AsyncSession = Depends(get_db_session),
    current_user: User = Depends(require_viewer)  # Read permission required
):
    """
    Get service plan by ID
    
    Requires 'service_plans:read' permission (Viewer, Operator, or Admin role)
    """
    try:
        service_plan_service = ServicePlanService(db)
        service_plan = await service_plan_service.get_by_id(plan_id)
        
        if not service_plan:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Service plan with ID {plan_id} not found"
            )
        
        return ServicePlanResponse.from_service_plan(service_plan)

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error retrieving service plan: {str(e)}"
        )


@router.put("/{plan_id}", response_model=ServicePlanResponse)
async def update_service_plan(
    plan_id: uuid.UUID,
    plan_data: ServicePlanUpdateSchema,
    db: AsyncSession = Depends(get_db_session),
    current_user: User = Depends(require_admin)  # Admin permission required
):
    """
    Update service plan information
    
    Requires 'service_plans:write' permission (Admin role only)
    """
    try:
        service_plan_service = ServicePlanService(db)
        service_plan = await service_plan_service.update_service_plan(
            plan_id, 
            plan_data, 
            updated_by_user_id=current_user.id
        )
        return ServicePlanResponse.from_service_plan(service_plan)

    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error updating service plan: {str(e)}"
        )


@router.delete("/{plan_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_service_plan(
    plan_id: uuid.UUID,
    db: AsyncSession = Depends(get_db_session),
    current_user: User = Depends(require_admin)  # Admin permission required
):
    """
    Delete service plan (only if not in use)
    
    Requires 'service_plans:delete' permission (Admin role only)
    """
    try:
        service_plan_service = ServicePlanService(db)
        await service_plan_service.delete_service_plan(
            plan_id, 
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
            detail=f"Error deleting service plan: {str(e)}"
        )


@router.post("/{plan_id}/activate", response_model=ServicePlanResponse)
async def activate_service_plan(
    plan_id: uuid.UUID,
    db: AsyncSession = Depends(get_db_session),
    current_user: User = Depends(require_admin)  # Admin permission required
):
    """
    Activate service plan
    
    Requires 'service_plans:write' permission (Admin role only)
    """
    try:
        service_plan_service = ServicePlanService(db)
        service_plan = await service_plan_service.activate_plan(
            plan_id, 
            activated_by_user_id=current_user.id
        )
        return ServicePlanResponse.from_service_plan(service_plan)

    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error activating service plan: {str(e)}"
        )


@router.post("/{plan_id}/deactivate", response_model=ServicePlanResponse)
async def deactivate_service_plan(
    plan_id: uuid.UUID,
    db: AsyncSession = Depends(get_db_session),
    current_user: User = Depends(require_admin)  # Admin permission required
):
    """
    Deactivate service plan
    
    Requires 'service_plans:write' permission (Admin role only)
    """
    try:
        service_plan_service = ServicePlanService(db)
        service_plan = await service_plan_service.deactivate_plan(
            plan_id, 
            deactivated_by_user_id=current_user.id
        )
        return ServicePlanResponse.from_service_plan(service_plan)

    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error deactivating service plan: {str(e)}"
        )


@router.get("/code/{plan_code}", response_model=ServicePlanResponse)
async def get_service_plan_by_code(
    plan_code: str,
    db: AsyncSession = Depends(get_db_session),
    current_user: User = Depends(require_viewer)  # Read permission required
):
    """
    Get service plan by plan code
    
    Requires 'service_plans:read' permission (Viewer, Operator, or Admin role)
    """
    try:
        service_plan_service = ServicePlanService(db)
        service_plan = await service_plan_service.get_by_plan_code(plan_code)
        
        if not service_plan:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Service plan with code '{plan_code}' not found"
            )
        
        return ServicePlanResponse.from_service_plan(service_plan)

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error retrieving service plan: {str(e)}"
        )


@router.get("/featured/list", response_model=List[ServicePlanResponse])
async def list_featured_plans(
    db: AsyncSession = Depends(get_db_session),
    current_user: Optional[User] = Depends(get_optional_user)  # Public endpoint
):
    """
    Get featured service plans (public endpoint)
    
    Can be accessed without authentication for customer-facing interfaces
    """
    try:
        service_plan_service = ServicePlanService(db)
        featured_plans = await service_plan_service.get_featured_plans()
        return [ServicePlanResponse.from_service_plan(plan) for plan in featured_plans]

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error retrieving featured plans: {str(e)}"
        )


@router.get("/active/list", response_model=List[ServicePlanResponse])
async def list_active_plans(
    db: AsyncSession = Depends(get_db_session),
    current_user: Optional[User] = Depends(get_optional_user)  # Public endpoint
):
    """
    Get all active service plans (public endpoint)
    
    Can be accessed without authentication for customer-facing interfaces
    """
    try:
        service_plan_service = ServicePlanService(db)
        active_plans = await service_plan_service.get_active_plans()
        return [ServicePlanResponse.from_service_plan(plan) for plan in active_plans]

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error retrieving active plans: {str(e)}"
        )


@router.get("/billing/{billing_cycle}", response_model=List[ServicePlanResponse])
async def get_plans_by_billing_cycle(
    billing_cycle: str,
    db: AsyncSession = Depends(get_db_session),
    current_user: User = Depends(require_viewer)  # Read permission required
):
    """
    Get plans by billing cycle
    
    Requires 'service_plans:read' permission (Viewer, Operator, or Admin role)
    """
    try:
        # Validate billing cycle
        from app.models.service_plan import BillingCycle
        try:
            cycle_enum = BillingCycle(billing_cycle)
        except ValueError:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Invalid billing cycle: {billing_cycle}"
            )

        service_plan_service = ServicePlanService(db)
        plans = await service_plan_service.get_plans_by_billing_cycle(cycle_enum)
        return [ServicePlanResponse.from_service_plan(plan) for plan in plans]

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error retrieving plans: {str(e)}"
        )


@router.get("/speed-range/{min_speed}/{max_speed}", response_model=List[ServicePlanResponse])
async def get_plans_by_speed_range(
    min_speed: int,
    max_speed: int,
    db: AsyncSession = Depends(get_db_session),
    current_user: User = Depends(require_viewer)  # Read permission required
):
    """
    Get plans within speed range
    
    Requires 'service_plans:read' permission (Viewer, Operator, or Admin role)
    """
    try:
        if min_speed < 1 or max_speed < min_speed:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid speed range"
            )

        service_plan_service = ServicePlanService(db)
        plans = await service_plan_service.get_plans_by_speed_range(min_speed, max_speed)
        return [ServicePlanResponse.from_service_plan(plan) for plan in plans]

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error retrieving plans: {str(e)}"
        )


@router.get("/{plan_id}/usage-count")
async def get_plan_usage_count(
    plan_id: uuid.UUID,
    db: AsyncSession = Depends(get_db_session),
    current_user: User = Depends(require_viewer)  # Read permission required
):
    """
    Get count of active services using this plan
    
    Requires 'service_plans:read' permission (Viewer, Operator, or Admin role)
    """
    try:
        service_plan_service = ServicePlanService(db)
        
        # Check if plan exists
        plan = await service_plan_service.get_by_id(plan_id)
        if not plan:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Service plan with ID {plan_id} not found"
            )
        
        active_services = await service_plan_service.get_active_services_count(plan_id)
        
        return {
            'plan_id': str(plan_id),
            'plan_name': plan.name,
            'active_services_count': active_services,
            'can_be_deleted': active_services == 0
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error retrieving plan usage: {str(e)}"
        )


@router.get("/stats/dashboard")
async def get_service_plan_statistics(
    db: AsyncSession = Depends(get_db_session),
    current_user: User = Depends(require_viewer)  # Read permission required
):
    """
    Get service plan statistics for dashboard
    
    Requires 'service_plans:read' permission (Viewer, Operator, or Admin role)
    """
    try:
        service_plan_service = ServicePlanService(db)
        stats = await service_plan_service.get_plan_statistics()
        return stats

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error retrieving service plan statistics: {str(e)}"
        )


@router.post("/{plan_id}/calculate-prorated")
async def calculate_prorated_price(
    plan_id: uuid.UUID,
    start_date: str = Query(..., description="Start date (YYYY-MM-DD)"),
    end_date: str = Query(..., description="End date (YYYY-MM-DD)"),
    db: AsyncSession = Depends(get_db_session),
    current_user: User = Depends(require_operator)  # Write permission for pricing calculations
):
    """
    Calculate prorated price for partial billing period
    
    Requires 'service_plans:read' permission (Operator or Admin role)
    """
    try:
        from datetime import datetime
        
        # Parse dates
        try:
            start_datetime = datetime.strptime(start_date, "%Y-%m-%d")
            end_datetime = datetime.strptime(end_date, "%Y-%m-%d")
        except ValueError:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid date format. Use YYYY-MM-DD"
            )
        
        if end_datetime < start_datetime:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="End date must be after start date"
            )

        service_plan_service = ServicePlanService(db)
        prorated_price = await service_plan_service.calculate_prorated_price(
            plan_id, start_datetime, end_datetime
        )
        
        # Get plan info for context
        plan = await service_plan_service.get_by_id(plan_id)
        
        total_days = (end_datetime - start_datetime).days + 1
        
        return {
            'plan_id': str(plan_id),
            'plan_name': plan.name,
            'regular_price': str(plan.price),
            'billing_cycle': plan.billing_cycle,
            'start_date': start_date,
            'end_date': end_date,
            'total_days': total_days,
            'prorated_price': str(prorated_price),
            'currency': plan.currency
        }

    except HTTPException:
        raise
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error calculating prorated price: {str(e)}"
        ) 