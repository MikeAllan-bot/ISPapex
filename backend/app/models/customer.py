from sqlalchemy import Column, String, Text, Boolean, DateTime, Index
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.models.base import BaseModel
import enum


class CustomerStatus(str, enum.Enum):
    """Customer account status enumeration"""
    ACTIVE = "active"
    SUSPENDED = "suspended"
    TERMINATED = "terminated"
    PROSPECT = "prospect"


class Customer(BaseModel):
    """
    Customer model for ISP subscribers
    
    Represents individual customers who subscribe to internet services.
    Includes personal information, contact details, and account status.
    """
    __tablename__ = "customers"
    
    # Personal Information
    customer_code = Column(String(20), unique=True, nullable=False, index=True,
                          comment="Unique customer identifier code")
    first_name = Column(String(50), nullable=False, comment="Customer first name")
    last_name = Column(String(50), nullable=False, comment="Customer last name")
    email = Column(String(255), nullable=True, index=True, comment="Customer email address")
    phone = Column(String(20), nullable=False, index=True, comment="Primary phone number")
    address = Column(Text, nullable=True, comment="Physical address")
    id_number = Column(String(20), nullable=True, comment="National ID or passport number")
    
    # Account Status
    status = Column(String(20), nullable=False, default=CustomerStatus.ACTIVE.value, 
                   comment="Customer account status")
    is_active = Column(Boolean, nullable=False, default=True, index=True,
                      comment="Whether customer account is active")
    
    # Additional Information
    notes = Column(Text, nullable=True, comment="Internal notes about customer")
    date_of_birth = Column(DateTime, nullable=True, comment="Customer date of birth")
    gender = Column(String(10), nullable=True, comment="Customer gender")
    
    # Business Information (for corporate customers)
    company_name = Column(String(100), nullable=True, comment="Company name for business customers")
    business_registration = Column(String(50), nullable=True, comment="Business registration number")
    
    # Service Information
    registration_date = Column(DateTime, nullable=False, default=func.now(),
                             comment="Date customer registered")
    last_payment_date = Column(DateTime, nullable=True, comment="Date of last payment")
    
    # Relationships
    services = relationship("CustomerService", back_populates="customer", lazy="select")
    payments = relationship("Payment", back_populates="customer", lazy="select")
    invoices = relationship("Invoice", back_populates="customer", lazy="select")
    
    # Database Indexes
    __table_args__ = (
        Index('idx_customer_status_active', 'status', 'is_active'),
        Index('idx_customer_name', 'first_name', 'last_name'),
        Index('idx_customer_registration_date', 'registration_date'),
        Index('idx_customer_company', 'company_name'),
    )
    
    def __repr__(self):
        return f"<Customer(code='{self.customer_code}', name='{self.first_name} {self.last_name}')>"
    
    @property
    def full_name(self) -> str:
        """Get customer's full name"""
        return f"{self.first_name} {self.last_name}"
    
    @property
    def display_name(self) -> str:
        """Get display name (company name if business, otherwise full name)"""
        if self.company_name:
            return f"{self.company_name} ({self.full_name})"
        return self.full_name
    
    def is_business_customer(self) -> bool:
        """Check if this is a business customer"""
        return bool(self.company_name)
    
    def get_active_services(self):
        """Get all active services for this customer"""
        return [service for service in self.services 
                if service.status == 'active']
    
    def to_dict(self):
        """Convert customer to dictionary for JSON serialization"""
        return {
            'id': str(self.id),
            'customer_code': self.customer_code,
            'first_name': self.first_name,
            'last_name': self.last_name,
            'full_name': self.full_name,
            'display_name': self.display_name,
            'email': self.email,
            'phone': self.phone,
            'address': self.address,
            'id_number': self.id_number,
            'status': self.status,
            'is_active': self.is_active,
            'company_name': self.company_name,
            'business_registration': self.business_registration,
            'registration_date': self.registration_date.isoformat() if self.registration_date else None,
            'last_payment_date': self.last_payment_date.isoformat() if self.last_payment_date else None,
            'is_business': self.is_business_customer(),
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        } 