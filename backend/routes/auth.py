from fastapi import APIRouter, HTTPException
from models.user import UserCreate, UserLogin, User, UserResponse
from utils.auth import hash_password, verify_password, create_access_token
from motor.motor_asyncio import AsyncIOMotorDatabase

router = APIRouter(prefix="/auth", tags=["auth"])

def init_auth_routes(db: AsyncIOMotorDatabase):
    
    @router.post("/register")
    async def register(user_data: UserCreate):
        # Check if user exists
        existing_user = await db.users.find_one({"email": user_data.email})
        if existing_user:
            raise HTTPException(status_code=400, detail="Email already registered")
        
        # Create user
        user = User(
            name=user_data.name,
            email=user_data.email,
            password_hash=hash_password(user_data.password)
        )
        
        user_dict = user.model_dump()
        user_dict['created_at'] = user_dict['created_at'].isoformat()
        
        await db.users.insert_one(user_dict)
        
        # Create token
        token = create_access_token({"user_id": user.id, "email": user.email, "role": user.role})
        
        return {
            "token": token,
            "user": UserResponse(**user.model_dump())
        }
    
    @router.post("/login")
    async def login(credentials: UserLogin):
        user_data = await db.users.find_one({"email": credentials.email})
        
        if not user_data:
            raise HTTPException(status_code=401, detail="Invalid email or password")
        
        if not verify_password(credentials.password, user_data["password_hash"]):
            raise HTTPException(status_code=401, detail="Invalid email or password")
        
        token = create_access_token({
            "user_id": user_data["id"],
            "email": user_data["email"],
            "role": user_data["role"]
        })
        
        user_data.pop("password_hash", None)
        user_data.pop("_id", None)
        
        return {
            "token": token,
            "user": user_data
        }
    
    return router
