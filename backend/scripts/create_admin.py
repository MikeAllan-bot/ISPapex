#!/usr/bin/env python3
"""
Script to create an admin user for the ISP Management System
"""

import asyncio
import sys
import os

# Add the app directory to the Python path
sys.path.append(os.path.dirname(os.path.dirname(__file__)))

from app.core.database import db_config
from app.models.user import User, UserRole, UserStatus
from app.services.user import UserService
from app.schemas.auth import UserCreate


async def create_admin_user():
    """
    Create an admin user if one doesn't exist
    """
    try:
        # Create database session
        async with db_config.async_session_factory() as db:
            user_service = UserService(db)
            
            # Check if admin user already exists
            admin_user = await user_service.get_by_username("admin")
            if admin_user:
                print("✅ Admin user already exists!")
                print(f"   Username: {admin_user.username}")
                print(f"   Email: {admin_user.email}")
                print(f"   Role: {admin_user.role.value}")
                return
            
            # Create admin user
            admin_data = UserCreate(
                username="admin",
                email="admin@example.com",
                first_name="System",
                last_name="Administrator",
                password="admin123!@#",  # Change this in production!
                role=UserRole.ADMIN,
                is_active=True,
                phone="+254700000000",
                bio="System Administrator Account",
                timezone="Africa/Nairobi",
                language="en"
            )
            
            admin_user = await user_service.create_user(admin_data)
            
            print("✅ Admin user created successfully!")
            print(f"   Username: {admin_user.username}")
            print(f"   Email: {admin_user.email}")
            print(f"   Password: admin123!@# (CHANGE THIS IN PRODUCTION!)")
            print(f"   Role: {admin_user.role.value}")
            print(f"   User ID: {admin_user.id}")
            
    except Exception as e:
        print(f"❌ Error creating admin user: {e}")
        raise


async def create_demo_users():
    """
    Create demo users for testing
    """
    try:
        async with db_config.async_session_factory() as db:
            user_service = UserService(db)
            
            # Demo operator user
            operator_user = await user_service.get_by_username("operator")
            if not operator_user:
                operator_data = UserCreate(
                    username="operator",
                    email="operator@example.com",
                    first_name="John",
                    last_name="Operator",
                    password="operator123",
                    role=UserRole.OPERATOR,
                    is_active=True,
                    phone="+254700000001",
                    bio="Demo Operator Account",
                    timezone="Africa/Nairobi",
                    language="en"
                )
                
                operator_user = await user_service.create_user(operator_data)
                print(f"✅ Operator user created: {operator_user.username}")
            
            # Demo viewer user
            viewer_user = await user_service.get_by_username("viewer")
            if not viewer_user:
                viewer_data = UserCreate(
                    username="viewer",
                    email="viewer@example.com",
                    first_name="Jane",
                    last_name="Viewer",
                    password="viewer123",
                    role=UserRole.VIEWER,
                    is_active=True,
                    phone="+254700000002",
                    bio="Demo Viewer Account",
                    timezone="Africa/Nairobi",
                    language="en"
                )
                
                viewer_user = await user_service.create_user(viewer_data)
                print(f"✅ Viewer user created: {viewer_user.username}")
                
    except Exception as e:
        print(f"❌ Error creating demo users: {e}")


async def main():
    """
    Main function
    """
    print("🚀 ISP Management System - User Creation")
    print("=" * 50)
    
    try:
        # Test database connection
        healthy = await db_config.health_check()
        if not healthy:
            print("❌ Database connection failed!")
            return
        
        print("✅ Database connection successful")
        
        # Create admin user
        await create_admin_user()
        
        # Ask if user wants to create demo users
        create_demo = input("\n🤔 Create demo users (operator, viewer)? (y/N): ").lower().strip()
        if create_demo in ['y', 'yes']:
            await create_demo_users()
        
        print("\n🎉 User creation completed!")
        print("\n📝 Next steps:")
        print("   1. Change the admin password after first login")
        print("   2. Create additional users as needed")
        print("   3. Test the authentication endpoints")
        
    except Exception as e:
        print(f"❌ Script failed: {e}")
        sys.exit(1)


if __name__ == "__main__":
    asyncio.run(main()) 