from fastapi import APIRouter, HTTPException, Depends
from models.submission import Submission, SubmissionCreate
from middleware.auth_middleware import get_current_user
from motor.motor_asyncio import AsyncIOMotorDatabase
import httpx
import os
from typing import Optional

router = APIRouter(prefix="/submissions", tags=["submissions"])

# Judge service URL (external service)
JUDGE_SERVICE_URL = os.environ.get("JUDGE_SERVICE_URL", "http://localhost:5000")

def init_submissions_routes(db: AsyncIOMotorDatabase):
    
    @router.post("/")
    async def submit_code(submission_data: SubmissionCreate, current_user: dict = Depends(get_current_user)):
        # Get problem
        problem = await db.problems.find_one({"id": submission_data.problem_id})
        if not problem:
            raise HTTPException(status_code=404, detail="Problem not found")
        
        # Create submission
        submission = Submission(
            user_id=current_user["user_id"],
            problem_id=submission_data.problem_id,
            contest_id=submission_data.contest_id,
            language=submission_data.language,
            code=submission_data.code
        )
        
        submission_dict = submission.model_dump()
        submission_dict['created_at'] = submission_dict['created_at'].isoformat()
        
        await db.submissions.insert_one(submission_dict)
        
        # Call judge service (async, we'll mock for now)
        # In production, this would be a real API call to a sandboxed judge
        try:
            # Mock judge response
            test_cases = problem.get("test_cases", [])
            total_tests = len(test_cases)
            
            # Simulate judging (in production, call real judge API)
            verdict = "AC"  # Mock: always accept for now
            passed = total_tests
            score = 100
            time_taken = 150  # ms
            memory_used = 32  # MB
            
            # Update submission
            await db.submissions.update_one(
                {"id": submission.id},
                {"$set": {
                    "verdict": verdict,
                    "test_cases_passed": passed,
                    "total_test_cases": total_tests,
                    "score": score,
                    "time_taken": time_taken,
                    "memory_used": memory_used
                }}
            )
            
            return {
                "submission_id": submission.id,
                "verdict": verdict,
                "test_cases_passed": passed,
                "total_test_cases": total_tests,
                "score": score,
                "time_taken": time_taken,
                "memory_used": memory_used
            }
        
        except Exception as e:
            await db.submissions.update_one(
                {"id": submission.id},
                {"$set": {"verdict": "CE", "error_message": str(e)}}
            )
            raise HTTPException(status_code=500, detail="Judging failed")
    
    @router.get("/")
    async def get_submissions(
        problem_id: Optional[str] = None,
        contest_id: Optional[str] = None,
        current_user: dict = Depends(get_current_user)
    ):
        query = {"user_id": current_user["user_id"]}
        if problem_id:
            query["problem_id"] = problem_id
        if contest_id:
            query["contest_id"] = contest_id
        
        submissions = await db.submissions.find(
            query,
            {"_id": 0, "code": 0}
        ).sort("created_at", -1).to_list(100)
        
        return submissions
    
    @router.get("/{submission_id}")
    async def get_submission(submission_id: str, current_user: dict = Depends(get_current_user)):
        submission = await db.submissions.find_one({"id": submission_id}, {"_id": 0})
        
        if not submission:
            raise HTTPException(status_code=404, detail="Submission not found")
        
        if submission["user_id"] != current_user["user_id"]:
            raise HTTPException(status_code=403, detail="Not authorized")
        
        return submission
    
    return router
