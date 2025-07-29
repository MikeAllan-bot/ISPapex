from sqlalchemy import Column, String, Text, Boolean, ForeignKey, Index
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.models.base import BaseModel


class Settings(BaseModel):
    """
    Settings model for system configuration management
    
    Stores system-wide configuration settings, API keys, and
    other configurable parameters.
    """
    __tablename__ = "settings"
    
    # Setting Information
    key = Column(String(100), unique=True, nullable=False, index=True,
                comment="Setting key identifier")
    value = Column(Text, nullable=True, comment="Setting value")
    description = Column(Text, nullable=True, comment="Setting description")
    
    # Security
    is_encrypted = Column(Boolean, nullable=False, default=False,
                         comment="Whether value is encrypted")
    is_sensitive = Column(Boolean, nullable=False, default=False,
                         comment="Whether setting contains sensitive data")
    
    # Organization
    category = Column(String(50), nullable=True, index=True,
                     comment="Setting category (e.g., 'mpesa', 'email', 'general')")
    
    # Metadata
    data_type = Column(String(20), nullable=False, default="string",
                      comment="Data type (string, integer, boolean, json)")
    default_value = Column(Text, nullable=True, comment="Default value")
    
    # Validation
    validation_rules = Column(Text, nullable=True, comment="Validation rules (JSON)")
    
    # Administrative
    updated_by = Column(UUID(as_uuid=True), ForeignKey('users.id'), nullable=True,
                       comment="User who last updated the setting")
    
    # Relationships
    updater = relationship("User", foreign_keys=[updated_by])
    
    # Database Indexes
    __table_args__ = (
        Index('idx_settings_category', 'category'),
        Index('idx_settings_sensitive', 'is_sensitive'),
        Index('idx_settings_updated', 'updated_at'),
    )
    
    def __repr__(self):
        return f"<Settings(key='{self.key}', category='{self.category}')>"
    
    def get_typed_value(self):
        """Get value converted to appropriate data type"""
        if self.value is None:
            return None
            
        if self.data_type == "boolean":
            return self.value.lower() in ('true', '1', 'yes', 'on')
        elif self.data_type == "integer":
            try:
                return int(self.value)
            except (ValueError, TypeError):
                return 0
        elif self.data_type == "float":
            try:
                return float(self.value)
            except (ValueError, TypeError):
                return 0.0
        elif self.data_type == "json":
            try:
                import json
                return json.loads(self.value)
            except (ValueError, TypeError):
                return {}
        else:
            return self.value
    
    def set_typed_value(self, value):
        """Set value with automatic type conversion"""
        if value is None:
            self.value = None
        elif self.data_type == "boolean":
            self.value = "true" if value else "false"
        elif self.data_type in ["integer", "float"]:
            self.value = str(value)
        elif self.data_type == "json":
            import json
            self.value = json.dumps(value)
        else:
            self.value = str(value)
    
    def is_system_setting(self) -> bool:
        """Check if this is a system-level setting"""
        system_categories = ['system', 'database', 'security', 'api']
        return self.category in system_categories
    
    def to_dict(self, include_sensitive: bool = False):
        """Convert setting to dictionary for JSON serialization"""
        result = {
            'id': str(self.id),
            'key': self.key,
            'description': self.description,
            'category': self.category,
            'data_type': self.data_type,
            'default_value': self.default_value,
            'is_encrypted': self.is_encrypted,
            'is_sensitive': self.is_sensitive,
            'is_system_setting': self.is_system_setting(),
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }
        
        # Only include value if not sensitive or explicitly requested
        if not self.is_sensitive or include_sensitive:
            result['value'] = self.value
            result['typed_value'] = self.get_typed_value()
        else:
            result['value'] = '[REDACTED]'
            result['typed_value'] = '[REDACTED]'
        
        return result 