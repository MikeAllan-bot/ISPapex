"""
User service for business logic and database operations
"""

import logging
from typing import Optional, List, Dict, Any
from datetime import datetime, timedelta
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update, delete, func, or_
from sqlalchemy.exc import IntegrityError

from app.models.user import User, UserRole, UserStatus
from app.schemas.auth import UserCreate, UserUpdate
from app.core.security import security
from app.services.base import BaseService

logger = logging.getLogger(__name__)


class UserService(BaseService[User]):
    """
    User service for managing user operations
    """
    
    def __init__(self, db: AsyncSession):
        super().__init__(User, db)
    
    async def create_user(
        self, 
        user_data: UserCreate, 
        created_by: Optional[str] = None
    ) -> User:
        """
        Create a new user
        
        Args:
            user_data: User creation data
            created_by: ID of user creating this user
            
        Returns:
            Created user
            
        Raises:
            ValueError: If username or email already exists
        """
        try:
            # Check if username already exists
            existing_user = await self.get_by_username(user_data.username)
            if existing_user:
                raise ValueError(f"Username '{user_data.username}' already exists")
            
            # Check if email already exists
            existing_email = await self.get_by_email(user_data.email)
            if existing_email:
                raise ValueError(f"Email '{user_data.email}' already exists")
            
            # Hash password
            password_hash = security.create_password_hash(user_data.password)
            
            # Create user instance
            user = User(
                username=user_data.username,
                email=user_data.email,
                first_name=user_data.first_name,
                last_name=user_data.last_name,
                password_hash=password_hash,
                role=user_data.role,
                is_active=user_data.is_active,
                phone=user_data.phone,
                bio=user_data.bio,
                timezone=user_data.timezone,
                language=user_data.language,
                created_by=created_by,
                updated_by=created_by,
                last_password_change=datetime.utcnow()
            )
            
            self.db.add(user)
            await self.db.commit()
            await self.db.refresh(user)
            
            logger.info(f"User created successfully: {user.username} (ID: {user.id})")
            return user
            
        except IntegrityError as e:
            await self.db.rollback()
            logger.error(f"Integrity error creating user: {e}")
            raise ValueError("Username or email already exists")
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Error creating user: {e}")
            raise
    
    async def authenticate_user(self, username: str, password: str) -> Optional[User]:
        """
        Authenticate user with username/email and password
        
        Args:
            username: Username or email
            password: Plain text password
            
        Returns:
            User if authentication successful, None otherwise
        """
        try:
            # Find user by username or email
            query = select(User).where(
                or_(User.username == username, User.email == username)
            )
            result = await self.db.execute(query)
            user = result.scalar_one_or_none()
            
            if not user:
                logger.warning(f"Authentication failed: User not found for '{username}'")
                return None
            
            # Check if account is locked
            if user.is_account_locked:
                logger.warning(f"Authentication failed: Account locked for '{username}'")
                return None
            
            # Verify password
            if not security.verify_password(password, user.password_hash):
                logger.warning(f"Authentication failed: Invalid password for '{username}'")
                await self._handle_failed_login(user)
                return None
            
            # Check if user can login
            if not user.can_login:
                logger.warning(f"Authentication failed: Account cannot login for '{username}'")
                return None
            
            # Reset login attempts and update last login
            await self._handle_successful_login(user)
            
            logger.info(f"User authenticated successfully: {user.username}")
            return user
            
        except Exception as e:
            logger.error(f"Error during authentication: {e}")
            return None
    
    async def get_by_username(self, username: str) -> Optional[User]:
        """
        Get user by username
        
        Args:
            username: Username to search for
            
        Returns:
            User if found, None otherwise
        """
        query = select(User).where(User.username == username)
        result = await self.db.execute(query)
        return result.scalar_one_or_none()
    
    async def get_by_email(self, email: str) -> Optional[User]:
        """
        Get user by email
        
        Args:
            email: Email to search for
            
        Returns:
            User if found, None otherwise
        """
        query = select(User).where(User.email == email)
        result = await self.db.execute(query)
        return result.scalar_one_or_none()
    
    async def update_user(
        self, 
        user_id: str, 
        user_data: UserUpdate, 
        updated_by: Optional[str] = None
    ) -> Optional[User]:
        """
        Update user information
        
        Args:
            user_id: User ID to update
            user_data: Update data
            updated_by: ID of user making the update
            
        Returns:
            Updated user if found, None otherwise
        """
        try:
            user = await self.get_by_id(user_id)
            if not user:
                return None
            
            # Update fields
            update_data = user_data.dict(exclude_unset=True)
            
            # Check for username/email conflicts
            if "username" in update_data:
                existing = await self.get_by_username(update_data["username"])
                if existing and existing.id != user_id:
                    raise ValueError("Username already exists")
            
            if "email" in update_data:
                existing = await self.get_by_email(update_data["email"])
                if existing and existing.id != user_id:
                    raise ValueError("Email already exists")
            
            # Update user attributes
            for field, value in update_data.items():
                setattr(user, field, value)
            
            user.updated_by = updated_by
            user.updated_at = datetime.utcnow()
            
            await self.db.commit()
            await self.db.refresh(user)
            
            logger.info(f"User updated successfully: {user.username} (ID: {user.id})")
            return user
            
        except IntegrityError as e:
            await self.db.rollback()
            logger.error(f"Integrity error updating user: {e}")
            raise ValueError("Username or email already exists")
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Error updating user: {e}")
            raise
    
    async def change_password(
        self, 
        user_id: str, 
        current_password: str, 
        new_password: str
    ) -> bool:
        """
        Change user password
        
        Args:
            user_id: User ID
            current_password: Current password for verification
            new_password: New password
            
        Returns:
            True if password changed successfully, False otherwise
        """
        try:
            user = await self.get_by_id(user_id)
            if not user:
                return False
            
            # Verify current password
            if not security.verify_password(current_password, user.password_hash):
                logger.warning(f"Password change failed: Invalid current password for user {user.username}")
                return False
            
            # Set new password
            user.password_hash = security.create_password_hash(new_password)
            user.last_password_change = datetime.utcnow()
            user.updated_at = datetime.utcnow()
            
            await self.db.commit()
            
            logger.info(f"Password changed successfully for user: {user.username}")
            return True
            
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Error changing password: {e}")
            return False
    
    async def get_users(
        self, 
        skip: int = 0, 
        limit: int = 100, 
        role: Optional[UserRole] = None,
        status: Optional[UserStatus] = None,
        search: Optional[str] = None
    ) -> tuple[List[User], int]:
        """
        Get list of users with pagination and filtering
        
        Args:
            skip: Number of records to skip
            limit: Maximum number of records to return
            role: Filter by role
            status: Filter by status
            search: Search in username, email, first_name, last_name
            
        Returns:
            Tuple of (users list, total count)
        """
        try:
            # Build query
            query = select(User)
            count_query = select(func.count(User.id))
            
            # Apply filters
            if role:
                query = query.where(User.role == role)
                count_query = count_query.where(User.role == role)
            
            if status:
                query = query.where(User.status == status)
                count_query = count_query.where(User.status == status)
            
            if search:
                search_filter = or_(
                    User.username.ilike(f"%{search}%"),
                    User.email.ilike(f"%{search}%"),
                    User.first_name.ilike(f"%{search}%"),
                    User.last_name.ilike(f"%{search}%")
                )
                query = query.where(search_filter)
                count_query = count_query.where(search_filter)
            
            # Apply pagination
            query = query.offset(skip).limit(limit).order_by(User.created_at.desc())
            
            # Execute queries
            result = await self.db.execute(query)
            count_result = await self.db.execute(count_query)
            
            users = result.scalars().all()
            total = count_result.scalar()
            
            return list(users), total
            
        except Exception as e:
            logger.error(f"Error getting users: {e}")
            return [], 0
    
    async def deactivate_user(self, user_id: str, deactivated_by: Optional[str] = None) -> bool:
        """
        Deactivate a user account
        
        Args:
            user_id: User ID to deactivate
            deactivated_by: ID of user performing the action
            
        Returns:
            True if successful, False otherwise
        """
        try:
            user = await self.get_by_id(user_id)
            if not user:
                return False
            
            user.is_active = False
            user.status = UserStatus.INACTIVE
            user.updated_by = deactivated_by
            user.updated_at = datetime.utcnow()
            
            await self.db.commit()
            
            logger.info(f"User deactivated: {user.username} (ID: {user.id})")
            return True
            
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Error deactivating user: {e}")
            return False
    
    async def _handle_failed_login(self, user: User) -> None:
        """
        Handle failed login attempt
        
        Args:
            user: User who failed login
        """
        try:
            # Increment login attempts
            attempts = int(user.login_attempts) + 1
            user.login_attempts = str(attempts)
            
            # Lock account if too many attempts
            if attempts >= 5:
                user.locked_until = datetime.utcnow() + timedelta(minutes=30)
                user.status = UserStatus.LOCKED
                logger.warning(f"User account locked due to failed login attempts: {user.username}")
            
            await self.db.commit()
            
        except Exception as e:
            logger.error(f"Error handling failed login: {e}")
    
    async def _handle_successful_login(self, user: User) -> None:
        """
        Handle successful login
        
        Args:
            user: User who successfully logged in
        """
        try:
            user.login_attempts = "0"
            user.locked_until = None
            user.last_login_at = datetime.utcnow()
            
            if user.status == UserStatus.LOCKED:
                user.status = UserStatus.ACTIVE
            
            await self.db.commit()
            
        except Exception as e:
            logger.error(f"Error handling successful login: {e}")


# Export service
__all__ = ["UserService"] 