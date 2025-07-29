"""
Authentication schemas for ISP Management System
Pydantic models for request/response validation
"""

from typing import Optional, List
from datetime import datetime

from pydantic import BaseModel, EmailStr, Field, validator

from app.models.user import UserRole, UserStatus


class LoginRequest(BaseModel):
    """
    Login request schema
    """
    username: str = Field(..., min_length=3, max_length=50, description="Username or email")
    password: str = Field(..., min_length=6, max_length=128, description="User password")
    remember_me: bool = Field(default=False, description="Keep user logged in longer")
    
    class Config:
        json_schema_extra = {
            "example": {
                "username": "admin",
                "password": "securepassword123",
                "remember_me": False
            }
        }


class LoginResponse(BaseModel):
    """
    Login response schema
    """
    access_token: str = Field(..., description="JWT access token")
    refresh_token: str = Field(..., description="JWT refresh token")
    token_type: str = Field(default="bearer", description="Token type")
    expires_in: int = Field(..., description="Token expiration time in seconds")
    user: "UserResponse" = Field(..., description="User information")
    
    class Config:
        json_schema_extra = {
            "example": {
                "access_token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
                "refresh_token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
                "token_type": "bearer",
                "expires_in": 1800,
                "user": {
                    "id": "123e4567-e89b-12d3-a456-426614174000",
                    "username": "admin",
                    "email": "admin@example.com",
                    "role": "admin"
                }
            }
        }


class RefreshTokenRequest(BaseModel):
    """
    Refresh token request schema
    """
    refresh_token: str = Field(..., description="JWT refresh token")
    
    class Config:
        json_schema_extra = {
            "example": {
                "refresh_token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9..."
            }
        }


class PasswordChangeRequest(BaseModel):
    """
    Password change request schema
    """
    current_password: str = Field(..., min_length=6, max_length=128, description="Current password")
    new_password: str = Field(..., min_length=6, max_length=128, description="New password")
    confirm_password: str = Field(..., min_length=6, max_length=128, description="Confirm new password")
    
    @validator('confirm_password')
    def passwords_match(cls, v, values, **kwargs):
        if 'new_password' in values and v != values['new_password']:
            raise ValueError('Passwords do not match')
        return v
    
    class Config:
        json_schema_extra = {
            "example": {
                "current_password": "oldpassword123",
                "new_password": "newpassword456",
                "confirm_password": "newpassword456"
            }
        }


class ForgotPasswordRequest(BaseModel):
    """
    Forgot password request schema
    """
    email: EmailStr = Field(..., description="User email address")
    
    class Config:
        json_schema_extra = {
            "example": {
                "email": "user@example.com"
            }
        }


class ResetPasswordRequest(BaseModel):
    """
    Reset password request schema
    """
    token: str = Field(..., description="Password reset token")
    new_password: str = Field(..., min_length=6, max_length=128, description="New password")
    confirm_password: str = Field(..., min_length=6, max_length=128, description="Confirm new password")
    
    @validator('confirm_password')
    def passwords_match(cls, v, values, **kwargs):
        if 'new_password' in values and v != values['new_password']:
            raise ValueError('Passwords do not match')
        return v


class UserBase(BaseModel):
    """
    Base user schema with common fields
    """
    username: str = Field(..., min_length=3, max_length=50, description="Unique username")
    email: EmailStr = Field(..., description="User email address")
    first_name: str = Field(..., min_length=1, max_length=100, description="First name")
    last_name: str = Field(..., min_length=1, max_length=100, description="Last name")
    phone: Optional[str] = Field(None, max_length=20, description="Phone number")
    bio: Optional[str] = Field(None, max_length=500, description="User biography")
    timezone: str = Field(default="UTC", max_length=50, description="User timezone")
    language: str = Field(default="en", max_length=10, description="Preferred language")


class UserCreate(UserBase):
    """
    User creation schema
    """
    password: str = Field(..., min_length=6, max_length=128, description="User password")
    role: UserRole = Field(default=UserRole.VIEWER, description="User role")
    is_active: bool = Field(default=True, description="Whether user is active")
    
    class Config:
        json_schema_extra = {
            "example": {
                "username": "newuser",
                "email": "newuser@example.com",
                "first_name": "John",
                "last_name": "Doe",
                "password": "securepassword123",
                "role": "operator",
                "phone": "+254712345678",
                "is_active": True
            }
        }


class UserUpdate(BaseModel):
    """
    User update schema
    """
    email: Optional[EmailStr] = Field(None, description="User email address")
    first_name: Optional[str] = Field(None, min_length=1, max_length=100, description="First name")
    last_name: Optional[str] = Field(None, min_length=1, max_length=100, description="Last name")
    phone: Optional[str] = Field(None, max_length=20, description="Phone number")
    bio: Optional[str] = Field(None, max_length=500, description="User biography")
    timezone: Optional[str] = Field(None, max_length=50, description="User timezone")
    language: Optional[str] = Field(None, max_length=10, description="Preferred language")
    role: Optional[UserRole] = Field(None, description="User role")
    status: Optional[UserStatus] = Field(None, description="User status")
    is_active: Optional[bool] = Field(None, description="Whether user is active")
    avatar_url: Optional[str] = Field(None, max_length=500, description="Avatar URL")
    notes: Optional[str] = Field(None, max_length=1000, description="Admin notes")


class UserResponse(BaseModel):
    """
    User response schema
    """
    id: str = Field(..., description="User ID")
    username: str = Field(..., description="Username")
    email: str = Field(..., description="Email address")
    first_name: str = Field(..., description="First name")
    last_name: str = Field(..., description="Last name")
    full_name: str = Field(..., description="Full name")
    role: UserRole = Field(..., description="User role")
    status: UserStatus = Field(..., description="User status")
    is_active: bool = Field(..., description="Whether user is active")
    can_login: bool = Field(..., description="Whether user can login")
    phone: Optional[str] = Field(None, description="Phone number")
    avatar_url: Optional[str] = Field(None, description="Avatar URL")
    bio: Optional[str] = Field(None, description="User biography")
    timezone: str = Field(..., description="User timezone")
    language: str = Field(..., description="Preferred language")
    last_login_at: Optional[datetime] = Field(None, description="Last login timestamp")
    created_at: datetime = Field(..., description="Creation timestamp")
    updated_at: datetime = Field(..., description="Last update timestamp")
    permissions: List[str] = Field(..., description="User permissions")
    
    @classmethod
    def from_user(cls, user) -> "UserResponse":
        """
        Convert User model to UserResponse schema
        
        Args:
            user: User model instance
            
        Returns:
            UserResponse instance
        """
        from app.models.user import UserRole
        from datetime import datetime
        
        # Safely access attributes that might cause greenlet issues
        try:
            created_at = user.created_at
        except:
            created_at = datetime.utcnow()
            
        try:
            updated_at = user.updated_at  
        except:
            updated_at = datetime.utcnow()
            
        try:
            last_login_at = user.last_login_at
        except:
            last_login_at = None
        
        return cls(
            id=str(user.id),
            username=user.username,
            email=user.email,
            first_name=user.first_name,
            last_name=user.last_name,
            full_name=f"{user.first_name} {user.last_name}".strip(),
            role=user.role,
            status=user.status,
            is_active=user.is_active,
            can_login=user.is_active and user.status.value == "active",
            phone=user.phone or "",
            avatar_url=user.avatar_url,
            bio=user.bio,
            timezone=user.timezone,
            language=user.language,
            last_login_at=last_login_at,
            created_at=created_at,
            updated_at=updated_at,
            permissions=UserRole.get_permissions(user.role)
        )
    
    class Config:
        from_attributes = True
        json_schema_extra = {
            "example": {
                "id": "123e4567-e89b-12d3-a456-426614174000",
                "username": "admin",
                "email": "admin@example.com",
                "first_name": "Admin",
                "last_name": "User",
                "full_name": "Admin User",
                "role": "admin",
                "status": "active",
                "is_active": True,
                "can_login": True,
                "phone": "+254712345678",
                "timezone": "UTC",
                "language": "en",
                "permissions": ["users:read", "users:write", "customers:read"]
            }
        }


class UserListResponse(BaseModel):
    """
    User list response schema
    """
    users: List[UserResponse] = Field(..., description="List of users")
    total: int = Field(..., description="Total number of users")
    page: int = Field(..., description="Current page number")
    size: int = Field(..., description="Page size")
    pages: int = Field(..., description="Total number of pages")


class TokenPayload(BaseModel):
    """
    JWT token payload schema
    """
    sub: str = Field(..., description="Subject (user ID)")
    username: str = Field(..., description="Username")
    role: UserRole = Field(..., description="User role")
    type: str = Field(..., description="Token type")
    iat: int = Field(..., description="Issued at timestamp")
    exp: int = Field(..., description="Expiration timestamp")


class MessageResponse(BaseModel):
    """
    Simple message response schema
    """
    message: str = Field(..., description="Response message")
    success: bool = Field(default=True, description="Whether operation was successful")
    
    class Config:
        json_schema_extra = {
            "example": {
                "message": "Operation completed successfully",
                "success": True
            }
        }


# Forward references
UserResponse.model_rebuild()
LoginResponse.model_rebuild()


# Export schemas
__all__ = [
    "LoginRequest",
    "LoginResponse", 
    "RefreshTokenRequest",
    "PasswordChangeRequest",
    "ForgotPasswordRequest",
    "ResetPasswordRequest",
    "UserBase",
    "UserCreate",
    "UserUpdate", 
    "UserResponse",
    "UserListResponse",
    "TokenPayload",
    "MessageResponse"
] 