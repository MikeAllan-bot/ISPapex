from sqlalchemy import Column, String, Text, Integer, Numeric, Boolean, Index
from sqlalchemy.orm import relationship
from app.models.base import BaseModel
from decimal import Decimal
import enum


class BillingCycle(str, enum.Enum):
    """Billing cycle enumeration"""
    DAILY = "daily"
    WEEKLY = "weekly"
    MONTHLY = "monthly"
    QUARTERLY = "quarterly"
    YEARLY = "yearly"


class ServicePlan(BaseModel):
    """
    Service Plan model for internet service packages
    
    Defines the different internet service plans available to customers,
    including speed limits, data caps, pricing, and billing cycles.
    """
    __tablename__ = "service_plans"
    
    # Plan Information
    name = Column(String(100), nullable=False, unique=True, index=True,
                 comment="Service plan name")
    description = Column(Text, nullable=True, comment="Detailed plan description")
    plan_code = Column(String(20), unique=True, nullable=False, index=True,
                      comment="Unique plan identifier code")
    
    # Speed Configuration (in Mbps)
    download_speed = Column(Integer, nullable=False, comment="Download speed in Mbps")
    upload_speed = Column(Integer, nullable=False, comment="Upload speed in Mbps")
    
    # Data Limits (in GB, NULL for unlimited)
    data_limit = Column(Integer, nullable=True, comment="Monthly data limit in GB (NULL = unlimited)")
    
    # Pricing
    price = Column(Numeric(10, 2), nullable=False, comment="Plan price")
    currency = Column(String(3), nullable=False, default="KES", comment="Currency code")
    
    # Billing Configuration
    billing_cycle = Column(String(20), nullable=False, default=BillingCycle.MONTHLY.value,
                          comment="Billing frequency")
    
    # Plan Status
    is_active = Column(Boolean, nullable=False, default=True, index=True,
                      comment="Whether plan is available for new subscriptions")
    is_featured = Column(Boolean, nullable=False, default=False,
                        comment="Whether to feature this plan")
    
    # Fair Usage Policy
    fair_usage_limit = Column(Integer, nullable=True, 
                             comment="Fair usage limit in GB (NULL = no FUP)")
    throttled_speed = Column(Integer, nullable=True,
                           comment="Speed after FUP limit in Mbps")
    
    # Technical Configuration
    router_profile_name = Column(String(50), nullable=True,
                               comment="MikroTik router profile name")
    priority = Column(Integer, nullable=False, default=0,
                     comment="Display priority (higher = shown first)")
    
    # Business Rules
    min_contract_period = Column(Integer, nullable=False, default=1,
                               comment="Minimum contract period in billing cycles")
    setup_fee = Column(Numeric(10, 2), nullable=False, default=Decimal('0.00'),
                      comment="One-time setup fee")
    
    # Additional Features
    features = Column(Text, nullable=True, comment="JSON array of plan features")
    terms_conditions = Column(Text, nullable=True, comment="Plan-specific terms and conditions")
    
    # Relationships
    customer_services = relationship("CustomerService", back_populates="service_plan", lazy="select")
    
    # Database Indexes
    __table_args__ = (
        Index('idx_service_plan_active_priority', 'is_active', 'priority'),
        Index('idx_service_plan_speed', 'download_speed', 'upload_speed'),
        Index('idx_service_plan_price', 'price'),
        Index('idx_service_plan_billing', 'billing_cycle'),
    )
    
    def __repr__(self):
        return f"<ServicePlan(code='{self.plan_code}', name='{self.name}', speed='{self.download_speed}Mbps')>"
    
    @property
    def speed_description(self) -> str:
        """Get human-readable speed description"""
        if self.download_speed == self.upload_speed:
            return f"{self.download_speed} Mbps"
        return f"{self.download_speed}/{self.upload_speed} Mbps"
    
    @property
    def data_description(self) -> str:
        """Get human-readable data limit description"""
        if self.data_limit is None:
            return "Unlimited"
        return f"{self.data_limit} GB"
    
    @property
    def price_description(self) -> str:
        """Get formatted price with currency"""
        return f"{self.currency} {self.price:,.2f}"
    
    @property
    def billing_description(self) -> str:
        """Get human-readable billing cycle"""
        cycle_map = {
            BillingCycle.DAILY: "Daily",
            BillingCycle.WEEKLY: "Weekly", 
            BillingCycle.MONTHLY: "Monthly",
            BillingCycle.QUARTERLY: "Quarterly",
            BillingCycle.YEARLY: "Yearly"
        }
        return cycle_map.get(self.billing_cycle, self.billing_cycle.title())
    
    def has_data_limit(self) -> bool:
        """Check if plan has data limit"""
        return self.data_limit is not None
    
    def has_fair_usage_policy(self) -> bool:
        """Check if plan has fair usage policy"""
        return self.fair_usage_limit is not None
    
    def get_monthly_price(self) -> Decimal:
        """Calculate monthly equivalent price"""
        if self.billing_cycle == BillingCycle.DAILY:
            return self.price * 30
        elif self.billing_cycle == BillingCycle.WEEKLY:
            return self.price * 4.33
        elif self.billing_cycle == BillingCycle.MONTHLY:
            return self.price
        elif self.billing_cycle == BillingCycle.QUARTERLY:
            return self.price / 3
        elif self.billing_cycle == BillingCycle.YEARLY:
            return self.price / 12
        return self.price
    
    def to_dict(self):
        """Convert service plan to dictionary for JSON serialization"""
        return {
            'id': str(self.id),
            'name': self.name,
            'description': self.description,
            'plan_code': self.plan_code,
            'download_speed': self.download_speed,
            'upload_speed': self.upload_speed,
            'speed_description': self.speed_description,
            'data_limit': self.data_limit,
            'data_description': self.data_description,
            'price': str(self.price),
            'currency': self.currency,
            'price_description': self.price_description,
            'billing_cycle': self.billing_cycle,
            'billing_description': self.billing_description,
            'monthly_price': str(self.get_monthly_price()),
            'is_active': self.is_active,
            'is_featured': self.is_featured,
            'fair_usage_limit': self.fair_usage_limit,
            'throttled_speed': self.throttled_speed,
            'has_fair_usage_policy': self.has_fair_usage_policy(),
            'router_profile_name': self.router_profile_name,
            'priority': self.priority,
            'min_contract_period': self.min_contract_period,
            'setup_fee': str(self.setup_fee),
            'features': self.features,
            'terms_conditions': self.terms_conditions,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        } 