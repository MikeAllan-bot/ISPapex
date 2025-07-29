"""
User management API endpoints
"""

import logging
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db_session
from app.models.user import User, UserRole, UserStatus
from app.schemas.auth import (
    UserCreate,
    UserUpdate,
    UserResponse,
    UserListResponse,
    MessageResponse
)
from app.services.user import UserService
from app.api.dependencies import (
    get_current_active_user,
    require_admin,
    require_user_read,
    require_user_write
)

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/users", tags=["User Management"])


@router.get("/", response_model=UserListResponse)
async def get_users(
    skip: int = Query(0, ge=0, description="Number of users to skip"),
    limit: int = Query(20, ge=1, le=100, description="Number of users to return"),
    role: UserRole = Query(None, description="Filter by role"),
    status: UserStatus = Query(None, description="Filter by status"),
    search: str = Query(None, description="Search in username, email, names"),
    current_user: User = Depends(require_user_read()),
    db: AsyncSession = Depends(get_db_session)
):
    """
    Get list of users with pagination and filtering
    
    Args:
        skip: Number of records to skip
        limit: Maximum number of records to return  
        role: Filter by user role
        status: Filter by user status
        search: Search query
        current_user: Current authenticated user
        db: Database session
        
    Returns:
        Paginated list of users
    """
    try:
        user_service = UserService(db)
        users, total = await user_service.get_users(
            skip=skip,
            limit=limit,
            role=role,
            status=status,
            search=search
        )
        
        # Convert to response format
        user_responses = [
            UserResponse(
                id=str(user.id),
                username=user.username,
                email=user.email,
                first_name=user.first_name,
                last_name=user.last_name,
                full_name=user.full_name,
                role=user.role,
                status=user.status,
                is_active=user.is_active,
                can_login=user.can_login,
                phone=user.phone,
                avatar_url=user.avatar_url,
                bio=user.bio,
                timezone=user.timezone,
                language=user.language,
                last_login_at=user.last_login_at,
                created_at=user.created_at,
                updated_at=user.updated_at,
                permissions=user.get_permissions()
            ) for user in users
        ]
        
        # Calculate pagination info
        pages = (total + limit - 1) // limit  # Ceiling division
        
        return UserListResponse(
            users=user_responses,
            total=total,
            page=(skip // limit) + 1,
            size=limit,
            pages=pages
        )
        
    except Exception as e:
        logger.error(f"Error getting users: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve users"
        )


@router.post("/", response_model=UserResponse)
async def create_user(
    user_data: UserCreate,
    current_user: User = Depends(require_user_write()),
    db: AsyncSession = Depends(get_db_session)
):
    """
    Create a new user
    
    Args:
        user_data: User creation data
        current_user: Current authenticated user
        db: Database session
        
    Returns:
        Created user information
        
    Raises:
        HTTPException: If user creation fails
    """
    try:
        user_service = UserService(db)
        
        # Create user
        user = await user_service.create_user(
            user_data, 
            created_by=str(current_user.id)
        )
        
        logger.info(f"User created by {current_user.username}: {user.username}")
        return UserResponse.from_orm(user)
        
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        logger.error(f"Error creating user: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create user"
        )


@router.get("/{user_id}", response_model=UserResponse)
async def get_user(
    user_id: str,
    current_user: User = Depends(require_user_read()),
    db: AsyncSession = Depends(get_db_session)
):
    """
    Get user by ID
    
    Args:
        user_id: User ID to retrieve
        current_user: Current authenticated user
        db: Database session
        
    Returns:
        User information
        
    Raises:
        HTTPException: If user not found
    """
    try:
        user_service = UserService(db)
        user = await user_service.get_by_id(user_id)
        
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        
        return UserResponse.from_orm(user)
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting user {user_id}: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve user"
        )


@router.put("/{user_id}", response_model=UserResponse)
async def update_user(
    user_id: str,
    user_data: UserUpdate,
    current_user: User = Depends(require_user_write()),
    db: AsyncSession = Depends(get_db_session)
):
    """
    Update user information
    
    Args:
        user_id: User ID to update
        user_data: Update data
        current_user: Current authenticated user
        db: Database session
        
    Returns:
        Updated user information
        
    Raises:
        HTTPException: If user not found or update fails
    """
    try:
        user_service = UserService(db)
        
        # Check if user exists
        existing_user = await user_service.get_by_id(user_id)
        if not existing_user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        
        # Update user
        updated_user = await user_service.update_user(
            user_id,
            user_data,
            updated_by=str(current_user.id)
        )
        
        if not updated_user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        
        logger.info(f"User updated by {current_user.username}: {updated_user.username}")
        return UserResponse.from_orm(updated_user)
        
    except HTTPException:
        raise
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        logger.error(f"Error updating user {user_id}: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update user"
        )


@router.delete("/{user_id}", response_model=MessageResponse)
async def delete_user(
    user_id: str,
    current_user: User = Depends(require_admin),
    db: AsyncSession = Depends(get_db_session)
):
    """
    Delete a user (admin only)
    
    Args:
        user_id: User ID to delete
        current_user: Current authenticated user (must be admin)
        db: Database session
        
    Returns:
        Success message
        
    Raises:
        HTTPException: If user not found or is current user
    """
    try:
        # Prevent self-deletion
        if user_id == str(current_user.id):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cannot delete your own account"
            )
        
        user_service = UserService(db)
        
        # Check if user exists
        user_to_delete = await user_service.get_by_id(user_id)
        if not user_to_delete:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        
        # Deactivate instead of hard delete for audit purposes
        success = await user_service.deactivate_user(
            user_id, 
            deactivated_by=str(current_user.id)
        )
        
        if not success:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to delete user"
            )
        
        logger.info(f"User deleted by {current_user.username}: {user_to_delete.username}")
        return MessageResponse(message="User deleted successfully")
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting user {user_id}: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to delete user"
        )


@router.post("/{user_id}/activate", response_model=MessageResponse)
async def activate_user(
    user_id: str,
    current_user: User = Depends(require_user_write()),
    db: AsyncSession = Depends(get_db_session)
):
    """
    Activate a user account
    
    Args:
        user_id: User ID to activate
        current_user: Current authenticated user
        db: Database session
        
    Returns:
        Success message
        
    Raises:
        HTTPException: If user not found
    """
    try:
        user_service = UserService(db)
        
        # Get user
        user = await user_service.get_by_id(user_id)
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        
        # Update user status
        user_update = UserUpdate(
            is_active=True,
            status=UserStatus.ACTIVE
        )
        
        updated_user = await user_service.update_user(
            user_id,
            user_update,
            updated_by=str(current_user.id)
        )
        
        if not updated_user:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to activate user"
            )
        
        logger.info(f"User activated by {current_user.username}: {user.username}")
        return MessageResponse(message="User activated successfully")
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error activating user {user_id}: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to activate user"
        )


@router.post("/{user_id}/deactivate", response_model=MessageResponse)
async def deactivate_user(
    user_id: str,
    current_user: User = Depends(require_user_write()),
    db: AsyncSession = Depends(get_db_session)
):
    """
    Deactivate a user account
    
    Args:
        user_id: User ID to deactivate
        current_user: Current authenticated user
        db: Database session
        
    Returns:
        Success message
        
    Raises:
        HTTPException: If user not found or is current user
    """
    try:
        # Prevent self-deactivation
        if user_id == str(current_user.id):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cannot deactivate your own account"
            )
        
        user_service = UserService(db)
        
        # Deactivate user
        success = await user_service.deactivate_user(
            user_id,
            deactivated_by=str(current_user.id)
        )
        
        if not success:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        
        user = await user_service.get_by_id(user_id)
        logger.info(f"User deactivated by {current_user.username}: {user.username if user else user_id}")
        return MessageResponse(message="User deactivated successfully")
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deactivating user {user_id}: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to deactivate user"
        )


# Export router
__all__ = ["router"] 