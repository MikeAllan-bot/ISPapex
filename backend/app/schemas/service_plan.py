from pydantic import BaseModel, Field, validator
from typing import Optional, List
from datetime import datetime
from uuid import UUID
from decimal import Decimal
from app.models.service_plan import BillingCycle


class ServicePlanBaseSchema(BaseModel):
    """Base schema for service plan data"""
    name: str = Field(..., min_length=1, max_length=100, description="Service plan name")
    description: Optional[str] = Field(None, max_length=1000, description="Plan description")
    plan_code: str = Field(..., min_length=1, max_length=20, description="Unique plan code")
    
    # Speed Configuration
    download_speed: int = Field(..., ge=1, le=10000, description="Download speed in Mbps")
    upload_speed: int = Field(..., ge=1, le=10000, description="Upload speed in Mbps")
    
    # Data Limits
    data_limit: Optional[int] = Field(None, ge=1, description="Monthly data limit in GB (null for unlimited)")
    
    # Pricing
    price: Decimal = Field(..., ge=0, description="Plan price")
    currency: str = Field("KES", max_length=3, description="Currency code")
    billing_cycle: BillingCycle = Field(..., description="Billing frequency")
    
    # Fair Usage Policy
    fair_usage_limit: Optional[int] = Field(None, ge=1, description="Fair usage limit in GB")
    throttled_speed: Optional[int] = Field(None, ge=1, description="Speed after FUP limit in Mbps")
    
    # Business Rules
    min_contract_period: int = Field(1, ge=1, description="Minimum contract period in billing cycles")
    setup_fee: Decimal = Field(Decimal('0.00'), ge=0, description="One-time setup fee")
    
    # Configuration
    router_profile_name: Optional[str] = Field(None, max_length=50, description="MikroTik profile name")
    priority: int = Field(0, ge=0, description="Display priority")
    is_featured: bool = Field(False, description="Whether to feature this plan")
    
    # Additional
    features: Optional[str] = Field(None, description="Plan features (JSON)")
    terms_conditions: Optional[str] = Field(None, description="Plan terms and conditions")
    
    @validator('throttled_speed')
    def validate_throttled_speed(cls, v, values):
        """Validate that throttled speed is less than normal speed"""
        if v is not None and 'download_speed' in values:
            if v >= values['download_speed']:
                raise ValueError('Throttled speed must be less than download speed')
        return v


class ServicePlanCreateSchema(ServicePlanBaseSchema):
    """Schema for creating a new service plan"""
    
    class Config:
        schema_extra = {
            "example": {
                "name": "Home Basic 10Mbps",
                "description": "Basic home internet package with 10Mbps speed",
                "plan_code": "HOME_10M",
                "download_speed": 10,
                "upload_speed": 5,
                "data_limit": None,
                "price": 2500.00,
                "currency": "KES",
                "billing_cycle": "monthly",
                "setup_fee": 1000.00,
                "is_featured": False,
                "features": "[\"24/7 Support\", \"No data caps\", \"Fixed IP available\"]"
            }
        }


class ServicePlanUpdateSchema(BaseModel):
    """Schema for updating service plan"""
    name: Optional[str] = Field(None, min_length=1, max_length=100)
    description: Optional[str] = Field(None, max_length=1000)
    download_speed: Optional[int] = Field(None, ge=1, le=10000)
    upload_speed: Optional[int] = Field(None, ge=1, le=10000)
    data_limit: Optional[int] = Field(None, ge=1)
    price: Optional[Decimal] = Field(None, ge=0)
    currency: Optional[str] = Field(None, max_length=3)
    billing_cycle: Optional[BillingCycle] = None
    fair_usage_limit: Optional[int] = Field(None, ge=1)
    throttled_speed: Optional[int] = Field(None, ge=1)
    min_contract_period: Optional[int] = Field(None, ge=1)
    setup_fee: Optional[Decimal] = Field(None, ge=0)
    router_profile_name: Optional[str] = Field(None, max_length=50)
    priority: Optional[int] = Field(None, ge=0)
    is_active: Optional[bool] = None
    is_featured: Optional[bool] = None
    features: Optional[str] = None
    terms_conditions: Optional[str] = None


class ServicePlanResponse(BaseModel):
    """Schema for service plan response data"""
    id: UUID
    name: str
    description: Optional[str]
    plan_code: str
    download_speed: int
    upload_speed: int
    speed_description: str
    data_limit: Optional[int]
    data_description: str
    price: str
    currency: str
    price_description: str
    billing_cycle: str
    billing_description: str
    monthly_price: str
    is_active: bool
    is_featured: bool
    fair_usage_limit: Optional[int]
    throttled_speed: Optional[int]
    has_fair_usage_policy: bool
    router_profile_name: Optional[str]
    priority: int
    min_contract_period: int
    setup_fee: str
    features: Optional[str]
    terms_conditions: Optional[str]
    created_at: datetime
    updated_at: Optional[datetime]
    
    class Config:
        from_attributes = True
        
    @classmethod
    def from_service_plan(cls, service_plan):
        """Create response from ServicePlan model instance"""
        return cls(
            id=service_plan.id,
            name=service_plan.name,
            description=service_plan.description,
            plan_code=service_plan.plan_code,
            download_speed=service_plan.download_speed,
            upload_speed=service_plan.upload_speed,
            speed_description=service_plan.speed_description,
            data_limit=service_plan.data_limit,
            data_description=service_plan.data_description,
            price=str(service_plan.price),
            currency=service_plan.currency,
            price_description=service_plan.price_description,
            billing_cycle=service_plan.billing_cycle,
            billing_description=service_plan.billing_description,
            monthly_price=str(service_plan.get_monthly_price()),
            is_active=service_plan.is_active,
            is_featured=service_plan.is_featured,
            fair_usage_limit=service_plan.fair_usage_limit,
            throttled_speed=service_plan.throttled_speed,
            has_fair_usage_policy=service_plan.has_fair_usage_policy(),
            router_profile_name=service_plan.router_profile_name,
            priority=service_plan.priority,
            min_contract_period=service_plan.min_contract_period,
            setup_fee=str(service_plan.setup_fee),
            features=service_plan.features,
            terms_conditions=service_plan.terms_conditions,
            created_at=service_plan.created_at,
            updated_at=service_plan.updated_at
        )


class ServicePlanListResponse(BaseModel):
    """Schema for service plan list response"""
    plans: List[ServicePlanResponse]
    total: int
    page: int
    size: int
    pages: int


class ServicePlanSearchSchema(BaseModel):
    """Schema for service plan search parameters"""
    query: Optional[str] = Field(None, description="Search term for name or plan code")
    is_active: Optional[bool] = Field(None, description="Filter by active status")
    is_featured: Optional[bool] = Field(None, description="Filter by featured plans")
    billing_cycle: Optional[BillingCycle] = Field(None, description="Filter by billing cycle")
    min_speed: Optional[int] = Field(None, description="Minimum download speed")
    max_speed: Optional[int] = Field(None, description="Maximum download speed")
    min_price: Optional[Decimal] = Field(None, description="Minimum price")
    max_price: Optional[Decimal] = Field(None, description="Maximum price")
    
    # Pagination
    page: int = Field(1, ge=1, description="Page number")
    size: int = Field(20, ge=1, le=100, description="Items per page")
    
    # Sorting
    sort_by: Optional[str] = Field("priority", description="Field to sort by")
    sort_order: Optional[str] = Field("desc", pattern="^(asc|desc)$", description="Sort order") 