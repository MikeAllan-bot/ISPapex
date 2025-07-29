"""Add core business models - Customer, ServicePlan, Payment, Invoice, Router, Network, etc

Revision ID: faf6866567d2
Revises: 5aea582f2b0a
Create Date: 2025-07-17 15:56:10.561279

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql


# revision identifiers, used by Alembic.
revision: str = 'faf6866567d2'
down_revision: Union[str, None] = '5aea582f2b0a'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Create Customers table
    op.create_table(
        'customers',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('customer_code', sa.String(length=20), nullable=False),
        sa.Column('first_name', sa.String(length=50), nullable=False),
        sa.Column('last_name', sa.String(length=50), nullable=False),
        sa.Column('email', sa.String(length=255), nullable=True),
        sa.Column('phone', sa.String(length=20), nullable=False),
        sa.Column('address', sa.Text(), nullable=True),
        sa.Column('id_number', sa.String(length=20), nullable=True),
        sa.Column('status', sa.String(length=20), nullable=False, server_default='active'),
        sa.Column('is_active', sa.Boolean(), nullable=False, server_default='true'),
        sa.Column('notes', sa.Text(), nullable=True),
        sa.Column('date_of_birth', sa.DateTime(), nullable=True),
        sa.Column('gender', sa.String(length=10), nullable=True),
        sa.Column('company_name', sa.String(length=100), nullable=True),
        sa.Column('business_registration', sa.String(length=50), nullable=True),
        sa.Column('registration_date', sa.DateTime(), nullable=False, server_default=sa.text('now()')),
        sa.Column('last_payment_date', sa.DateTime(), nullable=True),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('customer_code')
    )
    
    # Create indexes for customers
    op.create_index('idx_customer_code', 'customers', ['customer_code'])
    op.create_index('idx_customer_email', 'customers', ['email'])
    op.create_index('idx_customer_phone', 'customers', ['phone'])
    op.create_index('idx_customer_is_active', 'customers', ['is_active'])
    op.create_index('idx_customer_status_active', 'customers', ['status', 'is_active'])
    op.create_index('idx_customer_name', 'customers', ['first_name', 'last_name'])
    op.create_index('idx_customer_registration_date', 'customers', ['registration_date'])
    op.create_index('idx_customer_company', 'customers', ['company_name'])
    
    # Create Service Plans table
    op.create_table(
        'service_plans',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('name', sa.String(length=100), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('plan_code', sa.String(length=20), nullable=False),
        sa.Column('download_speed', sa.Integer(), nullable=False),
        sa.Column('upload_speed', sa.Integer(), nullable=False),
        sa.Column('data_limit', sa.Integer(), nullable=True),
        sa.Column('price', sa.Numeric(precision=10, scale=2), nullable=False),
        sa.Column('currency', sa.String(length=3), nullable=False, server_default='KES'),
        sa.Column('billing_cycle', sa.String(length=20), nullable=False, server_default='monthly'),
        sa.Column('is_active', sa.Boolean(), nullable=False, server_default='true'),
        sa.Column('is_featured', sa.Boolean(), nullable=False, server_default='false'),
        sa.Column('fair_usage_limit', sa.Integer(), nullable=True),
        sa.Column('throttled_speed', sa.Integer(), nullable=True),
        sa.Column('router_profile_name', sa.String(length=50), nullable=True),
        sa.Column('priority', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('min_contract_period', sa.Integer(), nullable=False, server_default='1'),
        sa.Column('setup_fee', sa.Numeric(precision=10, scale=2), nullable=False, server_default='0.00'),
        sa.Column('features', sa.Text(), nullable=True),
        sa.Column('terms_conditions', sa.Text(), nullable=True),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('name'),
        sa.UniqueConstraint('plan_code')
    )
    
    # Create indexes for service plans
    op.create_index('idx_service_plan_name', 'service_plans', ['name'])
    op.create_index('idx_service_plan_plan_code', 'service_plans', ['plan_code'])
    op.create_index('idx_service_plan_is_active', 'service_plans', ['is_active'])
    op.create_index('idx_service_plan_active_priority', 'service_plans', ['is_active', 'priority'])
    op.create_index('idx_service_plan_speed', 'service_plans', ['download_speed', 'upload_speed'])
    op.create_index('idx_service_plan_price', 'service_plans', ['price'])
    op.create_index('idx_service_plan_billing', 'service_plans', ['billing_cycle'])
    
    # Create Routers table  
    op.create_table(
        'routers',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('name', sa.String(length=100), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('ip_address', postgresql.INET(), nullable=False),
        sa.Column('api_port', sa.Integer(), nullable=False, server_default='8728'),
        sa.Column('username', sa.String(length=50), nullable=False),
        sa.Column('password', sa.String(length=255), nullable=False),
        sa.Column('location', sa.String(length=255), nullable=True),
        sa.Column('site_name', sa.String(length=100), nullable=True),
        sa.Column('contact_person', sa.String(length=100), nullable=True),
        sa.Column('contact_phone', sa.String(length=20), nullable=True),
        sa.Column('is_active', sa.Boolean(), nullable=False, server_default='true'),
        sa.Column('is_online', sa.Boolean(), nullable=False, server_default='false'),
        sa.Column('last_heartbeat', sa.DateTime(), nullable=True),
        sa.Column('last_sync', sa.DateTime(), nullable=True),
        sa.Column('model', sa.String(length=50), nullable=True),
        sa.Column('firmware_version', sa.String(length=20), nullable=True),
        sa.Column('serial_number', sa.String(length=50), nullable=True),
        sa.Column('max_users', sa.Integer(), nullable=True),
        sa.Column('current_users', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('lan_network', postgresql.INET(), nullable=True),
        sa.Column('wan_interface', sa.String(length=20), nullable=True),
        sa.Column('cpu_usage', sa.Integer(), nullable=True),
        sa.Column('memory_usage', sa.Integer(), nullable=True),
        sa.Column('uptime', sa.Integer(), nullable=True),
        sa.Column('notes', sa.Text(), nullable=True),
        sa.Column('maintenance_window', sa.String(length=100), nullable=True),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('name'),
        sa.UniqueConstraint('ip_address')
    )
    
    # Create indexes for routers
    op.create_index('idx_router_name', 'routers', ['name'])
    op.create_index('idx_router_ip_address', 'routers', ['ip_address'])
    op.create_index('idx_router_is_active', 'routers', ['is_active'])
    op.create_index('idx_router_active_online', 'routers', ['is_active', 'is_online'])
    op.create_index('idx_router_heartbeat', 'routers', ['last_heartbeat'])
    op.create_index('idx_router_location', 'routers', ['location'])
    op.create_index('idx_router_users', 'routers', ['current_users', 'max_users'])
    
    # Create Networks table
    op.create_table(
        'networks',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('name', sa.String(length=100), nullable=False),
        sa.Column('description', sa.String(length=255), nullable=True),
        sa.Column('network_address', postgresql.CIDR(), nullable=False),
        sa.Column('gateway', postgresql.INET(), nullable=False),
        sa.Column('dns_primary', postgresql.INET(), nullable=True),
        sa.Column('dns_secondary', postgresql.INET(), nullable=True),
        sa.Column('vlan_id', sa.Integer(), nullable=True),
        sa.Column('router_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('is_active', sa.String(length=20), nullable=False, server_default='yes'),
        sa.ForeignKeyConstraint(['router_id'], ['routers.id'], ),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('name'),
        sa.UniqueConstraint('network_address')
    )
    
    # Create indexes for networks
    op.create_index('idx_network_name', 'networks', ['name'])
    op.create_index('idx_network_network_address', 'networks', ['network_address'])
    op.create_index('idx_network_router_active', 'networks', ['router_id', 'is_active'])
    op.create_index('idx_network_vlan', 'networks', ['vlan_id'])
    
    # Create Customer Services table
    op.create_table(
        'customer_services',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('customer_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('service_plan_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('router_id', postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column('start_date', sa.Date(), nullable=False, server_default=sa.text('CURRENT_DATE')),
        sa.Column('end_date', sa.Date(), nullable=True),
        sa.Column('ipv4_address', postgresql.INET(), nullable=True),
        sa.Column('ipv6_address', postgresql.INET(), nullable=True),
        sa.Column('username', sa.String(length=50), nullable=False),
        sa.Column('password', sa.String(length=100), nullable=False),
        sa.Column('status', sa.String(length=20), nullable=False, server_default='active'),
        sa.Column('installation_date', sa.Date(), nullable=True),
        sa.Column('activation_date', sa.Date(), nullable=True),
        sa.Column('suspension_date', sa.Date(), nullable=True),
        sa.Column('suspension_reason', sa.String(length=255), nullable=True),
        sa.Column('last_billing_date', sa.Date(), nullable=True),
        sa.Column('next_billing_date', sa.Date(), nullable=True),
        sa.Column('mac_address', sa.String(length=17), nullable=True),
        sa.Column('static_ip', postgresql.INET(), nullable=True),
        sa.Column('vlan_id', sa.String(length=10), nullable=True),
        sa.Column('installation_notes', sa.String(length=500), nullable=True),
        sa.Column('support_notes', sa.String(length=500), nullable=True),
        sa.ForeignKeyConstraint(['customer_id'], ['customers.id'], ),
        sa.ForeignKeyConstraint(['router_id'], ['routers.id'], ),
        sa.ForeignKeyConstraint(['service_plan_id'], ['service_plans.id'], ),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('ipv4_address'),
        sa.UniqueConstraint('username')
    )
    
    # Create indexes for customer services
    op.create_index('idx_customer_service_ipv4_address', 'customer_services', ['ipv4_address'])
    op.create_index('idx_customer_service_ipv6_address', 'customer_services', ['ipv6_address'])
    op.create_index('idx_customer_service_username', 'customer_services', ['username'])
    op.create_index('idx_customer_service_status', 'customer_services', ['status'])
    op.create_index('idx_customer_service_customer_status', 'customer_services', ['customer_id', 'status'])
    op.create_index('idx_customer_service_dates', 'customer_services', ['start_date', 'end_date'])
    op.create_index('idx_customer_service_billing', 'customer_services', ['next_billing_date'])
    op.create_index('idx_customer_service_router', 'customer_services', ['router_id'])
    op.create_index('idx_customer_service_active', 'customer_services', ['status', 'start_date'])
    
    # Create IP Addresses table
    op.create_table(
        'ip_addresses',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('ip_address', postgresql.INET(), nullable=False),
        sa.Column('ip_version', sa.Integer(), nullable=False),
        sa.Column('network_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('customer_service_id', postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column('status', sa.String(length=20), nullable=False, server_default='available'),
        sa.Column('hostname', sa.String(length=255), nullable=True),
        sa.Column('description', sa.String(length=255), nullable=True),
        sa.ForeignKeyConstraint(['customer_service_id'], ['customer_services.id'], ),
        sa.ForeignKeyConstraint(['network_id'], ['networks.id'], ),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('ip_address')
    )
    
    # Create indexes for IP addresses
    op.create_index('idx_ip_address', 'ip_addresses', ['ip_address'])
    op.create_index('idx_ip_status', 'ip_addresses', ['status'])
    op.create_index('idx_ip_network_status', 'ip_addresses', ['network_id', 'status'])
    op.create_index('idx_ip_version_status', 'ip_addresses', ['ip_version', 'status'])
    op.create_index('idx_ip_customer_service', 'ip_addresses', ['customer_service_id'])
    
    # Create Payments table
    op.create_table(
        'payments',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('customer_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('service_id', postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column('invoice_id', postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column('amount', sa.Numeric(precision=10, scale=2), nullable=False),
        sa.Column('currency', sa.String(length=3), nullable=False, server_default='KES'),
        sa.Column('payment_method', sa.String(length=20), nullable=False),
        sa.Column('status', sa.String(length=20), nullable=False, server_default='pending'),
        sa.Column('transaction_id', sa.String(length=100), nullable=True),
        sa.Column('reference_number', sa.String(length=100), nullable=True),
        sa.Column('external_reference', sa.String(length=100), nullable=True),
        sa.Column('mpesa_receipt_number', sa.String(length=50), nullable=True),
        sa.Column('phone_number', sa.String(length=20), nullable=True),
        sa.Column('account_reference', sa.String(length=50), nullable=True),
        sa.Column('paid_at', sa.DateTime(), nullable=True),
        sa.Column('confirmed_at', sa.DateTime(), nullable=True),
        sa.Column('gateway_response', sa.Text(), nullable=True),
        sa.Column('failure_reason', sa.String(length=255), nullable=True),
        sa.Column('fees', sa.Numeric(precision=10, scale=2), nullable=False, server_default='0.00'),
        sa.Column('net_amount', sa.Numeric(precision=10, scale=2), nullable=True),
        sa.Column('is_reconciled', sa.String(length=20), nullable=False, server_default='no'),
        sa.Column('reconciled_at', sa.DateTime(), nullable=True),
        sa.Column('reconciled_by', postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column('description', sa.String(length=255), nullable=True),
        sa.Column('notes', sa.Text(), nullable=True),
        sa.ForeignKeyConstraint(['customer_id'], ['customers.id'], ),
        sa.ForeignKeyConstraint(['reconciled_by'], ['users.id'], ),
        sa.ForeignKeyConstraint(['service_id'], ['customer_services.id'], ),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('transaction_id')
    )
    
    # Create indexes for payments
    op.create_index('idx_payment_transaction_id', 'payments', ['transaction_id'])
    op.create_index('idx_payment_reference_number', 'payments', ['reference_number'])
    op.create_index('idx_payment_mpesa_receipt_number', 'payments', ['mpesa_receipt_number'])
    op.create_index('idx_payment_status', 'payments', ['status'])
    op.create_index('idx_payment_customer_status', 'payments', ['customer_id', 'status'])
    op.create_index('idx_payment_method_status', 'payments', ['payment_method', 'status'])
    op.create_index('idx_payment_date_amount', 'payments', ['paid_at', 'amount'])
    op.create_index('idx_payment_reconciliation', 'payments', ['is_reconciled', 'reconciled_at'])
    op.create_index('idx_payment_created_status', 'payments', ['created_at', 'status'])
    
    # Create Invoices table
    op.create_table(
        'invoices',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('invoice_number', sa.String(length=50), nullable=False),
        sa.Column('customer_id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('service_id', postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column('payment_id', postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column('amount', sa.Numeric(precision=10, scale=2), nullable=False),
        sa.Column('currency', sa.String(length=3), nullable=False, server_default='KES'),
        sa.Column('tax_amount', sa.Numeric(precision=10, scale=2), nullable=False, server_default='0.00'),
        sa.Column('discount_amount', sa.Numeric(precision=10, scale=2), nullable=False, server_default='0.00'),
        sa.Column('subtotal', sa.Numeric(precision=10, scale=2), nullable=False),
        sa.Column('status', sa.String(length=20), nullable=False, server_default='draft'),
        sa.Column('billing_period_start', sa.Date(), nullable=False),
        sa.Column('billing_period_end', sa.Date(), nullable=False),
        sa.Column('issue_date', sa.Date(), nullable=False, server_default=sa.text('CURRENT_DATE')),
        sa.Column('due_date', sa.Date(), nullable=False),
        sa.Column('paid_date', sa.Date(), nullable=True),
        sa.Column('sent_date', sa.Date(), nullable=True),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('notes', sa.Text(), nullable=True),
        sa.Column('terms_conditions', sa.Text(), nullable=True),
        sa.Column('service_description', sa.String(length=255), nullable=True),
        sa.Column('service_period_description', sa.String(length=100), nullable=True),
        sa.Column('payment_instructions', sa.Text(), nullable=True),
        sa.Column('payment_reference', sa.String(length=100), nullable=True),
        sa.Column('created_by', postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column('approved_by', postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column('sent_by', postgresql.UUID(as_uuid=True), nullable=True),
        sa.ForeignKeyConstraint(['approved_by'], ['users.id'], ),
        sa.ForeignKeyConstraint(['created_by'], ['users.id'], ),
        sa.ForeignKeyConstraint(['customer_id'], ['customers.id'], ),
        sa.ForeignKeyConstraint(['payment_id'], ['payments.id'], ),
        sa.ForeignKeyConstraint(['sent_by'], ['users.id'], ),
        sa.ForeignKeyConstraint(['service_id'], ['customer_services.id'], ),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('invoice_number')
    )
    
    # Create indexes for invoices
    op.create_index('idx_invoice_invoice_number', 'invoices', ['invoice_number'])
    op.create_index('idx_invoice_status', 'invoices', ['status'])
    op.create_index('idx_invoice_customer_status', 'invoices', ['customer_id', 'status'])
    op.create_index('idx_invoice_due_date', 'invoices', ['due_date'])
    op.create_index('idx_invoice_billing_period', 'invoices', ['billing_period_start', 'billing_period_end'])
    op.create_index('idx_invoice_issue_date', 'invoices', ['issue_date'])
    op.create_index('idx_invoice_status_due', 'invoices', ['status', 'due_date'])
    op.create_index('idx_invoice_amount', 'invoices', ['amount'])
    
    # Create Activity Logs table
    op.create_table(
        'activity_logs',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('user_id', postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column('action', sa.String(length=100), nullable=False),
        sa.Column('entity_type', sa.String(length=50), nullable=False),
        sa.Column('entity_id', postgresql.UUID(as_uuid=True), nullable=True),
        sa.Column('old_values', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column('new_values', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column('ip_address', postgresql.INET(), nullable=True),
        sa.Column('user_agent', sa.Text(), nullable=True),
        sa.Column('description', sa.String(length=255), nullable=True),
        sa.Column('extra_data', postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ),
        sa.PrimaryKeyConstraint('id')
    )
    
    # Create indexes for activity logs
    op.create_index('idx_activity_action', 'activity_logs', ['action'])
    op.create_index('idx_activity_entity_type', 'activity_logs', ['entity_type'])
    op.create_index('idx_activity_entity_id', 'activity_logs', ['entity_id'])
    op.create_index('idx_activity_user_action', 'activity_logs', ['user_id', 'action'])
    op.create_index('idx_activity_entity', 'activity_logs', ['entity_type', 'entity_id'])
    op.create_index('idx_activity_created', 'activity_logs', ['created_at'])
    op.create_index('idx_activity_action_created', 'activity_logs', ['action', 'created_at'])
    op.create_index('idx_activity_ip_created', 'activity_logs', ['ip_address', 'created_at'])
    
    # Create Settings table
    op.create_table(
        'settings',
        sa.Column('id', postgresql.UUID(as_uuid=True), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('key', sa.String(length=100), nullable=False),
        sa.Column('value', sa.Text(), nullable=True),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('is_encrypted', sa.Boolean(), nullable=False, server_default='false'),
        sa.Column('is_sensitive', sa.Boolean(), nullable=False, server_default='false'),
        sa.Column('category', sa.String(length=50), nullable=True),
        sa.Column('data_type', sa.String(length=20), nullable=False, server_default='string'),
        sa.Column('default_value', sa.Text(), nullable=True),
        sa.Column('validation_rules', sa.Text(), nullable=True),
        sa.Column('updated_by', postgresql.UUID(as_uuid=True), nullable=True),
        sa.ForeignKeyConstraint(['updated_by'], ['users.id'], ),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('key')
    )
    
    # Create indexes for settings
    op.create_index('idx_settings_key', 'settings', ['key'])
    op.create_index('idx_settings_category', 'settings', ['category'])
    op.create_index('idx_settings_sensitive', 'settings', ['is_sensitive'])
    op.create_index('idx_settings_updated', 'settings', ['updated_at'])


def downgrade() -> None:
    # Drop tables in reverse order (to handle foreign key dependencies)
    op.drop_table('settings')
    op.drop_table('activity_logs')
    op.drop_table('invoices')
    op.drop_table('payments')
    op.drop_table('ip_addresses')
    op.drop_table('customer_services')
    op.drop_table('networks')
    op.drop_table('routers')
    op.drop_table('service_plans')
    op.drop_table('customers')
