from fastapi import APIRouter, HTTPException, Query
from typing import List, Optional
from datetime import datetime, timedelta
import random

from ..models import Track, TrackCreate, LikeRequest, SearchResult, RecentlyPlayed
from ..server import db

router = APIRouter(prefix="/tracks", tags=["tracks"])

@router.get("/", response_model=List[Track])
async def get_tracks(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, le=100),
    genre: Optional[str] = None
):
    """Obtener todas las pistas con paginación opcional"""
    filter_dict = {}
    if genre:
        filter_dict["genre"] = genre
    
    tracks = await db.tracks.find(filter_dict).skip(skip).limit(limit).to_list(limit)
    return [Track(**track) for track in tracks]

@router.get("/featured", response_model=List[Track])
async def get_featured_tracks(limit: int = Query(5, le=20)):
    """Obtener pistas destacadas"""
    tracks = await db.tracks.find().sort("likes", -1).limit(limit).to_list(limit)
    return [Track(**track) for track in tracks]

@router.get("/recent", response_model=List[Track])
async def get_recent_tracks(
    userId: str = "default-user",
    limit: int = Query(10, le=50)
):
    """Obtener pistas reproducidas recientemente"""
    recent_plays = await db.recently_played.find(
        {"userId": userId}
    ).sort("playedAt", -1).limit(limit).to_list(limit)
    
    track_ids = [play["trackId"] for play in recent_plays]
    tracks = await db.tracks.find({"id": {"$in": track_ids}}).to_list(len(track_ids))
    
    # Mantener el orden de reproducción reciente
    tracks_dict = {track["id"]: Track(**track) for track in tracks}
    ordered_tracks = [tracks_dict[track_id] for track_id in track_ids if track_id in tracks_dict]
    
    return ordered_tracks

@router.get("/{track_id}", response_model=Track)
async def get_track(track_id: str):
    """Obtener pista específica"""
    track = await db.tracks.find_one({"id": track_id})
    if not track:
        raise HTTPException(status_code=404, detail="Pista no encontrada")
    return Track(**track)

@router.post("/", response_model=Track)
async def create_track(track_data: TrackCreate, userId: str = "default-user"):
    """Crear nueva pista"""
    track = Track(**track_data.dict(), uploadedBy=userId)
    
    # Generar URL de audio temporal si no se proporciona
    if not track.audioUrl:
        track.audioUrl = "https://www.soundjay.com/misc/sounds/magic-chime-02.mp3"
    
    # Generar URL de cover temporal si no se proporciona
    if not track.coverUrl:
        track.coverUrl = f"https://images.unsplash.com/photo-{random.choice(['1493225457124-a3eb161ffa5f', '1571974599782-87624638275c'])}?w=300&h=300&fit=crop&crop=faces"
    
    await db.tracks.insert_one(track.dict())
    return track

@router.put("/{track_id}", response_model=Track)
async def update_track(track_id: str, track_data: TrackCreate):
    """Actualizar pista"""
    update_data = {k: v for k, v in track_data.dict().items() if v is not None}
    update_data["updatedAt"] = datetime.utcnow()
    
    result = await db.tracks.update_one(
        {"id": track_id},
        {"$set": update_data}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Pista no encontrada")
    
    updated_track = await db.tracks.find_one({"id": track_id})
    return Track(**updated_track)

@router.delete("/{track_id}")
async def delete_track(track_id: str):
    """Eliminar pista"""
    result = await db.tracks.delete_one({"id": track_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Pista no encontrada")
    return {"message": "Pista eliminada correctamente"}

@router.post("/{track_id}/like", response_model=Track)
async def toggle_like_track(track_id: str, like_request: LikeRequest):
    """Toggle like/unlike en una pista"""
    track = await db.tracks.find_one({"id": track_id})
    if not track:
        raise HTTPException(status_code=404, detail="Pista no encontrada")
    
    user_id = like_request.userId
    liked_by = track.get("likedBy", [])
    likes = track.get("likes", 0)
    
    if user_id in liked_by:
        # Unlike
        liked_by.remove(user_id)
        likes = max(0, likes - 1)
    else:
        # Like
        liked_by.append(user_id)
        likes += 1
    
    await db.tracks.update_one(
        {"id": track_id},
        {"$set": {"likedBy": liked_by, "likes": likes}}
    )
    
    updated_track = await db.tracks.find_one({"id": track_id})
    return Track(**updated_track)

@router.post("/{track_id}/play")
async def record_play(track_id: str, userId: str = "default-user"):
    """Registrar reproducción de pista"""
    # Verificar que la pista existe
    track = await db.tracks.find_one({"id": track_id})
    if not track:
        raise HTTPException(status_code=404, detail="Pista no encontrada")
    
    # Incrementar contador de reproducciones
    await db.tracks.update_one(
        {"id": track_id},
        {"$inc": {"playCount": 1}}
    )
    
    # Registrar en historial de reproducción reciente
    recent_play = RecentlyPlayed(userId=userId, trackId=track_id)
    await db.recently_played.insert_one(recent_play.dict())
    
    # Limpiar historial viejo (mantener solo últimas 100 reproducciones por usuario)
    old_plays = await db.recently_played.find(
        {"userId": userId}
    ).sort("playedAt", -1).skip(100).to_list(1000)
    
    if old_plays:
        old_ids = [play["_id"] for play in old_plays]
        await db.recently_played.delete_many({"_id": {"$in": old_ids}})
    
    return {"message": "Reproducción registrada"}

@router.get("/search/", response_model=SearchResult)
async def search_tracks(
    q: str = Query(..., min_length=1),
    limit: int = Query(20, le=50)
):
    """Buscar pistas por título, artista o álbum"""
    search_regex = {"$regex": q, "$options": "i"}
    
    tracks = await db.tracks.find({
        "$or": [
            {"title": search_regex},
            {"artist": search_regex},
            {"album": search_regex},
            {"genre": search_regex}
        ]
    }).limit(limit).to_list(limit)
    
    total = await db.tracks.count_documents({
        "$or": [
            {"title": search_regex},
            {"artist": search_regex},
            {"album": search_regex},
            {"genre": search_regex}
        ]
    })
    
    return SearchResult(
        tracks=[Track(**track) for track in tracks],
        total=total
    )