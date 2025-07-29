from sqlalchemy import Column, String, Integer, Boolean, Index, DateTime, Text
from sqlalchemy.dialects.postgresql import INET
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.models.base import BaseModel


class Router(BaseModel):
    """
    Router model for MikroTik router management
    
    Manages router connections, credentials, and status for network
    access control and customer service provisioning.
    """
    __tablename__ = "routers"
    
    # Router Information
    name = Column(String(100), nullable=False, unique=True, index=True,
                 comment="Router display name")
    description = Column(Text, nullable=True, comment="Router description")
    
    # Connection Details
    ip_address = Column(INET, nullable=False, unique=True, index=True,
                       comment="Router IP address")
    api_port = Column(Integer, nullable=False, default=8728, comment="RouterOS API port")
    
    # Authentication
    username = Column(String(50), nullable=False, comment="API username")
    password = Column(String(255), nullable=False, comment="API password (encrypted)")
    
    # Location and Organization
    location = Column(String(255), nullable=True, comment="Physical location")
    site_name = Column(String(100), nullable=True, comment="Site or building name")
    contact_person = Column(String(100), nullable=True, comment="On-site contact person")
    contact_phone = Column(String(20), nullable=True, comment="Contact phone number")
    
    # Router Status
    is_active = Column(Boolean, nullable=False, default=True, index=True,
                      comment="Whether router is active")
    is_online = Column(Boolean, nullable=False, default=False,
                      comment="Whether router is currently reachable")
    last_heartbeat = Column(DateTime, nullable=True, comment="Last successful connection")
    last_sync = Column(DateTime, nullable=True, comment="Last user synchronization")
    
    # Technical Information
    model = Column(String(50), nullable=True, comment="Router model")
    firmware_version = Column(String(20), nullable=True, comment="RouterOS firmware version")
    serial_number = Column(String(50), nullable=True, comment="Router serial number")
    
    # Configuration
    max_users = Column(Integer, nullable=True, comment="Maximum supported users")
    current_users = Column(Integer, nullable=False, default=0, comment="Currently connected users")
    
    # Network Configuration
    lan_network = Column(INET, nullable=True, comment="LAN network CIDR")
    wan_interface = Column(String(20), nullable=True, comment="WAN interface name")
    
    # Monitoring
    cpu_usage = Column(Integer, nullable=True, comment="Current CPU usage percentage")
    memory_usage = Column(Integer, nullable=True, comment="Current memory usage percentage")
    uptime = Column(Integer, nullable=True, comment="Router uptime in seconds")
    
    # Administrative
    notes = Column(Text, nullable=True, comment="Administrative notes")
    maintenance_window = Column(String(100), nullable=True, comment="Maintenance window schedule")
    
    # Relationships
    customer_services = relationship("CustomerService", back_populates="router", lazy="select")
    networks = relationship("Network", back_populates="router", lazy="select")
    
    # Database Indexes
    __table_args__ = (
        Index('idx_router_active_online', 'is_active', 'is_online'),
        Index('idx_router_heartbeat', 'last_heartbeat'),
        Index('idx_router_location', 'location'),
        Index('idx_router_users', 'current_users', 'max_users'),
    )
    
    def __repr__(self):
        return f"<Router(name='{self.name}', ip='{self.ip_address}', active={self.is_active})>"
    
    def is_reachable(self) -> bool:
        """Check if router is currently reachable"""
        return self.is_active and self.is_online
    
    def get_capacity_percentage(self) -> float:
        """Get current capacity usage percentage"""
        if not self.max_users or self.max_users == 0:
            return 0.0
        return (self.current_users / self.max_users) * 100
    
    def is_near_capacity(self, threshold: float = 80.0) -> bool:
        """Check if router is near capacity"""
        return self.get_capacity_percentage() >= threshold
    
    def get_status_description(self) -> str:
        """Get human-readable status"""
        if not self.is_active:
            return "Inactive"
        elif not self.is_online:
            return "Offline"
        elif self.is_near_capacity():
            return "Near Capacity"
        else:
            return "Online"
    
    def get_connection_string(self) -> str:
        """Get connection string for API access"""
        return f"{self.ip_address}:{self.api_port}"
    
    def update_heartbeat(self):
        """Update last heartbeat timestamp"""
        self.last_heartbeat = func.now()
        self.is_online = True
    
    def mark_offline(self):
        """Mark router as offline"""
        self.is_online = False
    
    def to_dict(self):
        """Convert router to dictionary for JSON serialization"""
        return {
            'id': str(self.id),
            'name': self.name,
            'description': self.description,
            'ip_address': str(self.ip_address),
            'api_port': self.api_port,
            'username': self.username,
            'location': self.location,
            'site_name': self.site_name,
            'contact_person': self.contact_person,
            'contact_phone': self.contact_phone,
            'is_active': self.is_active,
            'is_online': self.is_online,
            'status_description': self.get_status_description(),
            'last_heartbeat': self.last_heartbeat.isoformat() if self.last_heartbeat else None,
            'last_sync': self.last_sync.isoformat() if self.last_sync else None,
            'model': self.model,
            'firmware_version': self.firmware_version,
            'serial_number': self.serial_number,
            'max_users': self.max_users,
            'current_users': self.current_users,
            'capacity_percentage': self.get_capacity_percentage(),
            'is_near_capacity': self.is_near_capacity(),
            'lan_network': str(self.lan_network) if self.lan_network else None,
            'wan_interface': self.wan_interface,
            'cpu_usage': self.cpu_usage,
            'memory_usage': self.memory_usage,
            'uptime': self.uptime,
            'notes': self.notes,
            'maintenance_window': self.maintenance_window,
            'connection_string': self.get_connection_string(),
            'is_reachable': self.is_reachable(),
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        } 