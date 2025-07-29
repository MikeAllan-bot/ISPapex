from sqlalchemy import Column, String, Integer, ForeignKey, Index
from sqlalchemy.dialects.postgresql import INET, UUID
from sqlalchemy.orm import relationship
from app.models.base import BaseModel
import enum


class IPStatus(str, enum.Enum):
    """IP address status enumeration"""
    AVAILABLE = "available"
    ASSIGNED = "assigned"
    RESERVED = "reserved"
    BLOCKED = "blocked"


class IPAddress(BaseModel):
    """
    IP Address model for managing IP address allocation
    
    Tracks IPv4 and IPv6 addresses, their assignment status,
    and customer allocations.
    """
    __tablename__ = "ip_addresses"
    
    # IP Information
    ip_address = Column(INET, nullable=False, unique=True, index=True,
                       comment="IP address")
    ip_version = Column(Integer, nullable=False, comment="IP version (4 or 6)")
    
    # Network Assignment
    network_id = Column(UUID(as_uuid=True), ForeignKey('networks.id'), nullable=False,
                       comment="Reference to network")
    
    # Customer Assignment
    customer_service_id = Column(UUID(as_uuid=True), ForeignKey('customer_services.id'), 
                               nullable=True, comment="Reference to customer service")
    
    # Status
    status = Column(String(20), nullable=False, default=IPStatus.AVAILABLE.value, index=True,
                   comment="IP address status")
    
    # Additional Information
    hostname = Column(String(255), nullable=True, comment="Hostname assigned to IP")
    description = Column(String(255), nullable=True, comment="IP address description")
    
    # Relationships
    network = relationship("Network", back_populates="ip_addresses")
    customer_service = relationship("CustomerService")
    
    # Database Indexes
    __table_args__ = (
        Index('idx_ip_network_status', 'network_id', 'status'),
        Index('idx_ip_version_status', 'ip_version', 'status'),
        Index('idx_ip_customer_service', 'customer_service_id'),
    )
    
    def __repr__(self):
        return f"<IPAddress(ip='{self.ip_address}', status='{self.status}')>"
    
    def is_available(self) -> bool:
        """Check if IP address is available for assignment"""
        return self.status == IPStatus.AVAILABLE.value
    
    def is_assigned(self) -> bool:
        """Check if IP address is assigned to a customer"""
        return self.status == IPStatus.ASSIGNED.value
    
    def to_dict(self):
        """Convert IP address to dictionary for JSON serialization"""
        return {
            'id': str(self.id),
            'ip_address': str(self.ip_address),
            'ip_version': self.ip_version,
            'network_id': str(self.network_id),
            'customer_service_id': str(self.customer_service_id) if self.customer_service_id else None,
            'status': self.status,
            'hostname': self.hostname,
            'description': self.description,
            'is_available': self.is_available(),
            'is_assigned': self.is_assigned(),
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        } 