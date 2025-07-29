"""
Base model classes for ISP Management System
"""

import uuid
from datetime import datetime
from typing import Any

from sqlalchemy import Column, DateTime, String, Text, Boolean
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.ext.declarative import declared_attr
from sqlalchemy.sql import func

from app.core.database import Base


class TimestampMixin:
    """
    Mixin to add timestamp fields to models
    """
    
    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
        index=True,
        doc="Timestamp when the record was created"
    )
    
    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False,
        index=True,
        doc="Timestamp when the record was last updated"
    )


class UUIDMixin:
    """
    Mixin to add UUID primary key to models
    """
    
    id = Column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
        unique=True,
        nullable=False,
        doc="Unique identifier for the record"
    )


class BaseModel(Base, UUIDMixin, TimestampMixin):
    """
    Base model class with common fields for all entities
    
    Provides:
    - id: UUID primary key
    - created_at: Creation timestamp
    - updated_at: Last update timestamp
    """
    
    __abstract__ = True
    
    @declared_attr
    def __tablename__(cls) -> str:
        """
        Generate table name from class name
        Convert CamelCase to snake_case and pluralize
        """
        import re
        # Convert CamelCase to snake_case
        name = re.sub('(.)([A-Z][a-z]+)', r'\1_\2', cls.__name__)
        name = re.sub('([a-z0-9])([A-Z])', r'\1_\2', name).lower()
        
        # Simple pluralization rules
        if name.endswith('y'):
            return name[:-1] + 'ies'
        elif name.endswith(('s', 'sh', 'ch', 'x', 'z')):
            return name + 'es'
        else:
            return name + 's'
    
    def __repr__(self) -> str:
        """
        String representation of the model
        """
        return f"<{self.__class__.__name__}(id={self.id})>"
    
    def to_dict(self, exclude_fields: set = None) -> dict[str, Any]:
        """
        Convert model instance to dictionary
        
        Args:
            exclude_fields: Set of field names to exclude from the dictionary
            
        Returns:
            Dictionary representation of the model
        """
        exclude_fields = exclude_fields or set()
        result = {}
        
        for column in self.__table__.columns:
            if column.name not in exclude_fields:
                value = getattr(self, column.name)
                # Convert UUID and datetime objects to strings for JSON serialization
                if isinstance(value, uuid.UUID):
                    value = str(value)
                elif isinstance(value, datetime):
                    value = value.isoformat()
                result[column.name] = value
        
        return result
    
    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> "BaseModel":
        """
        Create model instance from dictionary
        
        Args:
            data: Dictionary with model data
            
        Returns:
            Model instance
        """
        # Filter out fields that don't exist in the model
        valid_fields = {column.name for column in cls.__table__.columns}
        filtered_data = {k: v for k, v in data.items() if k in valid_fields}
        
        return cls(**filtered_data)


class SoftDeleteMixin:
    """
    Mixin to add soft delete functionality to models
    """
    
    is_deleted = Column(
        Boolean,
        default=False,
        nullable=False,
        index=True,
        doc="Indicates if the record is soft deleted"
    )
    
    deleted_at = Column(
        DateTime(timezone=True),
        nullable=True,
        doc="Timestamp when the record was soft deleted"
    )
    
    def soft_delete(self):
        """
        Mark the record as soft deleted
        """
        self.is_deleted = True
        self.deleted_at = func.now()
    
    def restore(self):
        """
        Restore a soft deleted record
        """
        self.is_deleted = False
        self.deleted_at = None


class AuditMixin:
    """
    Mixin to add audit fields to models
    """
    
    created_by = Column(
        UUID(as_uuid=True),
        nullable=True,
        doc="ID of the user who created the record"
    )
    
    updated_by = Column(
        UUID(as_uuid=True),
        nullable=True,
        doc="ID of the user who last updated the record"
    )


class BaseAuditModel(BaseModel, AuditMixin):
    """
    Base model with audit fields
    
    Provides:
    - All BaseModel fields (id, created_at, updated_at)
    - created_by: User who created the record
    - updated_by: User who last updated the record
    """
    
    __abstract__ = True


class BaseSoftDeleteModel(BaseModel, SoftDeleteMixin):
    """
    Base model with soft delete functionality
    
    Provides:
    - All BaseModel fields (id, created_at, updated_at)
    - is_deleted: Soft delete flag
    - deleted_at: Soft delete timestamp
    """
    
    __abstract__ = True


class BaseFullModel(BaseModel, AuditMixin, SoftDeleteMixin):
    """
    Base model with all mixins
    
    Provides:
    - All BaseModel fields (id, created_at, updated_at)
    - Audit fields (created_by, updated_by)
    - Soft delete fields (is_deleted, deleted_at)
    """
    
    __abstract__ = True


# Export commonly used base classes
__all__ = [
    "BaseModel",
    "BaseAuditModel", 
    "BaseSoftDeleteModel",
    "BaseFullModel",
    "TimestampMixin",
    "UUIDMixin",
    "SoftDeleteMixin",
    "AuditMixin"
] 