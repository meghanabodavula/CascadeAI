from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from backend.config import settings
# ==============================================================
# Database connection engine
# ==============================================================

# TODO: Set up real async engine using SQLAlchemy in Phase 2
engine = create_async_engine(
    settings.DATABASE_URL,
    echo=True,
    future=True
)

async_session = async_sessionmaker(
    engine,
    class_=AsyncSession,
    expire_on_commit=False
)

# Dependency injection for route handlers
async def get_db():
    # TODO: Connect to actual database in Phase 2
    # For now, this is a mock placeholder to allow route handlers to compile
    async with async_session() as session:
        try:
            yield session
        finally:
            await session.close()
            pass
