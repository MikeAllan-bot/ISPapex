"""
FastAPI dependencies for authentication and authorization
"""

import logging
from typing import Optional, Callable
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db_session
from app.core.security import security
from app.models.user import User, UserRole
from app.services.user import UserService
from app.schemas.auth import TokenPayload

logger = logging.getLogger(__name__)

# HTTP Bearer token scheme
security_scheme = HTTPBearer(
    scheme_name="Bearer",
    description="JWT Bearer token authentication"
)


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security_scheme),
    db: AsyncSession = Depends(get_db_session)
) -> User:
    """
    Get current authenticated user from JWT token
    
    Args:
        credentials: HTTP Bearer credentials
        db: Database session
        
    Returns:
        Current authenticated user
        
    Raises:
        HTTPException: If token is invalid or user not found
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    try:
        # Verify token
        payload = security.verify_token(credentials.credentials)
        if payload is None:
            logger.warning("Invalid token provided")
            raise credentials_exception
        
        # Extract user ID
        user_id: str = payload.get("sub")
        if user_id is None:
            logger.warning("Token missing user ID")
            raise credentials_exception
        
        # Get user from database
        user_service = UserService(db)
        user = await user_service.get_by_id(user_id)
        
        if user is None:
            logger.warning(f"User not found for ID: {user_id}")
            raise credentials_exception
        
        # Check if user can login
        if not user.can_login:
            logger.warning(f"User {user.username} cannot login - account inactive/locked")
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Account is inactive or locked"
            )
        
        logger.info(f"User {user.username} authenticated successfully")
        return user
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Authentication error: {e}")
        raise credentials_exception


async def get_current_active_user(
    current_user: User = Depends(get_current_user),
) -> User:
    """
    Get current active user (additional check for active status)
    
    Args:
        current_user: Current authenticated user
        
    Returns:
        Current active user
        
    Raises:
        HTTPException: If user is not active
    """
    if not current_user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User account is not active"
        )
    return current_user


def require_roles(*allowed_roles: UserRole) -> Callable:
    """
    Dependency factory to require specific user roles
    
    Args:
        allowed_roles: Roles that are allowed to access the endpoint
        
    Returns:
        Dependency function
    """
    def role_checker(current_user: User = Depends(get_current_active_user)) -> User:
        if current_user.role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Operation requires one of these roles: {[role.value for role in allowed_roles]}"
            )
        return current_user
    
    return role_checker


def require_permissions(*required_permissions: str) -> Callable:
    """
    Dependency factory to require specific permissions
    
    Args:
        required_permissions: Permissions required to access the endpoint
        
    Returns:
        Dependency function
    """
    def permission_checker(current_user: User = Depends(get_current_active_user)) -> User:
        user_permissions = set(current_user.get_permissions())
        required_perms = set(required_permissions)
        
        if not required_perms.issubset(user_permissions):
            missing_perms = required_perms - user_permissions
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Missing required permissions: {list(missing_perms)}"
            )
        return current_user
    
    return permission_checker


# Role-specific dependencies
require_admin = require_roles(UserRole.ADMIN)
require_operator = require_roles(UserRole.ADMIN, UserRole.OPERATOR)
require_viewer = require_roles(UserRole.ADMIN, UserRole.OPERATOR, UserRole.VIEWER)


# Permission-specific dependencies
def require_user_read():
    """Require user read permission"""
    return require_permissions("users:read")


def require_user_write():
    """Require user write permission"""
    return require_permissions("users:write")


def require_customer_read():
    """Require customer read permission"""
    return require_permissions("customers:read")


def require_customer_write():
    """Require customer write permission"""
    return require_permissions("customers:write")


def require_payment_read():
    """Require payment read permission"""
    return require_permissions("payments:read")


def require_payment_write():
    """Require payment write permission"""
    return require_permissions("payments:write")


async def get_optional_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(
        HTTPBearer(auto_error=False)
    ),
    db: AsyncSession = Depends(get_db_session)
) -> Optional[User]:
    """
    Get current user if token is provided, otherwise return None
    Useful for endpoints that have optional authentication
    
    Args:
        credentials: Optional HTTP Bearer credentials
        db: Database session
        
    Returns:
        Current user if authenticated, None otherwise
    """
    if not credentials:
        return None
    
    try:
        # Verify token
        payload = security.verify_token(credentials.credentials)
        if payload is None:
            return None
        
        # Extract user ID
        user_id: str = payload.get("sub")
        if user_id is None:
            return None
        
        # Get user from database
        user_service = UserService(db)
        user = await user_service.get_by_id(user_id)
        
        if user is None or not user.can_login:
            return None
        
        return user
        
    except Exception as e:
        logger.warning(f"Optional authentication failed: {e}")
        return None


class AuthenticationError(Exception):
    """Custom authentication error"""
    pass


class AuthorizationError(Exception):
    """Custom authorization error"""
    pass


# Export dependencies
__all__ = [
    "get_current_user",
    "get_current_active_user",
    "get_optional_user",
    "require_roles",
    "require_permissions",
    "require_admin",
    "require_operator", 
    "require_viewer",
    "require_user_read",
    "require_user_write",
    "require_customer_read",
    "require_customer_write", 
    "require_payment_read",
    "require_payment_write",
    "security_scheme",
    "AuthenticationError",
    "AuthorizationError"
] 