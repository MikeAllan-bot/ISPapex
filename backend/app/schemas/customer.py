from pydantic import BaseModel, EmailStr, Field, validator
from typing import Optional, List
from datetime import date, datetime
from uuid import UUID
from app.models.customer import CustomerStatus


class CustomerBaseSchema(BaseModel):
    """Base schema for customer data"""
    first_name: str = Field(..., min_length=1, max_length=50, description="Customer first name")
    last_name: str = Field(..., min_length=1, max_length=50, description="Customer last name") 
    email: Optional[EmailStr] = Field(None, description="Customer email address")
    phone: str = Field(..., min_length=10, max_length=20, description="Customer phone number")
    address: Optional[str] = Field(None, max_length=500, description="Customer address")
    id_number: Optional[str] = Field(None, max_length=20, description="National ID or passport")
    
    # Additional fields
    date_of_birth: Optional[date] = Field(None, description="Customer date of birth")
    gender: Optional[str] = Field(None, max_length=10, description="Customer gender")
    
    # Business customer fields
    company_name: Optional[str] = Field(None, max_length=100, description="Company name")
    business_registration: Optional[str] = Field(None, max_length=50, description="Business registration number")
    
    # Administrative
    notes: Optional[str] = Field(None, max_length=1000, description="Internal notes")
    
    @validator('phone')
    def validate_phone(cls, v):
        """Validate Kenyan phone number format"""
        if v:
            # Remove any spaces, dashes, or special characters
            clean_phone = ''.join(filter(str.isdigit, v.replace('+', '')))
            
            # Check for Kenyan phone number patterns
            if clean_phone.startswith('254') and len(clean_phone) == 12:
                return f"+{clean_phone}"
            elif clean_phone.startswith('0') and len(clean_phone) == 10:
                return f"+254{clean_phone[1:]}"
            elif len(clean_phone) == 9 and clean_phone[0] in ['7', '1']:
                return f"+254{clean_phone}"
            else:
                raise ValueError('Invalid Kenyan phone number format')
        return v


class CustomerCreateSchema(CustomerBaseSchema):
    """Schema for creating a new customer"""
    customer_code: Optional[str] = Field(None, max_length=20, description="Custom customer code (auto-generated if not provided)")
    
    class Config:
        schema_extra = {
            "example": {
                "first_name": "John",
                "last_name": "Doe",
                "email": "john.doe@example.com",
                "phone": "+254712345678",
                "address": "123 Main Street, Nairobi",
                "id_number": "12345678",
                "company_name": "Doe Enterprises",
                "notes": "New business customer"
            }
        }


class CustomerUpdateSchema(BaseModel):
    """Schema for updating customer information"""
    first_name: Optional[str] = Field(None, min_length=1, max_length=50)
    last_name: Optional[str] = Field(None, min_length=1, max_length=50)
    email: Optional[EmailStr] = None
    phone: Optional[str] = Field(None, min_length=10, max_length=20)
    address: Optional[str] = Field(None, max_length=500)
    id_number: Optional[str] = Field(None, max_length=20)
    date_of_birth: Optional[date] = None
    gender: Optional[str] = Field(None, max_length=10)
    company_name: Optional[str] = Field(None, max_length=100)
    business_registration: Optional[str] = Field(None, max_length=50)
    notes: Optional[str] = Field(None, max_length=1000)
    status: Optional[CustomerStatus] = None
    
    @validator('phone')
    def validate_phone(cls, v):
        """Validate Kenyan phone number format"""
        if v:
            # Remove any spaces, dashes, or special characters
            clean_phone = ''.join(filter(str.isdigit, v.replace('+', '')))
            
            # Check for Kenyan phone number patterns
            if clean_phone.startswith('254') and len(clean_phone) == 12:
                return f"+{clean_phone}"
            elif clean_phone.startswith('0') and len(clean_phone) == 10:
                return f"+254{clean_phone[1:]}"
            elif len(clean_phone) == 9 and clean_phone[0] in ['7', '1']:
                return f"+254{clean_phone}"
            else:
                raise ValueError('Invalid Kenyan phone number format')
        return v


class CustomerResponse(BaseModel):
    """Schema for customer response data"""
    id: UUID
    customer_code: str
    first_name: str
    last_name: str
    full_name: str
    display_name: str
    email: Optional[str]
    phone: str
    address: Optional[str]
    id_number: Optional[str]
    status: str
    is_active: bool
    
    # Additional fields
    date_of_birth: Optional[date]
    gender: Optional[str]
    company_name: Optional[str]
    business_registration: Optional[str]
    is_business: bool
    
    # Dates
    registration_date: datetime
    last_payment_date: Optional[datetime]
    
    # Administrative
    notes: Optional[str]
    
    # Timestamps
    created_at: datetime
    updated_at: Optional[datetime]
    
    class Config:
        from_attributes = True
        
    @classmethod
    def from_customer(cls, customer):
        """Create response from Customer model instance"""
        return cls(
            id=customer.id,
            customer_code=customer.customer_code,
            first_name=customer.first_name,
            last_name=customer.last_name,
            full_name=customer.full_name,
            display_name=customer.display_name,
            email=customer.email,
            phone=customer.phone,
            address=customer.address,
            id_number=customer.id_number,
            status=customer.status,
            is_active=customer.is_active,
            date_of_birth=customer.date_of_birth,
            gender=customer.gender,
            company_name=customer.company_name,
            business_registration=customer.business_registration,
            is_business=customer.is_business_customer(),
            registration_date=customer.registration_date,
            last_payment_date=customer.last_payment_date,
            notes=customer.notes,
            created_at=customer.created_at,
            updated_at=customer.updated_at
        )


class CustomerListResponse(BaseModel):
    """Schema for customer list response with pagination"""
    customers: List[CustomerResponse]
    total: int
    page: int
    size: int
    pages: int


class CustomerStatusUpdateSchema(BaseModel):
    """Schema for updating customer status"""
    status: CustomerStatus
    reason: Optional[str] = Field(None, max_length=255, description="Reason for status change")
    
    class Config:
        schema_extra = {
            "example": {
                "status": "suspended",
                "reason": "Non-payment of services"
            }
        }


class CustomerSearchSchema(BaseModel):
    """Schema for customer search parameters"""
    query: Optional[str] = Field(None, description="Search term for name, email, phone, or customer code")
    status: Optional[CustomerStatus] = Field(None, description="Filter by customer status")
    is_business: Optional[bool] = Field(None, description="Filter by business customers")
    created_after: Optional[date] = Field(None, description="Filter by registration date")
    created_before: Optional[date] = Field(None, description="Filter by registration date")
    
    # Pagination
    page: int = Field(1, ge=1, description="Page number")
    size: int = Field(20, ge=1, le=100, description="Items per page")
    
    # Sorting
    sort_by: Optional[str] = Field("created_at", description="Field to sort by")
    sort_order: Optional[str] = Field("desc", pattern="^(asc|desc)$", description="Sort order") 