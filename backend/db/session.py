from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from config import settings
# ==============================================================
# Database connection engine
# ==============================================================

# Format database URL safely for asyncpg
raw_db_url = settings.DATABASE_URL or "postgresql+asyncpg://postgres:postgres@localhost:5432/postgres"
if raw_db_url.startswith("postgres://"):
    db_url = raw_db_url.replace("postgres://", "postgresql+asyncpg://", 1)
elif raw_db_url.startswith("postgresql://") and not raw_db_url.startswith("postgresql+asyncpg://"):
    db_url = raw_db_url.replace("postgresql://", "postgresql+asyncpg://", 1)
else:
    db_url = raw_db_url

try:
    engine = create_async_engine(
        db_url,
        echo=False,
        future=True
    )
except Exception:
    engine = create_async_engine(
        "postgresql+asyncpg://postgres:postgres@localhost:5432/postgres",
        echo=False,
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
