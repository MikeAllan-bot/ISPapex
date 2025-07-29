#!/usr/bin/env python3
"""
Verification script for core business models
Tests that all models can be imported and have correct structure
"""

import sys
import os

# Add the app directory to the Python path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))

def test_model_imports():
    """Test that all models can be imported successfully"""
    print("Testing model imports...")
    
    try:
        # Test core business models
        from app.models.customer import Customer, CustomerStatus
        from app.models.service_plan import ServicePlan, BillingCycle
        from app.models.customer_service import CustomerService, ServiceStatus
        from app.models.payment import Payment, PaymentMethod, PaymentStatus
        from app.models.invoice import Invoice, InvoiceStatus
        from app.models.router import Router
        from app.models.network import Network
        from app.models.ip_address import IPAddress, IPStatus
        from app.models.activity_log import ActivityLog
        from app.models.settings import Settings
        
        print("✅ All model imports successful")
        return True
        
    except ImportError as e:
        print(f"❌ Import error: {e}")
        return False
    except Exception as e:
        print(f"❌ Unexpected error: {e}")
        return False

def test_model_structure():
    """Test model structure and basic functionality"""
    print("\nTesting model structure...")
    
    try:
        from app.models import Customer, ServicePlan, CustomerService, Payment, Invoice, Router
        
        # Test Customer model
        customer_fields = ['customer_code', 'first_name', 'last_name', 'email', 'phone', 'address']
        for field in customer_fields:
            if not hasattr(Customer, field):
                print(f"❌ Customer model missing field: {field}")
                return False
        
        # Test ServicePlan model
        plan_fields = ['name', 'plan_code', 'download_speed', 'upload_speed', 'price', 'billing_cycle']
        for field in plan_fields:
            if not hasattr(ServicePlan, field):
                print(f"❌ ServicePlan model missing field: {field}")
                return False
        
        # Test Customer model methods
        if not hasattr(Customer, 'full_name'):
            print("❌ Customer model missing property: full_name")
            return False
            
        if not hasattr(Customer, 'is_business_customer'):
            print("❌ Customer model missing method: is_business_customer")
            return False
            
        # Test ServicePlan model methods
        if not hasattr(ServicePlan, 'speed_description'):
            print("❌ ServicePlan model missing property: speed_description")
            return False
            
        if not hasattr(ServicePlan, 'get_monthly_price'):
            print("❌ ServicePlan model missing method: get_monthly_price")
            return False
        
        print("✅ All model structures correct")
        return True
        
    except Exception as e:
        print(f"❌ Model structure test error: {e}")
        return False

def test_enum_definitions():
    """Test that all enum definitions are working"""
    print("\nTesting enum definitions...")
    
    try:
        from app.models.customer import CustomerStatus
        from app.models.service_plan import BillingCycle
        from app.models.customer_service import ServiceStatus
        from app.models.payment import PaymentMethod, PaymentStatus
        from app.models.invoice import InvoiceStatus
        from app.models.ip_address import IPStatus
        
        # Test CustomerStatus enum
        assert CustomerStatus.ACTIVE == "active"
        assert CustomerStatus.SUSPENDED == "suspended"
        assert CustomerStatus.TERMINATED == "terminated"
        assert CustomerStatus.PROSPECT == "prospect"
        
        # Test BillingCycle enum
        assert BillingCycle.DAILY == "daily"
        assert BillingCycle.WEEKLY == "weekly"
        assert BillingCycle.MONTHLY == "monthly"
        assert BillingCycle.QUARTERLY == "quarterly"
        assert BillingCycle.YEARLY == "yearly"
        
        # Test PaymentMethod enum
        assert PaymentMethod.MPESA == "mpesa"
        assert PaymentMethod.CASH == "cash"
        assert PaymentMethod.BANK_TRANSFER == "bank_transfer"
        
        # Test PaymentStatus enum
        assert PaymentStatus.PENDING == "pending"
        assert PaymentStatus.COMPLETED == "completed"
        assert PaymentStatus.FAILED == "failed"
        
        print("✅ All enum definitions correct")
        return True
        
    except Exception as e:
        print(f"❌ Enum test error: {e}")
        return False

def test_pydantic_schemas():
    """Test that Pydantic schemas can be imported"""
    print("\nTesting Pydantic schemas...")
    
    try:
        from app.schemas.customer import (
            CustomerCreateSchema, 
            CustomerUpdateSchema, 
            CustomerResponse,
            CustomerSearchSchema
        )
        from app.schemas.service_plan import (
            ServicePlanCreateSchema,
            ServicePlanUpdateSchema,
            ServicePlanResponse,
            ServicePlanSearchSchema
        )
        
        # Test schema instantiation
        customer_data = {
            "first_name": "John",
            "last_name": "Doe", 
            "phone": "+254712345678"
        }
        customer_schema = CustomerCreateSchema(**customer_data)
        assert customer_schema.first_name == "John"
        assert customer_schema.phone == "+254712345678"
        
        plan_data = {
            "name": "Test Plan",
            "plan_code": "TEST_10M",
            "download_speed": 10,
            "upload_speed": 5,
            "price": 2500.00,
            "billing_cycle": "monthly"
        }
        plan_schema = ServicePlanCreateSchema(**plan_data)
        assert plan_schema.name == "Test Plan"
        assert plan_schema.download_speed == 10
        
        print("✅ All Pydantic schemas working")
        return True
        
    except Exception as e:
        print(f"❌ Pydantic schema test error: {e}")
        return False

def test_model_relationships():
    """Test that model relationships are properly defined"""
    print("\nTesting model relationships...")
    
    try:
        from app.models import Customer, ServicePlan, CustomerService, Payment, Invoice, Router
        
        # Check Customer relationships
        assert hasattr(Customer, 'services'), "Customer missing 'services' relationship"
        assert hasattr(Customer, 'payments'), "Customer missing 'payments' relationship"
        assert hasattr(Customer, 'invoices'), "Customer missing 'invoices' relationship"
        
        # Check ServicePlan relationships
        assert hasattr(ServicePlan, 'customer_services'), "ServicePlan missing 'customer_services' relationship"
        
        # Check CustomerService relationships
        assert hasattr(CustomerService, 'customer'), "CustomerService missing 'customer' relationship"
        assert hasattr(CustomerService, 'service_plan'), "CustomerService missing 'service_plan' relationship"
        assert hasattr(CustomerService, 'router'), "CustomerService missing 'router' relationship"
        
        # Check Payment relationships
        assert hasattr(Payment, 'customer'), "Payment missing 'customer' relationship"
        assert hasattr(Payment, 'service'), "Payment missing 'service' relationship"
        assert hasattr(Payment, 'invoice'), "Payment missing 'invoice' relationship"
        
        print("✅ All model relationships defined correctly")
        return True
        
    except Exception as e:
        print(f"❌ Relationship test error: {e}")
        return False

def main():
    """Run all verification tests"""
    print("=" * 60)
    print("ISP Management System - Core Models Verification")
    print("=" * 60)
    
    tests = [
        test_model_imports,
        test_model_structure,
        test_enum_definitions,
        test_pydantic_schemas,
        test_model_relationships
    ]
    
    passed = 0
    failed = 0
    
    for test in tests:
        try:
            if test():
                passed += 1
            else:
                failed += 1
        except Exception as e:
            print(f"❌ Test {test.__name__} crashed: {e}")
            failed += 1
    
    print("\n" + "=" * 60)
    print(f"VERIFICATION RESULTS: {passed} passed, {failed} failed")
    print("=" * 60)
    
    if failed == 0:
        print("🎉 All core models are working correctly!")
        print("✅ Ready for Day 8-10 verification complete")
        return 0
    else:
        print("⚠️  Some tests failed. Please review the errors above.")
        return 1

if __name__ == "__main__":
    sys.exit(main()) 