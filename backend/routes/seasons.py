from fastapi import APIRouter, HTTPException, Depends
from models.season import Season, SeasonCreate
from middleware.auth_middleware import get_current_admin
from motor.motor_asyncio import AsyncIOMotorDatabase

router = APIRouter(prefix="/seasons", tags=["seasons"])

def init_seasons_routes(db: AsyncIOMotorDatabase):
    
    @router.get("/")
    async def get_seasons():
        seasons = await db.seasons.find({}, {"_id": 0}).to_list(100)
        return seasons
    
    @router.get("/{season_id}")
    async def get_season(season_id: str):
        season = await db.seasons.find_one({"id": season_id}, {"_id": 0})
        
        if not season:
            raise HTTPException(status_code=404, detail="Season not found")
        
        # Get contests
        contests = await db.contests.find(
            {"id": {"$in": season.get("contest_ids", [])}},
            {"_id": 0}
        ).to_list(100)
        season["contests"] = contests
        
        return season
    
    @router.post("/", dependencies=[Depends(get_current_admin)])
    async def create_season(season_data: SeasonCreate):
        season = Season(**season_data.model_dump())
        
        season_dict = season.model_dump()
        season_dict['start_date'] = season_dict['start_date'].isoformat()
        season_dict['end_date'] = season_dict['end_date'].isoformat()
        season_dict['created_at'] = season_dict['created_at'].isoformat()
        
        await db.seasons.insert_one(season_dict)
        
        return {"message": "Season created", "season_id": season.id}
    
    return router
