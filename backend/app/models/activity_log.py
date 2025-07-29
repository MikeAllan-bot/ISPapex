from sqlalchemy import Column, String, Text, ForeignKey, Index
from sqlalchemy.dialects.postgresql import INET, UUID, JSONB
from sqlalchemy.orm import relationship
from app.models.base import BaseModel


class ActivityLog(BaseModel):
    """
    Activity Log model for audit trails and system activity tracking
    
    Records all significant system activities, user actions, and data
    changes for security and compliance purposes.
    """
    __tablename__ = "activity_logs"
    
    # User Information
    user_id = Column(UUID(as_uuid=True), ForeignKey('users.id'), nullable=True,
                    comment="User who performed the action (NULL for system actions)")
    
    # Action Information
    action = Column(String(100), nullable=False, index=True,
                   comment="Action performed (e.g., 'customer_created', 'payment_received')")
    
    # Entity Information
    entity_type = Column(String(50), nullable=False, index=True,
                        comment="Type of entity affected (e.g., 'customer', 'payment')")
    entity_id = Column(UUID(as_uuid=True), nullable=True, index=True,
                      comment="ID of the affected entity")
    
    # Change Tracking
    old_values = Column(JSONB, nullable=True, comment="Previous values (JSON)")
    new_values = Column(JSONB, nullable=True, comment="New values (JSON)")
    
    # Request Information
    ip_address = Column(INET, nullable=True, comment="IP address of requester")
    user_agent = Column(Text, nullable=True, comment="User agent string")
    
    # Additional Context
    description = Column(String(255), nullable=True, comment="Human-readable description")
    extra_data = Column(JSONB, nullable=True, comment="Additional metadata (JSON)")
    
    # Relationships
    user = relationship("User", foreign_keys=[user_id])
    
    # Database Indexes
    __table_args__ = (
        Index('idx_activity_user_action', 'user_id', 'action'),
        Index('idx_activity_entity', 'entity_type', 'entity_id'),
        Index('idx_activity_created', 'created_at'),
        Index('idx_activity_action_created', 'action', 'created_at'),
        Index('idx_activity_ip_created', 'ip_address', 'created_at'),
    )
    
    def __repr__(self):
        return f"<ActivityLog(action='{self.action}', entity='{self.entity_type}:{self.entity_id}')>"
    
    def is_system_action(self) -> bool:
        """Check if this is a system-generated action"""
        return self.user_id is None
    
    def get_display_description(self) -> str:
        """Get human-readable description of the action"""
        if self.description:
            return self.description
        
        # Generate description from action and entity
        action_map = {
            'created': 'Created',
            'updated': 'Updated', 
            'deleted': 'Deleted',
            'suspended': 'Suspended',
            'activated': 'Activated',
            'login': 'Logged in',
            'logout': 'Logged out',
            'payment_received': 'Payment received',
            'invoice_generated': 'Invoice generated'
        }
        
        entity_map = {
            'customer': 'customer',
            'user': 'user',
            'service_plan': 'service plan',
            'payment': 'payment',
            'invoice': 'invoice',
            'router': 'router'
        }
        
        action_name = action_map.get(self.action.split('_')[-1], self.action)
        entity_name = entity_map.get(self.entity_type, self.entity_type)
        
        return f"{action_name} {entity_name}"
    
    def to_dict(self):
        """Convert activity log to dictionary for JSON serialization"""
        return {
            'id': str(self.id),
            'user_id': str(self.user_id) if self.user_id else None,
            'action': self.action,
            'entity_type': self.entity_type,
            'entity_id': str(self.entity_id) if self.entity_id else None,
            'old_values': self.old_values,
            'new_values': self.new_values,
            'ip_address': str(self.ip_address) if self.ip_address else None,
            'user_agent': self.user_agent,
            'description': self.description,
            'display_description': self.get_display_description(),
            'extra_data': self.extra_data,
            'is_system_action': self.is_system_action(),
            'created_at': self.created_at.isoformat() if self.created_at else None
        } 