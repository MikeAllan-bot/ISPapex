from sqlalchemy import Column, String, Numeric, ForeignKey, Index, Date, DateTime, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.models.base import BaseModel
from decimal import Decimal
import enum


class InvoiceStatus(str, enum.Enum):
    """Invoice status enumeration"""
    DRAFT = "draft"
    PENDING = "pending"
    SENT = "sent"
    PAID = "paid"
    OVERDUE = "overdue"
    CANCELLED = "cancelled"
    REFUNDED = "refunded"


class Invoice(BaseModel):
    """
    Invoice model for customer billing
    
    Manages customer invoices with payment tracking, due dates,
    and comprehensive billing information.
    """
    __tablename__ = "invoices"
    
    # Invoice Identification
    invoice_number = Column(String(50), unique=True, nullable=False, index=True,
                          comment="Unique invoice number")
    
    # Foreign Keys
    customer_id = Column(UUID(as_uuid=True), ForeignKey('customers.id'), nullable=False,
                        comment="Reference to customer")
    service_id = Column(UUID(as_uuid=True), ForeignKey('customer_services.id'), nullable=True,
                       comment="Reference to service being billed")
    payment_id = Column(UUID(as_uuid=True), ForeignKey('payments.id'), nullable=True,
                       comment="Reference to payment (when paid)")
    
    # Financial Information
    amount = Column(Numeric(10, 2), nullable=False, comment="Invoice total amount")
    currency = Column(String(3), nullable=False, default="KES", comment="Currency code")
    tax_amount = Column(Numeric(10, 2), nullable=False, default=Decimal('0.00'),
                       comment="Tax amount")
    discount_amount = Column(Numeric(10, 2), nullable=False, default=Decimal('0.00'),
                           comment="Discount amount")
    subtotal = Column(Numeric(10, 2), nullable=False, comment="Subtotal before tax and discount")
    
    # Invoice Status
    status = Column(String(20), nullable=False, default=InvoiceStatus.DRAFT.value, index=True,
                   comment="Invoice status")
    
    # Billing Period
    billing_period_start = Column(Date, nullable=False, comment="Start of billing period")
    billing_period_end = Column(Date, nullable=False, comment="End of billing period")
    
    # Important Dates
    issue_date = Column(Date, nullable=False, default=func.current_date(),
                       comment="Date invoice was issued")
    due_date = Column(Date, nullable=False, comment="Payment due date")
    paid_date = Column(Date, nullable=True, comment="Date invoice was paid")
    sent_date = Column(Date, nullable=True, comment="Date invoice was sent to customer")
    
    # Invoice Details
    description = Column(Text, nullable=True, comment="Invoice description")
    notes = Column(Text, nullable=True, comment="Additional notes")
    terms_conditions = Column(Text, nullable=True, comment="Terms and conditions")
    
    # Service Details (for service invoices)
    service_description = Column(String(255), nullable=True, comment="Service description")
    service_period_description = Column(String(100), nullable=True, 
                                      comment="Service period description")
    
    # Payment Information
    payment_instructions = Column(Text, nullable=True, comment="Payment instructions")
    payment_reference = Column(String(100), nullable=True, comment="Payment reference number")
    
    # Administrative
    created_by = Column(UUID(as_uuid=True), ForeignKey('users.id'), nullable=True,
                       comment="User who created the invoice")
    approved_by = Column(UUID(as_uuid=True), ForeignKey('users.id'), nullable=True,
                        comment="User who approved the invoice")
    sent_by = Column(UUID(as_uuid=True), ForeignKey('users.id'), nullable=True,
                    comment="User who sent the invoice")
    
    # Relationships
    customer = relationship("Customer", back_populates="invoices")
    service = relationship("CustomerService", back_populates="invoices")
    payment = relationship("Payment", back_populates="invoice", uselist=False)
    creator = relationship("User", foreign_keys=[created_by])
    approver = relationship("User", foreign_keys=[approved_by])
    sender = relationship("User", foreign_keys=[sent_by])
    
    # Database Indexes
    __table_args__ = (
        Index('idx_invoice_customer_status', 'customer_id', 'status'),
        Index('idx_invoice_due_date', 'due_date'),
        Index('idx_invoice_billing_period', 'billing_period_start', 'billing_period_end'),
        Index('idx_invoice_issue_date', 'issue_date'),
        Index('idx_invoice_status_due', 'status', 'due_date'),
        Index('idx_invoice_amount', 'amount'),
    )
    
    def __repr__(self):
        return f"<Invoice(number='{self.invoice_number}', amount='{self.amount}', status='{self.status}')>"
    
    def is_paid(self) -> bool:
        """Check if invoice is paid"""
        return self.status == InvoiceStatus.PAID.value
    
    def is_overdue(self) -> bool:
        """Check if invoice is overdue"""
        if self.is_paid():
            return False
        from datetime import date
        return (self.status in [InvoiceStatus.PENDING.value, InvoiceStatus.SENT.value] and 
                self.due_date < date.today())
    
    def is_draft(self) -> bool:
        """Check if invoice is in draft status"""
        return self.status == InvoiceStatus.DRAFT.value
    
    def can_be_paid(self) -> bool:
        """Check if invoice can be paid"""
        return self.status in [InvoiceStatus.PENDING.value, InvoiceStatus.SENT.value, 
                              InvoiceStatus.OVERDUE.value]
    
    def days_overdue(self) -> int:
        """Calculate days overdue"""
        if not self.is_overdue():
            return 0
        from datetime import date
        return (date.today() - self.due_date).days
    
    def days_until_due(self) -> int:
        """Calculate days until due"""
        if self.is_paid():
            return 0
        from datetime import date
        delta = self.due_date - date.today()
        return delta.days
    
    def calculate_total(self) -> Decimal:
        """Calculate total amount (subtotal - discount + tax)"""
        return self.subtotal - self.discount_amount + self.tax_amount
    
    def get_display_amount(self) -> str:
        """Get formatted amount with currency"""
        return f"{self.currency} {self.amount:,.2f}"
    
    def get_status_display(self) -> str:
        """Get human-readable status"""
        status_map = {
            InvoiceStatus.DRAFT: "Draft",
            InvoiceStatus.PENDING: "Pending",
            InvoiceStatus.SENT: "Sent",
            InvoiceStatus.PAID: "Paid",
            InvoiceStatus.OVERDUE: "Overdue",
            InvoiceStatus.CANCELLED: "Cancelled",
            InvoiceStatus.REFUNDED: "Refunded"
        }
        return status_map.get(self.status, self.status.replace('_', ' ').title())
    
    def get_billing_period_description(self) -> str:
        """Get formatted billing period"""
        if self.service_period_description:
            return self.service_period_description
        return f"{self.billing_period_start.strftime('%d %b %Y')} - {self.billing_period_end.strftime('%d %b %Y')}"
    
    def generate_invoice_number(self) -> str:
        """Generate unique invoice number"""
        from datetime import datetime
        timestamp = datetime.now().strftime("%Y%m")
        # This would need to be implemented with proper sequence logic
        return f"INV-{timestamp}-XXXX"
    
    def mark_as_paid(self, payment_id: str, paid_date: Date = None):
        """Mark invoice as paid"""
        from datetime import date
        self.status = InvoiceStatus.PAID.value
        self.payment_id = payment_id
        self.paid_date = paid_date or date.today()
    
    def mark_as_overdue(self):
        """Mark invoice as overdue"""
        if self.can_be_paid():
            self.status = InvoiceStatus.OVERDUE.value
    
    def to_dict(self):
        """Convert invoice to dictionary for JSON serialization"""
        return {
            'id': str(self.id),
            'invoice_number': self.invoice_number,
            'customer_id': str(self.customer_id),
            'service_id': str(self.service_id) if self.service_id else None,
            'payment_id': str(self.payment_id) if self.payment_id else None,
            'amount': str(self.amount),
            'currency': self.currency,
            'display_amount': self.get_display_amount(),
            'tax_amount': str(self.tax_amount),
            'discount_amount': str(self.discount_amount),
            'subtotal': str(self.subtotal),
            'calculated_total': str(self.calculate_total()),
            'status': self.status,
            'status_display': self.get_status_display(),
            'billing_period_start': self.billing_period_start.isoformat() if self.billing_period_start else None,
            'billing_period_end': self.billing_period_end.isoformat() if self.billing_period_end else None,
            'billing_period_description': self.get_billing_period_description(),
            'issue_date': self.issue_date.isoformat() if self.issue_date else None,
            'due_date': self.due_date.isoformat() if self.due_date else None,
            'paid_date': self.paid_date.isoformat() if self.paid_date else None,
            'sent_date': self.sent_date.isoformat() if self.sent_date else None,
            'description': self.description,
            'notes': self.notes,
            'service_description': self.service_description,
            'payment_instructions': self.payment_instructions,
            'payment_reference': self.payment_reference,
            'is_paid': self.is_paid(),
            'is_overdue': self.is_overdue(),
            'is_draft': self.is_draft(),
            'can_be_paid': self.can_be_paid(),
            'days_overdue': self.days_overdue(),
            'days_until_due': self.days_until_due(),
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        } 