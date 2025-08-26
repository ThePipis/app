from fastapi import APIRouter, HTTPException
from typing import List

from ..models import Genre, Track
from ..server import db

router = APIRouter(prefix="/genres", tags=["genres"])

@router.get("/", response_model=List[Genre])
async def get_genres():
    """Obtener todos los géneros"""
    genres = await db.genres.find().to_list(100)
    
    # Si no hay géneros, crear los por defecto
    if not genres:
        default_genres = [
            Genre(name="Ambient AI", color="#1DB954", description="Música relajante generada por IA"),
            Genre(name="Classical AI", color="#E22134", description="Música clásica creada por inteligencia artificial"),
            Genre(name="Electronic AI", color="#FF6B35", description="Beats electrónicos generados por IA"),
            Genre(name="Jazz AI", color="#9B59B6", description="Jazz improvisado por inteligencia artificial"),
            Genre(name="Chill AI", color="#3498DB", description="Música chill y lo-fi generada por IA"),
            Genre(name="Rock AI", color="#E74C3C", description="Rock y metal creado por IA")
        ]
        
        for genre in default_genres:
            await db.genres.insert_one(genre.dict())
        
        genres = await db.genres.find().to_list(100)
    
    # Actualizar conteo de pistas por género
    result_genres = []
    for genre_doc in genres:
        genre = Genre(**genre_doc)
        track_count = await db.tracks.count_documents({"genre": genre.name})
        genre.trackCount = track_count
        
        # Actualizar en base de datos
        await db.genres.update_one(
            {"id": genre.id},
            {"$set": {"trackCount": track_count}}
        )
        
        result_genres.append(genre)
    
    return result_genres

@router.get("/{genre_id}/tracks", response_model=List[Track])
async def get_tracks_by_genre(genre_id: str, limit: int = 50):
    """Obtener pistas de un género específico"""
    genre = await db.genres.find_one({"id": genre_id})
    if not genre:
        raise HTTPException(status_code=404, detail="Género no encontrado")
    
    tracks = await db.tracks.find({"genre": genre["name"]}).limit(limit).to_list(limit)
    return [Track(**track) for track in tracks]

@router.get("/name/{genre_name}/tracks", response_model=List[Track])
async def get_tracks_by_genre_name(genre_name: str, limit: int = 50):
    """Obtener pistas de un género por nombre"""
    tracks = await db.tracks.find({"genre": genre_name}).limit(limit).to_list(limit)
    return [Track(**track) for track in tracks]