from fastapi import APIRouter, HTTPException, Depends
from models.problem import Problem, ProblemCreate
from middleware.auth_middleware import get_current_user, get_current_admin
from motor.motor_asyncio import AsyncIOMotorDatabase
from typing import List, Optional

router = APIRouter(prefix="/problems", tags=["problems"])

def init_problems_routes(db: AsyncIOMotorDatabase):
    
    @router.get("/")
    async def get_problems(difficulty: Optional[str] = None, topic: Optional[str] = None):
        query = {}
        if difficulty:
            query["difficulty"] = difficulty
        if topic:
            query["topics"] = topic
        
        problems = await db.problems.find(query, {"_id": 0, "test_cases": 0}).to_list(1000)
        return problems
    
    @router.get("/{problem_id}")
    async def get_problem(problem_id: str, current_user: dict = Depends(get_current_user)):
        problem = await db.problems.find_one({"id": problem_id}, {"_id": 0})
        
        if not problem:
            raise HTTPException(status_code=404, detail="Problem not found")
        
        # Hide test cases from response
        problem_copy = problem.copy()
        if "test_cases" in problem_copy:
            problem_copy["sample_tests"] = [tc for tc in problem_copy["test_cases"] if not tc.get("is_hidden", False)]
            del problem_copy["test_cases"]
        
        return problem_copy
    
    @router.post("/", dependencies=[Depends(get_current_admin)])
    async def create_problem(problem_data: ProblemCreate, current_user: dict = Depends(get_current_admin)):
        # Check if slug exists
        existing = await db.problems.find_one({"slug": problem_data.slug})
        if existing:
            raise HTTPException(status_code=400, detail="Problem slug already exists")
        
        problem = Problem(**problem_data.model_dump(), created_by=current_user["user_id"])
        
        problem_dict = problem.model_dump()
        problem_dict['created_at'] = problem_dict['created_at'].isoformat()
        
        await db.problems.insert_one(problem_dict)
        
        return {"message": "Problem created successfully", "problem_id": problem.id}
    
    @router.put("/{problem_id}", dependencies=[Depends(get_current_admin)])
    async def update_problem(problem_id: str, problem_data: ProblemCreate):
        result = await db.problems.update_one(
            {"id": problem_id},
            {"$set": problem_data.model_dump()}
        )
        
        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Problem not found")
        
        return {"message": "Problem updated successfully"}
    
    @router.delete("/{problem_id}", dependencies=[Depends(get_current_admin)])
    async def delete_problem(problem_id: str):
        result = await db.problems.delete_one({"id": problem_id})
        
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Problem not found")
        
        return {"message": "Problem deleted successfully"}
    
    return router
