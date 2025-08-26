from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime
import uuid

# Track Model
class TrackBase(BaseModel):
    title: str
    artist: str
    album: Optional[str] = None
    duration: str
    coverUrl: Optional[str] = None
    audioUrl: Optional[str] = None
    genre: Optional[str] = None
    generatedBy: Optional[str] = None
    prompt: Optional[str] = None
    isGenerated: bool = False
    fileSize: Optional[int] = None

class TrackCreate(TrackBase):
    pass

class Track(TrackBase):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    likes: int = 0
    likedBy: List[str] = []
    playCount: int = 0
    uploadedBy: Optional[str] = None
    createdAt: datetime = Field(default_factory=datetime.utcnow)

# Playlist Model
class PlaylistBase(BaseModel):
    name: str
    description: Optional[str] = None
    coverUrl: Optional[str] = None
    isPublic: bool = True

class PlaylistCreate(PlaylistBase):
    pass

class Playlist(PlaylistBase):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    tracks: List[str] = []
    owner: Optional[str] = None
    createdAt: datetime = Field(default_factory=datetime.utcnow)
    updatedAt: datetime = Field(default_factory=datetime.utcnow)

# Genre Model
class Genre(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    color: str
    description: Optional[str] = None
    trackCount: int = 0

# User Model (básico)
class UserBase(BaseModel):
    username: str
    email: str
    avatar: Optional[str] = None

class User(UserBase):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    likedTracks: List[str] = []
    playlists: List[str] = []
    createdAt: datetime = Field(default_factory=datetime.utcnow)

# Recently Played Model
class RecentlyPlayed(BaseModel):
    userId: str
    trackId: str
    playedAt: datetime = Field(default_factory=datetime.utcnow)

# AI Generator Model
class AIGenerator(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: str
    model: str
    maxDuration: int
    supportedGenres: List[str]
    isActive: bool = True

# Generation Request Model
class GenerationRequest(BaseModel):
    prompt: str
    generatorId: str
    genre: Optional[str] = None
    duration: int = 180

class GenerationResponse(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    status: str = "pending"  # pending, processing, completed, failed
    prompt: str
    generatorId: str
    trackId: Optional[str] = None
    createdAt: datetime = Field(default_factory=datetime.utcnow)
    completedAt: Optional[datetime] = None

# Upload Models
class UploadRequest(BaseModel):
    filename: str
    fileSize: int
    contentType: str

class UploadResponse(BaseModel):
    uploadId: str
    uploadUrl: str
    
class CompleteUploadRequest(BaseModel):
    uploadId: str
    trackInfo: TrackCreate

# Search Models
class SearchResult(BaseModel):
    tracks: List[Track] = []
    total: int = 0
    
# Like/Unlike Request
class LikeRequest(BaseModel):
    userId: str = "default-user"  # Por ahora usuario por defecto