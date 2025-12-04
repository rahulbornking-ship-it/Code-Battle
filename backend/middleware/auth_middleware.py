from fastapi import HTTPException, Security, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from utils.auth import decode_token

security = HTTPBearer()

async def get_current_user(credentials: HTTPAuthorizationCredentials = Security(security)):
    token = credentials.credentials
    payload = decode_token(token)
    
    if payload is None:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    
    return payload

async def get_current_admin(current_user: dict = Depends(get_current_user)):
    if current_user.get("role") not in ["admin", "problem_setter"]:
        raise HTTPException(status_code=403, detail="Admin access required")
    return current_user
