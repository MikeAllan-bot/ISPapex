from sqlalchemy import Column, String, Date, ForeignKey, Index, DateTime
from sqlalchemy.dialects.postgresql import INET, UUID
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.models.base import BaseModel
import enum
import uuid


class ServiceStatus(str, enum.Enum):
    """Customer service status enumeration"""
    ACTIVE = "active"
    SUSPENDED = "suspended"
    EXPIRED = "expired"
    CANCELLED = "cancelled"
    PENDING = "pending"


class CustomerService(BaseModel):
    """
    Customer Service model for active service subscriptions
    
    Links customers to their service plans and tracks connection details,
    IP assignments, router configurations, and service status.
    """
    __tablename__ = "customer_services"
    
    # Foreign Keys
    customer_id = Column(UUID(as_uuid=True), ForeignKey('customers.id'), nullable=False,
                        comment="Reference to customer")
    service_plan_id = Column(UUID(as_uuid=True), ForeignKey('service_plans.id'), nullable=False,
                           comment="Reference to service plan")
    router_id = Column(UUID(as_uuid=True), ForeignKey('routers.id'), nullable=True,
                      comment="Reference to assigned router")
    
    # Service Period
    start_date = Column(Date, nullable=False, default=func.current_date(),
                       comment="Service start date")
    end_date = Column(Date, nullable=True, comment="Service end date (NULL = ongoing)")
    
    # Network Configuration
    ipv4_address = Column(INET, nullable=True, unique=True, index=True,
                         comment="Assigned IPv4 address")
    ipv6_address = Column(INET, nullable=True, index=True,
                         comment="Assigned IPv6 address")
    
    # Router Authentication
    username = Column(String(50), nullable=False, unique=True, index=True,
                     comment="Username for router authentication")
    password = Column(String(100), nullable=False, comment="Password for router authentication")
    
    # Service Status
    status = Column(String(20), nullable=False, default=ServiceStatus.ACTIVE.value, index=True,
                   comment="Current service status")
    
    # Service Details
    installation_date = Column(Date, nullable=True, comment="Date service was installed")
    activation_date = Column(Date, nullable=True, comment="Date service was activated")
    suspension_date = Column(Date, nullable=True, comment="Date service was suspended")
    suspension_reason = Column(String(255), nullable=True, comment="Reason for suspension")
    
    # Billing Information
    last_billing_date = Column(Date, nullable=True, comment="Date of last billing")
    next_billing_date = Column(Date, nullable=True, comment="Date of next billing")
    
    # Technical Configuration
    mac_address = Column(String(17), nullable=True, comment="Customer device MAC address")
    static_ip = Column(INET, nullable=True, comment="Static IP if different from assigned IP")
    vlan_id = Column(String(10), nullable=True, comment="VLAN ID for customer")
    
    # Service Notes
    installation_notes = Column(String(500), nullable=True, comment="Installation notes")
    support_notes = Column(String(500), nullable=True, comment="Support and technical notes")
    
    # Relationships
    customer = relationship("Customer", back_populates="services")
    service_plan = relationship("ServicePlan", back_populates="customer_services")
    router = relationship("Router", back_populates="customer_services")
    payments = relationship("Payment", back_populates="service", lazy="select")
    invoices = relationship("Invoice", back_populates="service", lazy="select")
    
    # Database Indexes
    __table_args__ = (
        Index('idx_customer_service_customer_status', 'customer_id', 'status'),
        Index('idx_customer_service_dates', 'start_date', 'end_date'),
        Index('idx_customer_service_billing', 'next_billing_date'),
        Index('idx_customer_service_router', 'router_id'),
        Index('idx_customer_service_active', 'status', 'start_date'),
    )
    
    def __repr__(self):
        return f"<CustomerService(customer_id='{self.customer_id}', plan='{self.service_plan.name if self.service_plan else 'Unknown'}', status='{self.status}')>"
    
    def is_active(self) -> bool:
        """Check if service is currently active"""
        return self.status == ServiceStatus.ACTIVE.value
    
    def is_suspended(self) -> bool:
        """Check if service is suspended"""
        return self.status == ServiceStatus.SUSPENDED.value
    
    def is_expired(self) -> bool:
        """Check if service has expired"""
        from datetime import date
        return (self.status == ServiceStatus.EXPIRED.value or 
                (self.end_date and self.end_date < date.today()))
    
    def days_until_expiry(self) -> int:
        """Calculate days until service expires"""
        if not self.end_date:
            return None
        from datetime import date
        delta = self.end_date - date.today()
        return delta.days
    
    def is_due_for_billing(self) -> bool:
        """Check if service is due for billing"""
        if not self.next_billing_date:
            return False
        from datetime import date
        return self.next_billing_date <= date.today()
    
    def generate_username(self) -> str:
        """Generate unique username for router authentication"""
        if self.customer:
            base = f"{self.customer.customer_code}_{self.service_plan.plan_code}"
            return base.lower().replace('-', '_')
        return f"user_{str(uuid.uuid4())[:8]}"
    
    def generate_password(self) -> str:
        """Generate secure password for router authentication"""
        import secrets
        import string
        alphabet = string.ascii_letters + string.digits
        return ''.join(secrets.choice(alphabet) for _ in range(12))
    
    def get_connection_info(self) -> dict:
        """Get connection information for customer"""
        return {
            'username': self.username,
            'password': self.password,
            'ipv4_address': str(self.ipv4_address) if self.ipv4_address else None,
            'ipv6_address': str(self.ipv6_address) if self.ipv6_address else None,
            'router': self.router.name if self.router else None,
            'service_plan': self.service_plan.name if self.service_plan else None,
            'status': self.status
        }
    
    def to_dict(self):
        """Convert customer service to dictionary for JSON serialization"""
        return {
            'id': str(self.id),
            'customer_id': str(self.customer_id),
            'service_plan_id': str(self.service_plan_id),
            'router_id': str(self.router_id) if self.router_id else None,
            'start_date': self.start_date.isoformat() if self.start_date else None,
            'end_date': self.end_date.isoformat() if self.end_date else None,
            'ipv4_address': str(self.ipv4_address) if self.ipv4_address else None,
            'ipv6_address': str(self.ipv6_address) if self.ipv6_address else None,
            'username': self.username,
            'status': self.status,
            'installation_date': self.installation_date.isoformat() if self.installation_date else None,
            'activation_date': self.activation_date.isoformat() if self.activation_date else None,
            'suspension_date': self.suspension_date.isoformat() if self.suspension_date else None,
            'suspension_reason': self.suspension_reason,
            'last_billing_date': self.last_billing_date.isoformat() if self.last_billing_date else None,
            'next_billing_date': self.next_billing_date.isoformat() if self.next_billing_date else None,
            'mac_address': self.mac_address,
            'static_ip': str(self.static_ip) if self.static_ip else None,
            'vlan_id': self.vlan_id,
            'is_active': self.is_active(),
            'is_suspended': self.is_suspended(),
            'is_expired': self.is_expired(),
            'days_until_expiry': self.days_until_expiry(),
            'is_due_for_billing': self.is_due_for_billing(),
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        } 