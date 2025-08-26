from fastapi import APIRouter, HTTPException, BackgroundTasks
from typing import List
import asyncio
import random

from ..models import AIGenerator, GenerationRequest, GenerationResponse, Track, TrackCreate
from ..server import db

router = APIRouter(prefix="/generate", tags=["generate"])

@router.get("/generators", response_model=List[AIGenerator])
async def get_ai_generators():
    """Obtener modelos de IA disponibles"""
    generators = await db.ai_generators.find({"isActive": True}).to_list(100)
    
    # Si no hay generadores, crear los por defecto
    if not generators:
        default_generators = [
            AIGenerator(
                name="MusicGen Pro",
                description="Genera música AI de alta calidad con prompts de texto",
                model="musicgen-large",
                maxDuration=300,
                supportedGenres=["Todos"]
            ),
            AIGenerator(
                name="AIVA Composer",
                description="Especializado en música clásica y orquestal",
                model="aiva-classical",
                maxDuration=600,
                supportedGenres=["Classical AI", "Ambient AI"]
            ),
            AIGenerator(
                name="Suno AI Beat",
                description="Perfecto para crear beats y música electrónica",
                model="suno-electronic",
                maxDuration=240,
                supportedGenres=["Electronic AI", "Rock AI"]
            )
        ]
        
        for generator in default_generators:
            await db.ai_generators.insert_one(generator.dict())
        
        generators = await db.ai_generators.find({"isActive": True}).to_list(100)
    
    return [AIGenerator(**gen) for gen in generators]

@router.post("/", response_model=GenerationResponse)
async def create_generation_request(
    request: GenerationRequest,
    background_tasks: BackgroundTasks,
    userId: str = "default-user"
):
    """Crear solicitud de generación de música AI"""
    # Verificar que el generador existe
    generator = await db.ai_generators.find_one({"id": request.generatorId})
    if not generator:
        raise HTTPException(status_code=404, detail="Generador no encontrado")
    
    # Crear la solicitud de generación
    generation = GenerationResponse(
        prompt=request.prompt,
        generatorId=request.generatorId,
        status="pending"
    )
    
    await db.generations.insert_one(generation.dict())
    
    # Simular procesamiento en background
    background_tasks.add_task(simulate_ai_generation, generation.id, request, userId)
    
    return generation

async def simulate_ai_generation(generation_id: str, request: GenerationRequest, user_id: str):
    """Simular el proceso de generación de música AI"""
    try:
        # Actualizar estado a procesando
        await db.generations.update_one(
            {"id": generation_id},
            {"$set": {"status": "processing"}}
        )
        
        # Simular tiempo de procesamiento (3-8 segundos)
        await asyncio.sleep(random.uniform(3, 8))
        
        # Obtener información del generador
        generator = await db.ai_generators.find_one({"id": request.generatorId})
        
        # Crear la pista generada
        track_data = TrackCreate(
            title=f"AI Generated: {request.prompt[:30]}{'...' if len(request.prompt) > 30 else ''}",
            artist="Tu Creación AI",
            album="Generación Personalizada",
            duration=f"{request.duration // 60}:{(request.duration % 60):02d}",
            genre=request.genre or "AI Generated",
            generatedBy=generator["name"] if generator else "AI Unknown",
            prompt=request.prompt,
            isGenerated=True,
            coverUrl=random.choice([
                "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&h=300&fit=crop&crop=faces",
                "https://images.unsplash.com/photo-1571974599782-87624638275c?w=300&h=300&fit=crop&crop=faces"
            ]),
            audioUrl="https://www.soundjay.com/misc/sounds/magic-chime-02.mp3"
        )
        
        track = Track(**track_data.dict(), uploadedBy=user_id)
        await db.tracks.insert_one(track.dict())
        
        # Actualizar generación como completada
        from datetime import datetime
        await db.generations.update_one(
            {"id": generation_id},
            {
                "$set": {
                    "status": "completed",
                    "trackId": track.id,
                    "completedAt": datetime.utcnow()
                }
            }
        )
        
    except Exception as e:
        # Marcar como fallida en caso de error
        await db.generations.update_one(
            {"id": generation_id},
            {"$set": {"status": "failed"}}
        )
        print(f"Error in AI generation: {e}")

@router.get("/{generation_id}", response_model=GenerationResponse)
async def get_generation_status(generation_id: str):
    """Obtener estado de una generación"""
    generation = await db.generations.find_one({"id": generation_id})
    if not generation:
        raise HTTPException(status_code=404, detail="Generación no encontrada")
    
    return GenerationResponse(**generation)

@router.get("/history/", response_model=List[GenerationResponse])
async def get_generation_history(userId: str = "default-user", limit: int = 20):
    """Obtener historial de generaciones del usuario"""
    # Por simplicidad, devolvemos todas las generaciones
    # En una implementación real, filtrarías por userId
    generations = await db.generations.find().sort("createdAt", -1).limit(limit).to_list(limit)
    return [GenerationResponse(**gen) for gen in generations]