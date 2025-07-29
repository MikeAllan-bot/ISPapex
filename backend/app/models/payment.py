from sqlalchemy import Column, String, Numeric, ForeignKey, Index, DateTime, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.models.base import BaseModel
from decimal import Decimal
import enum


class PaymentMethod(str, enum.Enum):
    """Payment method enumeration"""
    MPESA = "mpesa"
    CASH = "cash"
    BANK_TRANSFER = "bank_transfer"
    CARD = "card"
    MOBILE_MONEY = "mobile_money"
    CHEQUE = "cheque"


class PaymentStatus(str, enum.Enum):
    """Payment status enumeration"""
    PENDING = "pending"
    COMPLETED = "completed"
    FAILED = "failed"
    CANCELLED = "cancelled"
    REFUNDED = "refunded"
    PROCESSING = "processing"


class Payment(BaseModel):
    """
    Payment model for tracking all payment transactions
    
    Handles M-Pesa, cash, and other payment methods with comprehensive
    transaction tracking, status management, and reconciliation.
    """
    __tablename__ = "payments"
    
    # Foreign Keys
    customer_id = Column(UUID(as_uuid=True), ForeignKey('customers.id'), nullable=False,
                        comment="Reference to customer making payment")
    service_id = Column(UUID(as_uuid=True), ForeignKey('customer_services.id'), nullable=True,
                       comment="Reference to service being paid for")
    invoice_id = Column(UUID(as_uuid=True), ForeignKey('invoices.id'), nullable=True,
                       comment="Reference to invoice being paid")
    
    # Payment Details
    amount = Column(Numeric(10, 2), nullable=False, comment="Payment amount")
    currency = Column(String(3), nullable=False, default="KES", comment="Currency code")
    payment_method = Column(String(20), nullable=False, comment="Payment method used")
    
    # Payment Status
    status = Column(String(20), nullable=False, default=PaymentStatus.PENDING.value, index=True,
                   comment="Payment processing status")
    
    # Transaction Information
    transaction_id = Column(String(100), nullable=True, unique=True, index=True,
                          comment="External transaction ID (e.g., M-Pesa)")
    reference_number = Column(String(100), nullable=True, index=True,
                            comment="Internal reference number")
    external_reference = Column(String(100), nullable=True,
                              comment="External system reference")
    
    # M-Pesa Specific Fields
    mpesa_receipt_number = Column(String(50), nullable=True, index=True,
                                comment="M-Pesa receipt number")
    phone_number = Column(String(20), nullable=True, comment="Paying phone number")
    account_reference = Column(String(50), nullable=True, comment="Account reference used")
    
    # Timing Information
    paid_at = Column(DateTime, nullable=True, comment="When payment was completed")
    confirmed_at = Column(DateTime, nullable=True, comment="When payment was confirmed")
    
    # Processing Information
    gateway_response = Column(Text, nullable=True, comment="Full gateway response (JSON)")
    failure_reason = Column(String(255), nullable=True, comment="Reason for payment failure")
    
    # Financial Information
    fees = Column(Numeric(10, 2), nullable=False, default=Decimal('0.00'),
                 comment="Transaction fees charged")
    net_amount = Column(Numeric(10, 2), nullable=True, comment="Amount after fees")
    
    # Reconciliation
    is_reconciled = Column(String(20), nullable=False, default="no", 
                          comment="Whether payment has been reconciled")
    reconciled_at = Column(DateTime, nullable=True, comment="When payment was reconciled")
    reconciled_by = Column(UUID(as_uuid=True), ForeignKey('users.id'), nullable=True,
                         comment="User who reconciled the payment")
    
    # Additional Information
    description = Column(String(255), nullable=True, comment="Payment description")
    notes = Column(Text, nullable=True, comment="Additional notes about payment")
    
    # Relationships
    customer = relationship("Customer", back_populates="payments")
    service = relationship("CustomerService", back_populates="payments")
    invoice = relationship("Invoice", back_populates="payment")
    reconciled_by_user = relationship("User", foreign_keys=[reconciled_by])
    
    # Database Indexes
    __table_args__ = (
        Index('idx_payment_customer_status', 'customer_id', 'status'),
        Index('idx_payment_method_status', 'payment_method', 'status'),
        Index('idx_payment_date_amount', 'paid_at', 'amount'),
        Index('idx_payment_reconciliation', 'is_reconciled', 'reconciled_at'),
        Index('idx_payment_mpesa_receipt', 'mpesa_receipt_number'),
        Index('idx_payment_created_status', 'created_at', 'status'),
    )
    
    def __repr__(self):
        return f"<Payment(amount='{self.amount}', method='{self.payment_method}', status='{self.status}')>"
    
    def is_completed(self) -> bool:
        """Check if payment is completed"""
        return self.status == PaymentStatus.COMPLETED.value
    
    def is_pending(self) -> bool:
        """Check if payment is pending"""
        return self.status == PaymentStatus.PENDING.value
    
    def is_failed(self) -> bool:
        """Check if payment failed"""
        return self.status == PaymentStatus.FAILED.value
    
    def is_mpesa_payment(self) -> bool:
        """Check if this is an M-Pesa payment"""
        return self.payment_method == PaymentMethod.MPESA.value
    
    def calculate_net_amount(self) -> Decimal:
        """Calculate net amount after fees"""
        return self.amount - self.fees
    
    def get_display_amount(self) -> str:
        """Get formatted amount with currency"""
        return f"{self.currency} {self.amount:,.2f}"
    
    def get_payment_method_display(self) -> str:
        """Get human-readable payment method"""
        method_map = {
            PaymentMethod.MPESA: "M-Pesa",
            PaymentMethod.CASH: "Cash",
            PaymentMethod.BANK_TRANSFER: "Bank Transfer",
            PaymentMethod.CARD: "Card Payment",
            PaymentMethod.MOBILE_MONEY: "Mobile Money",
            PaymentMethod.CHEQUE: "Cheque"
        }
        return method_map.get(self.payment_method, self.payment_method.replace('_', ' ').title())
    
    def get_status_display(self) -> str:
        """Get human-readable status"""
        status_map = {
            PaymentStatus.PENDING: "Pending",
            PaymentStatus.COMPLETED: "Completed",
            PaymentStatus.FAILED: "Failed",
            PaymentStatus.CANCELLED: "Cancelled",
            PaymentStatus.REFUNDED: "Refunded",
            PaymentStatus.PROCESSING: "Processing"
        }
        return status_map.get(self.status, self.status.replace('_', ' ').title())
    
    def can_be_refunded(self) -> bool:
        """Check if payment can be refunded"""
        return (self.status == PaymentStatus.COMPLETED.value and 
                self.payment_method in [PaymentMethod.MPESA.value, PaymentMethod.CARD.value])
    
    def to_dict(self):
        """Convert payment to dictionary for JSON serialization"""
        return {
            'id': str(self.id),
            'customer_id': str(self.customer_id),
            'service_id': str(self.service_id) if self.service_id else None,
            'invoice_id': str(self.invoice_id) if self.invoice_id else None,
            'amount': str(self.amount),
            'currency': self.currency,
            'display_amount': self.get_display_amount(),
            'payment_method': self.payment_method,
            'payment_method_display': self.get_payment_method_display(),
            'status': self.status,
            'status_display': self.get_status_display(),
            'transaction_id': self.transaction_id,
            'reference_number': self.reference_number,
            'external_reference': self.external_reference,
            'mpesa_receipt_number': self.mpesa_receipt_number,
            'phone_number': self.phone_number,
            'account_reference': self.account_reference,
            'paid_at': self.paid_at.isoformat() if self.paid_at else None,
            'confirmed_at': self.confirmed_at.isoformat() if self.confirmed_at else None,
            'failure_reason': self.failure_reason,
            'fees': str(self.fees),
            'net_amount': str(self.net_amount) if self.net_amount else str(self.calculate_net_amount()),
            'is_reconciled': self.is_reconciled,
            'reconciled_at': self.reconciled_at.isoformat() if self.reconciled_at else None,
            'description': self.description,
            'notes': self.notes,
            'is_completed': self.is_completed(),
            'is_pending': self.is_pending(),
            'is_failed': self.is_failed(),
            'is_mpesa_payment': self.is_mpesa_payment(),
            'can_be_refunded': self.can_be_refunded(),
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        } 