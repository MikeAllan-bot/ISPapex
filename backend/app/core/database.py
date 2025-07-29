"""
Database configuration and connection management for ISP Management System
"""

import logging
from typing import AsyncGenerator
from sqlalchemy import MetaData, create_engine, text
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine, async_sessionmaker
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.pool import NullPool, QueuePool

from app.core.config import settings

logger = logging.getLogger(__name__)

# Database metadata with naming convention for constraints
metadata = MetaData(
    naming_convention={
        "ix": "ix_%(column_0_label)s",
        "uq": "uq_%(table_name)s_%(column_0_name)s",
        "ck": "ck_%(table_name)s_%(constraint_name)s",
        "fk": "fk_%(table_name)s_%(column_0_name)s_%(referred_table_name)s",
        "pk": "pk_%(table_name)s",
    }
)

# Create base class for declarative models
Base = declarative_base(metadata=metadata)


class DatabaseConfig:
    """
    Database configuration and connection management
    """
    
    def __init__(self):
        self.database_url = str(settings.DATABASE_URL)
        self.async_database_url = self.database_url.replace("postgresql://", "postgresql+asyncpg://")
        
        # Create async engine with connection pooling
        self.async_engine = create_async_engine(
            self.async_database_url,
            echo=settings.DEBUG,  # Log SQL queries in debug mode
            future=True,
            pool_size=10,  # Number of connections to maintain
            max_overflow=20,  # Additional connections beyond pool_size
            pool_timeout=30,  # Timeout for getting connection from pool
            pool_recycle=3600,  # Recycle connections after 1 hour
            pool_pre_ping=True,  # Validate connections before use
        )
        
        # Create session factory
        self.async_session_factory = async_sessionmaker(
            bind=self.async_engine,
            class_=AsyncSession,
            expire_on_commit=False,
            autoflush=True,
            autocommit=False,
        )
        
        # For synchronous operations (like Alembic migrations)
        self.sync_engine = create_engine(
            self.database_url,
            echo=settings.DEBUG,
            future=True,
            poolclass=QueuePool,
            pool_size=5,
            max_overflow=10,
            pool_timeout=30,
            pool_recycle=3600,
            pool_pre_ping=True,
        )
    
    async def get_async_session(self) -> AsyncGenerator[AsyncSession, None]:
        """
        Get async database session
        """
        async with self.async_session_factory() as session:
            try:
                yield session
                await session.commit()
            except Exception:
                await session.rollback()
                raise
            finally:
                await session.close()
    
    async def health_check(self) -> bool:
        """
        Check database connectivity
        """
        try:
            async with self.async_session_factory() as session:
                await session.execute(text("SELECT 1"))
                return True
        except Exception as e:
            logger.error(f"Database health check failed: {e}")
            return False
    
    async def close(self):
        """
        Close database connections
        """
        if self.async_engine:
            await self.async_engine.dispose()
        if self.sync_engine:
            self.sync_engine.dispose()


# Global database instance
db_config = DatabaseConfig()

# Dependency for FastAPI routes
async def get_db_session() -> AsyncGenerator[AsyncSession, None]:
    """
    Dependency to get database session for FastAPI routes
    """
    async for session in db_config.get_async_session():
        yield session


# Utility functions
async def init_database():
    """
    Initialize database connection and verify connectivity
    """
    try:
        logger.info("Initializing database connection...")
        
        # Test connection
        health_ok = await db_config.health_check()
        if not health_ok:
            raise Exception("Database health check failed")
        
        logger.info("Database connection initialized successfully")
        return True
        
    except Exception as e:
        logger.error(f"Failed to initialize database: {e}")
        raise


async def close_database():
    """
    Close database connections gracefully
    """
    try:
        logger.info("Closing database connections...")
        await db_config.close()
        logger.info("Database connections closed successfully")
    except Exception as e:
        logger.error(f"Error closing database connections: {e}")


# Export commonly used items
__all__ = [
    "Base",
    "db_config", 
    "get_db_session",
    "init_database",
    "close_database",
    "DatabaseConfig",
    "metadata"
] 