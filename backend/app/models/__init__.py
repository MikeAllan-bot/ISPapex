"""
Database models for the ISP Management System
"""

from .base import (
    BaseModel,
    BaseAuditModel,
    BaseSoftDeleteModel,
    BaseFullModel,
    TimestampMixin,
    UUIDMixin,
    SoftDeleteMixin,
    AuditMixin
)

# Import all models here to ensure they are available for Alembic auto-generation
# and can be imported from app.models

# User and Authentication Models
from .user import User

# Core Business Models
from .customer import Customer, CustomerStatus
from .service_plan import ServicePlan, BillingCycle
from .customer_service import CustomerService, ServiceStatus

# Financial Models  
from .payment import Payment, PaymentMethod, PaymentStatus
from .invoice import Invoice, InvoiceStatus

# Network Infrastructure Models
from .router import Router
from .network import Network
from .ip_address import IPAddress, IPStatus

# System Models
from .activity_log import ActivityLog
from .settings import Settings

# Export all models for easy importing
__all__ = [
    # User Models
    "User",
    
    # Core Business Models
    "Customer", "CustomerStatus",
    "ServicePlan", "BillingCycle", 
    "CustomerService", "ServiceStatus",
    
    # Financial Models
    "Payment", "PaymentMethod", "PaymentStatus",
    "Invoice", "InvoiceStatus",
    
    # Network Models
    "Router",
    "Network", 
    "IPAddress", "IPStatus",
    
    # System Models
    "ActivityLog",
    "Settings"
] 