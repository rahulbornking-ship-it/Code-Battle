from fastapi import APIRouter, HTTPException, Depends
from models.contest import Contest, ContestCreate, ContestRegister
from middleware.auth_middleware import get_current_user, get_current_admin
from motor.motor_asyncio import AsyncIOMotorDatabase
from datetime import datetime, timezone
from typing import Optional

router = APIRouter(prefix="/contests", tags=["contests"])

def init_contests_routes(db: AsyncIOMotorDatabase):
    
    @router.get("/")
    async def get_contests(status: Optional[str] = None, type: Optional[str] = None):
        query = {}
        if status:
            query["status"] = status
        if type:
            query["type"] = type
        
        contests = await db.contests.find(query, {"_id": 0}).to_list(1000)
        
        # Update contest status based on time
        now = datetime.now(timezone.utc)
        for contest in contests:
            start = datetime.fromisoformat(contest["start_time"]) if isinstance(contest["start_time"], str) else contest["start_time"]
            end = datetime.fromisoformat(contest["end_time"]) if isinstance(contest["end_time"], str) else contest["end_time"]
            
            if now < start:
                contest["status"] = "upcoming"
            elif now >= start and now <= end:
                contest["status"] = "live"
            else:
                contest["status"] = "finished"
        
        return contests
    
    @router.get("/{contest_id}")
    async def get_contest(contest_id: str):
        contest = await db.contests.find_one({"id": contest_id}, {"_id": 0})
        
        if not contest:
            raise HTTPException(status_code=404, detail="Contest not found")
        
        # Update status
        now = datetime.now(timezone.utc)
        start = datetime.fromisoformat(contest["start_time"]) if isinstance(contest["start_time"], str) else contest["start_time"]
        end = datetime.fromisoformat(contest["end_time"]) if isinstance(contest["end_time"], str) else contest["end_time"]
        
        if now < start:
            contest["status"] = "upcoming"
        elif now >= start and now <= end:
            contest["status"] = "live"
        else:
            contest["status"] = "finished"
        
        # Get problems if contest is live or user is registered
        if contest["status"] in ["live", "finished"]:
            problems = await db.problems.find(
                {"id": {"$in": contest["problem_ids"]}},
                {"_id": 0, "test_cases": 0, "editorial": 0}
            ).to_list(100)
            contest["problems"] = problems
        
        return contest
    
    @router.post("/", dependencies=[Depends(get_current_admin)])
    async def create_contest(contest_data: ContestCreate, current_user: dict = Depends(get_current_admin)):
        contest = Contest(**contest_data.model_dump(), created_by=current_user["user_id"])
        
        contest_dict = contest.model_dump()
        contest_dict['start_time'] = contest_dict['start_time'].isoformat()
        contest_dict['end_time'] = contest_dict['end_time'].isoformat()
        contest_dict['created_at'] = contest_dict['created_at'].isoformat()
        
        await db.contests.insert_one(contest_dict)
        
        return {"message": "Contest created successfully", "contest_id": contest.id}
    
    @router.post("/register")
    async def register_contest(registration: ContestRegister, current_user: dict = Depends(get_current_user)):
        contest = await db.contests.find_one({"id": registration.contest_id})
        
        if not contest:
            raise HTTPException(status_code=404, detail="Contest not found")
        
        if current_user["user_id"] in contest.get("registered_users", []):
            raise HTTPException(status_code=400, detail="Already registered")
        
        await db.contests.update_one(
            {"id": registration.contest_id},
            {"$push": {"registered_users": current_user["user_id"]}}
        )
        
        return {"message": "Registered successfully"}
    
    @router.get("/{contest_id}/leaderboard")
    async def get_leaderboard(contest_id: str):
        # Get all submissions for this contest
        submissions = await db.submissions.find(
            {"contest_id": contest_id, "verdict": "AC"},
            {"_id": 0}
        ).to_list(10000)
        
        # Calculate scores
        user_scores = {}
        for sub in submissions:
            user_id = sub["user_id"]
            if user_id not in user_scores:
                user_scores[user_id] = {
                    "user_id": user_id,
                    "score": 0,
                    "problems_solved": set(),
                    "time": 0
                }
            
            user_scores[user_id]["score"] += sub.get("score", 100)
            user_scores[user_id]["problems_solved"].add(sub["problem_id"])
            user_scores[user_id]["time"] += sub.get("time_taken", 0)
        
        # Get user details
        leaderboard = []
        for user_id, data in user_scores.items():
            user = await db.users.find_one({"id": user_id}, {"_id": 0, "name": 1, "rating": 1})
            if user:
                leaderboard.append({
                    "user_id": user_id,
                    "name": user["name"],
                    "rating": user.get("rating", 1200),
                    "score": data["score"],
                    "problems_solved": len(data["problems_solved"]),
                    "time": data["time"]
                })
        
        # Sort by score (desc), then by time (asc)
        leaderboard.sort(key=lambda x: (-x["score"], x["time"]))
        
        # Add ranks
        for i, entry in enumerate(leaderboard):
            entry["rank"] = i + 1
        
        return leaderboard
    
    return router
