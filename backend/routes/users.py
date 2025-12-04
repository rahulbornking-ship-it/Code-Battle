from fastapi import APIRouter, HTTPException, Depends
from middleware.auth_middleware import get_current_user
from motor.motor_asyncio import AsyncIOMotorDatabase

router = APIRouter(prefix="/users", tags=["users"])

def init_users_routes(db: AsyncIOMotorDatabase):
    
    @router.get("/me")
    async def get_current_user_profile(current_user: dict = Depends(get_current_user)):
        user = await db.users.find_one({"id": current_user["user_id"]}, {"_id": 0, "password_hash": 0})
        
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        return user
    
    @router.get("/{user_id}")
    async def get_user_profile(user_id: str):
        user = await db.users.find_one({"id": user_id}, {"_id": 0, "password_hash": 0, "email": 0})
        
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        return user
    
    @router.get("/{user_id}/submissions")
    async def get_user_submissions(user_id: str):
        submissions = await db.submissions.find(
            {"user_id": user_id},
            {"_id": 0, "code": 0}
        ).sort("created_at", -1).to_list(100)
        
        return submissions
    
    return router
