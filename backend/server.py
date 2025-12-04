from fastapi import FastAPI, APIRouter
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI(title="LeetBattle API", version="1.0.0")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Import and initialize routes
from routes.auth import init_auth_routes
from routes.problems import init_problems_routes
from routes.contests import init_contests_routes
from routes.submissions import init_submissions_routes
from routes.users import init_users_routes
from routes.discussions import init_discussions_routes
from routes.seasons import init_seasons_routes

# Root endpoint
@api_router.get("/")
async def root():
    return {"message": "LeetBattle API v1.0", "status": "running"}

# Initialize and include all routes
api_router.include_router(init_auth_routes(db))
api_router.include_router(init_problems_routes(db))
api_router.include_router(init_contests_routes(db))
api_router.include_router(init_submissions_routes(db))
api_router.include_router(init_users_routes(db))
api_router.include_router(init_discussions_routes(db))
api_router.include_router(init_seasons_routes(db))

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()