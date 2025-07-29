"""
User model and role-based access control for ISP Management System
"""

import enum
from typing import Optional, List
from datetime import datetime

from sqlalchemy import Column, String, Boolean, Text, Enum as SQLEnum, DateTime
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func

from app.models.base import BaseAuditModel


class UserRole(str, enum.Enum):
    """
    User roles with hierarchical permissions
    """
    ADMIN = "admin"          # Full system access
    OPERATOR = "operator"    # Customer and billing operations
    VIEWER = "viewer"        # Read-only access
    
    @classmethod
    def get_permissions(cls, role: "UserRole") -> List[str]:
        """
        Get permissions for a specific role
        
        Args:
            role: User role
            
        Returns:
            List of permission strings
        """
        permissions_map = {
            cls.ADMIN: [
                # All permissions
                "users:read", "users:write", "users:delete",
                "customers:read", "customers:write", "customers:delete",
                "service_plans:read", "service_plans:write", "service_plans:delete",
                "payments:read", "payments:write", "payments:delete",
                "invoices:read", "invoices:write", "invoices:delete",
                "routers:read", "routers:write", "routers:delete",
                "networks:read", "networks:write", "networks:delete",
                "reports:read", "reports:write",
                "settings:read", "settings:write",
                "logs:read"
            ],
            cls.OPERATOR: [
                # Customer and billing operations
                "customers:read", "customers:write",
                "service_plans:read",
                "payments:read", "payments:write",
                "invoices:read", "invoices:write", 
                "routers:read",
                "networks:read",
                "reports:read",
                "logs:read"
            ],
            cls.VIEWER: [
                # Read-only access
                "customers:read",
                "service_plans:read",
                "payments:read",
                "invoices:read",
                "reports:read"
            ]
        }
        return permissions_map.get(role, [])
    
    @classmethod
    def has_permission(cls, role: "UserRole", permission: str) -> bool:
        """
        Check if a role has a specific permission
        
        Args:
            role: User role
            permission: Permission string (e.g., "customers:write")
            
        Returns:
            True if role has permission, False otherwise
        """
        return permission in cls.get_permissions(role)


class UserStatus(str, enum.Enum):
    """
    User account status
    """
    ACTIVE = "active"
    INACTIVE = "inactive"
    SUSPENDED = "suspended"
    LOCKED = "locked"


class User(BaseAuditModel):
    """
    User model for system authentication and authorization
    
    Provides:
    - Basic authentication (username/email + password)
    - Role-based access control
    - Account status management
    - Audit trail tracking
    """
    
    # Basic Information
    username = Column(
        String(50),
        unique=True,
        nullable=False,
        index=True,
        doc="Unique username for login"
    )
    
    email = Column(
        String(255),
        unique=True,
        nullable=False,
        index=True,
        doc="User email address"
    )
    
    first_name = Column(
        String(100),
        nullable=False,
        doc="User's first name"
    )
    
    last_name = Column(
        String(100),
        nullable=False,
        doc="User's last name"
    )
    
    # Authentication
    password_hash = Column(
        String(255),
        nullable=False,
        doc="Hashed password"
    )
    
    # Authorization
    role = Column(
        SQLEnum(UserRole),
        nullable=False,
        default=UserRole.VIEWER,
        index=True,
        doc="User role for permissions"
    )
    
    # Account Status
    status = Column(
        SQLEnum(UserStatus),
        nullable=False,
        default=UserStatus.ACTIVE,
        index=True,
        doc="User account status"
    )
    
    is_active = Column(
        Boolean,
        default=True,
        nullable=False,
        index=True,
        doc="Whether the user account is active"
    )
    
    # Security tracking
    last_login_at = Column(
        DateTime(timezone=True),
        nullable=True,
        doc="Last successful login timestamp"
    )
    
    login_attempts = Column(
        String(10),
        default="0",
        nullable=False,
        doc="Failed login attempts counter"
    )
    
    locked_until = Column(
        DateTime(timezone=True),
        nullable=True,
        doc="Account locked until this timestamp"
    )
    
    # Profile information
    phone = Column(
        String(20),
        nullable=True,
        doc="User phone number"
    )
    
    avatar_url = Column(
        String(500),
        nullable=True,
        doc="URL to user's avatar image"
    )
    
    bio = Column(
        Text,
        nullable=True,
        doc="User biography/description"
    )
    
    # Preferences
    timezone = Column(
        String(50),
        default="UTC",
        nullable=False,
        doc="User's preferred timezone"
    )
    
    language = Column(
        String(10),
        default="en",
        nullable=False,
        doc="User's preferred language"
    )
    
    # Metadata
    last_password_change = Column(
        DateTime(timezone=True),
        default=func.now(),
        nullable=False,
        doc="When password was last changed"
    )
    
    notes = Column(
        Text,
        nullable=True,
        doc="Admin notes about the user"
    )
    
    def __repr__(self) -> str:
        return f"<User(id={self.id}, username={self.username}, role={self.role})>"
    
    @property
    def full_name(self) -> str:
        """Get user's full name"""
        return f"{self.first_name} {self.last_name}".strip()
    
    @property
    def is_admin(self) -> bool:
        """Check if user is an admin"""
        return self.role == UserRole.ADMIN
    
    @property
    def is_operator(self) -> bool:
        """Check if user is an operator"""
        return self.role == UserRole.OPERATOR
    
    @property
    def is_viewer(self) -> bool:
        """Check if user is a viewer"""
        return self.role == UserRole.VIEWER
    
    @property
    def is_account_locked(self) -> bool:
        """Check if account is currently locked"""
        if self.locked_until is None:
            return False
        return datetime.utcnow() < self.locked_until
    
    @property
    def can_login(self) -> bool:
        """Check if user can currently login"""
        return (
            self.is_active and 
            self.status == UserStatus.ACTIVE and 
            not self.is_account_locked
        )
    
    def has_permission(self, permission: str) -> bool:
        """
        Check if user has a specific permission
        
        Args:
            permission: Permission string (e.g., "customers:write")
            
        Returns:
            True if user has permission, False otherwise
        """
        if not self.can_login:
            return False
        
        return UserRole.has_permission(self.role, permission)
    
    def get_permissions(self) -> List[str]:
        """
        Get all permissions for this user
        
        Returns:
            List of permission strings
        """
        if not self.can_login:
            return []
        
        return UserRole.get_permissions(self.role)
    
    def to_dict(self, exclude_fields: set = None, include_sensitive: bool = False) -> dict:
        """
        Convert user to dictionary, optionally excluding sensitive data
        
        Args:
            exclude_fields: Fields to exclude
            include_sensitive: Whether to include sensitive fields
            
        Returns:
            Dictionary representation
        """
        exclude_fields = exclude_fields or set()
        
        if not include_sensitive:
            exclude_fields.update({"password_hash", "login_attempts", "locked_until"})
        
        result = super().to_dict(exclude_fields)
        
        # Add computed properties
        result["full_name"] = self.full_name
        result["can_login"] = self.can_login
        result["is_account_locked"] = self.is_account_locked
        result["permissions"] = self.get_permissions()
        
        return result


# Export model and enums
__all__ = [
    "User",
    "UserRole", 
    "UserStatus"
] 