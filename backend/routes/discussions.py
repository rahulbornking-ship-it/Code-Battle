from fastapi import APIRouter, HTTPException, Depends
from models.discussion import Discussion, DiscussionCreate
from middleware.auth_middleware import get_current_user
from motor.motor_asyncio import AsyncIOMotorDatabase
from typing import Optional

router = APIRouter(prefix="/discussions", tags=["discussions"])

def init_discussions_routes(db: AsyncIOMotorDatabase):
    
    @router.get("/")
    async def get_discussions(problem_id: Optional[str] = None, contest_id: Optional[str] = None):
        query = {}
        if problem_id:
            query["problem_id"] = problem_id
        if contest_id:
            query["contest_id"] = contest_id
        
        discussions = await db.discussions.find(query, {"_id": 0}).sort("created_at", -1).to_list(100)
        return discussions
    
    @router.post("/")
    async def create_discussion(discussion_data: DiscussionCreate, current_user: dict = Depends(get_current_user)):
        # Get user name
        user = await db.users.find_one({"id": current_user["user_id"]}, {"name": 1})
        
        discussion = Discussion(
            **discussion_data.model_dump(),
            author_id=current_user["user_id"],
            author_name=user["name"] if user else "Unknown"
        )
        
        discussion_dict = discussion.model_dump()
        discussion_dict['created_at'] = discussion_dict['created_at'].isoformat()
        
        await db.discussions.insert_one(discussion_dict)
        
        return {"message": "Discussion created", "discussion_id": discussion.id}
    
    @router.post("/{discussion_id}/upvote")
    async def upvote_discussion(discussion_id: str, current_user: dict = Depends(get_current_user)):
        result = await db.discussions.update_one(
            {"id": discussion_id},
            {"$inc": {"upvotes": 1}}
        )
        
        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Discussion not found")
        
        return {"message": "Upvoted"}
    
    return router
