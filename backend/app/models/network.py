from sqlalchemy import Column, String, Integer, ForeignKey, Index
from sqlalchemy.dialects.postgresql import INET, UUID, CIDR
from sqlalchemy.orm import relationship
from app.models.base import BaseModel


class Network(BaseModel):
    """
    Network model for managing network configurations
    
    Manages network segments, IP pools, and routing configurations
    for customer internet services.
    """
    __tablename__ = "networks"
    
    # Network Information
    name = Column(String(100), nullable=False, unique=True, index=True,
                 comment="Network display name")
    description = Column(String(255), nullable=True, comment="Network description")
    
    # Network Configuration
    network_address = Column(CIDR, nullable=False, unique=True, index=True,
                           comment="Network address in CIDR notation")
    gateway = Column(INET, nullable=False, comment="Network gateway IP")
    
    # DNS Configuration
    dns_primary = Column(INET, nullable=True, comment="Primary DNS server")
    dns_secondary = Column(INET, nullable=True, comment="Secondary DNS server")
    
    # VLAN Configuration
    vlan_id = Column(Integer, nullable=True, comment="VLAN ID for network segmentation")
    
    # Router Assignment
    router_id = Column(UUID(as_uuid=True), ForeignKey('routers.id'), nullable=False,
                      comment="Reference to managing router")
    
    # Network Status
    is_active = Column(String(20), nullable=False, default="yes", 
                      comment="Whether network is active")
    
    # Relationships
    router = relationship("Router", back_populates="networks")
    ip_addresses = relationship("IPAddress", back_populates="network", lazy="select")
    
    # Database Indexes
    __table_args__ = (
        Index('idx_network_router_active', 'router_id', 'is_active'),
        Index('idx_network_vlan', 'vlan_id'),
    )
    
    def __repr__(self):
        return f"<Network(name='{self.name}', network='{self.network_address}')>"
    
    def to_dict(self):
        """Convert network to dictionary for JSON serialization"""
        return {
            'id': str(self.id),
            'name': self.name,
            'description': self.description,
            'network_address': str(self.network_address),
            'gateway': str(self.gateway),
            'dns_primary': str(self.dns_primary) if self.dns_primary else None,
            'dns_secondary': str(self.dns_secondary) if self.dns_secondary else None,
            'vlan_id': self.vlan_id,
            'router_id': str(self.router_id),
            'is_active': self.is_active,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        } 