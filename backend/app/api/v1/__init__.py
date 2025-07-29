"""
API v1 router combining all endpoints
"""

from fastapi import APIRouter

from .auth import router as auth_router
from .users import router as users_router
from .customers import router as customers_router
from .service_plans import router as service_plans_router

# Create v1 API router
api_router = APIRouter(prefix="/v1")

# Include sub-routers
api_router.include_router(auth_router)
api_router.include_router(users_router)
api_router.include_router(customers_router)
api_router.include_router(service_plans_router)

# Export router
__all__ = ["api_router"] 