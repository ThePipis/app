from fastapi import APIRouter, HTTPException
from typing import List

from ..models import Playlist, PlaylistCreate, Track
from ..server import db

router = APIRouter(prefix="/playlists", tags=["playlists"])

@router.get("/", response_model=List[Playlist])
async def get_playlists(userId: str = "default-user"):
    """Obtener playlists del usuario"""
    playlists = await db.playlists.find({"owner": userId}).to_list(100)
    return [Playlist(**playlist) for playlist in playlists]

@router.get("/public", response_model=List[Playlist])
async def get_public_playlists(limit: int = 20):
    """Obtener playlists públicas"""
    playlists = await db.playlists.find({"isPublic": True}).limit(limit).to_list(limit)
    return [Playlist(**playlist) for playlist in playlists]

@router.get("/{playlist_id}", response_model=Playlist)
async def get_playlist(playlist_id: str):
    """Obtener playlist específica"""
    playlist = await db.playlists.find_one({"id": playlist_id})
    if not playlist:
        raise HTTPException(status_code=404, detail="Playlist no encontrada")
    return Playlist(**playlist)

@router.get("/{playlist_id}/tracks", response_model=List[Track])
async def get_playlist_tracks(playlist_id: str):
    """Obtener pistas de una playlist"""
    playlist = await db.playlists.find_one({"id": playlist_id})
    if not playlist:
        raise HTTPException(status_code=404, detail="Playlist no encontrada")
    
    track_ids = playlist.get("tracks", [])
    if not track_ids:
        return []
    
    tracks = await db.tracks.find({"id": {"$in": track_ids}}).to_list(len(track_ids))
    
    # Mantener el orden de la playlist
    tracks_dict = {track["id"]: Track(**track) for track in tracks}
    ordered_tracks = [tracks_dict[track_id] for track_id in track_ids if track_id in tracks_dict]
    
    return ordered_tracks

@router.post("/", response_model=Playlist)
async def create_playlist(playlist_data: PlaylistCreate, userId: str = "default-user"):
    """Crear nueva playlist"""
    playlist = Playlist(**playlist_data.dict(), owner=userId)
    
    # Generar URL de cover por defecto si no se proporciona
    if not playlist.coverUrl:
        playlist.coverUrl = "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&h=300&fit=crop&crop=faces"
    
    await db.playlists.insert_one(playlist.dict())
    return playlist

@router.put("/{playlist_id}", response_model=Playlist)
async def update_playlist(playlist_id: str, playlist_data: PlaylistCreate):
    """Actualizar playlist"""
    from datetime import datetime
    
    update_data = {k: v for k, v in playlist_data.dict().items() if v is not None}
    update_data["updatedAt"] = datetime.utcnow()
    
    result = await db.playlists.update_one(
        {"id": playlist_id},
        {"$set": update_data}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Playlist no encontrada")
    
    updated_playlist = await db.playlists.find_one({"id": playlist_id})
    return Playlist(**updated_playlist)

@router.delete("/{playlist_id}")
async def delete_playlist(playlist_id: str):
    """Eliminar playlist"""
    result = await db.playlists.delete_one({"id": playlist_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Playlist no encontrada")
    return {"message": "Playlist eliminada correctamente"}

@router.post("/{playlist_id}/tracks/{track_id}")
async def add_track_to_playlist(playlist_id: str, track_id: str):
    """Añadir pista a playlist"""
    # Verificar que la playlist existe
    playlist = await db.playlists.find_one({"id": playlist_id})
    if not playlist:
        raise HTTPException(status_code=404, detail="Playlist no encontrada")
    
    # Verificar que la pista existe
    track = await db.tracks.find_one({"id": track_id})
    if not track:
        raise HTTPException(status_code=404, detail="Pista no encontrada")
    
    # Verificar que la pista no esté ya en la playlist
    current_tracks = playlist.get("tracks", [])
    if track_id in current_tracks:
        raise HTTPException(status_code=400, detail="La pista ya está en la playlist")
    
    # Añadir pista
    from datetime import datetime
    await db.playlists.update_one(
        {"id": playlist_id},
        {
            "$push": {"tracks": track_id},
            "$set": {"updatedAt": datetime.utcnow()}
        }
    )
    
    return {"message": "Pista añadida a la playlist"}

@router.delete("/{playlist_id}/tracks/{track_id}")
async def remove_track_from_playlist(playlist_id: str, track_id: str):
    """Quitar pista de playlist"""
    playlist = await db.playlists.find_one({"id": playlist_id})
    if not playlist:
        raise HTTPException(status_code=404, detail="Playlist no encontrada")
    
    current_tracks = playlist.get("tracks", [])
    if track_id not in current_tracks:
        raise HTTPException(status_code=404, detail="La pista no está en la playlist")
    
    # Quitar pista
    from datetime import datetime
    await db.playlists.update_one(
        {"id": playlist_id},
        {
            "$pull": {"tracks": track_id},
            "$set": {"updatedAt": datetime.utcnow()}
        }
    )
    
    return {"message": "Pista quitada de la playlist"}