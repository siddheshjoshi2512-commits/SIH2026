from pydantic import BaseModel, EmailStr
from typing import Optional
from app.models.domain import UserRole

class UserBase(BaseModel):
    email: EmailStr
    full_name: Optional[str] = None
    department: Optional[str] = None
    role: UserRole = UserRole.OFFICER

class UserCreate(UserBase):
    password: str

class UserResponse(UserBase):
    id: int
    is_active: bool

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str
    full_name: Optional[str] = None

class TokenData(BaseModel):
    email: Optional[str] = None
