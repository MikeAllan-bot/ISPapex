"""
Base service class for common database operations
"""

import logging
from typing import TypeVar, Generic, Optional, List, Type, Any
from uuid import UUID
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update, delete, func
from sqlalchemy.exc import IntegrityError

from app.models.base import BaseModel

logger = logging.getLogger(__name__)

# Type variable for model classes
ModelType = TypeVar("ModelType", bound=BaseModel)


class BaseService(Generic[ModelType]):
    """
    Base service class providing common CRUD operations
    """
    
    def __init__(self, model: Type[ModelType], db: AsyncSession):
        """
        Initialize base service
        
        Args:
            model: SQLAlchemy model class
            db: Database session
        """
        self.model = model
        self.db = db
    
    async def get_by_id(self, id: str) -> Optional[ModelType]:
        """
        Get entity by ID
        
        Args:
            id: Entity ID
            
        Returns:
            Entity if found, None otherwise
        """
        try:
            query = select(self.model).where(self.model.id == id)
            result = await self.db.execute(query)
            return result.scalar_one_or_none()
        except Exception as e:
            logger.error(f"Error getting {self.model.__name__} by ID {id}: {e}")
            return None
    
    async def get_all(
        self, 
        skip: int = 0, 
        limit: int = 100
    ) -> List[ModelType]:
        """
        Get all entities with pagination
        
        Args:
            skip: Number of records to skip
            limit: Maximum number of records to return
            
        Returns:
            List of entities
        """
        try:
            query = select(self.model).offset(skip).limit(limit)
            result = await self.db.execute(query)
            return list(result.scalars().all())
        except Exception as e:
            logger.error(f"Error getting all {self.model.__name__}: {e}")
            return []
    
    async def count(self) -> int:
        """
        Get total count of entities
        
        Returns:
            Total count
        """
        try:
            query = select(func.count(self.model.id))
            result = await self.db.execute(query)
            return result.scalar()
        except Exception as e:
            logger.error(f"Error counting {self.model.__name__}: {e}")
            return 0
    
    async def create(self, **kwargs) -> ModelType:
        """
        Create new entity
        
        Args:
            **kwargs: Entity data
            
        Returns:
            Created entity
        """
        try:
            entity = self.model(**kwargs)
            self.db.add(entity)
            await self.db.commit()
            await self.db.refresh(entity)
            return entity
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Error creating {self.model.__name__}: {e}")
            raise
    
    async def update_by_id(
        self, 
        id: str, 
        **kwargs
    ) -> Optional[ModelType]:
        """
        Update entity by ID
        
        Args:
            id: Entity ID
            **kwargs: Update data
            
        Returns:
            Updated entity if found, None otherwise
        """
        try:
            entity = await self.get_by_id(id)
            if not entity:
                return None
            
            for key, value in kwargs.items():
                if hasattr(entity, key):
                    setattr(entity, key, value)
            
            await self.db.commit()
            await self.db.refresh(entity)
            return entity
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Error updating {self.model.__name__} {id}: {e}")
            raise
    
    async def delete_by_id(self, id: str) -> bool:
        """
        Delete entity by ID
        
        Args:
            id: Entity ID
            
        Returns:
            True if deleted, False if not found
        """
        try:
            entity = await self.get_by_id(id)
            if not entity:
                return False
            
            await self.db.delete(entity)
            await self.db.commit()
            return True
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Error deleting {self.model.__name__} {id}: {e}")
            raise
    
    async def soft_delete_by_id(self, id: str) -> bool:
        """
        Soft delete entity by ID (if model supports it)
        
        Args:
            id: Entity ID
            
        Returns:
            True if soft deleted, False if not found or not supported
        """
        try:
            entity = await self.get_by_id(id)
            if not entity:
                return False
            
            # Check if model supports soft delete
            if hasattr(entity, 'soft_delete'):
                entity.soft_delete()
                await self.db.commit()
                return True
            else:
                logger.warning(f"Model {self.model.__name__} does not support soft delete")
                return False
        except Exception as e:
            await self.db.rollback()
            logger.error(f"Error soft deleting {self.model.__name__} {id}: {e}")
            raise
    
    async def exists(self, id: str) -> bool:
        """
        Check if entity exists by ID
        
        Args:
            id: Entity ID
            
        Returns:
            True if exists, False otherwise
        """
        entity = await self.get_by_id(id)
        return entity is not None


# Export base service
__all__ = ["BaseService"] 