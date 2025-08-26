"""
Script para poblar la base de datos con datos iniciales
"""
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import os
from dotenv import load_dotenv
from pathlib import Path

# Load environment variables
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
db_name = os.environ['DB_NAME']

# Sample data
sample_tracks = [
    {
        "id": "1",
        "title": "Ethereal Frequencies",
        "artist": "AI Composer Alpha",
        "album": "Digital Dreams",
        "duration": "3:42",
        "coverUrl": "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&h=300&fit=crop&crop=faces",
        "audioUrl": "https://www.soundjay.com/misc/sounds/magic-chime-02.mp3",
        "genre": "Ambient AI",
        "generatedBy": "GPT-Music-V2",
        "createdAt": "2024-01-15T00:00:00Z",
        "likes": 1250,
        "likedBy": [],
        "isGenerated": True,
        "playCount": 2500,
        "uploadedBy": "default-user"
    },
    {
        "id": "2",
        "title": "Neural Symphony No.1",
        "artist": "DeepMind Beats",
        "album": "Artificial Emotions",
        "duration": "4:28",
        "coverUrl": "https://images.unsplash.com/photo-1571974599782-87624638275c?w=300&h=300&fit=crop&crop=faces",
        "audioUrl": "https://www.soundjay.com/misc/sounds/magic-chime-02.mp3",
        "genre": "Classical AI",
        "generatedBy": "Claude-Music-Pro",
        "createdAt": "2024-01-14T00:00:00Z",
        "likes": 2890,
        "likedBy": ["default-user"],
        "isGenerated": True,
        "playCount": 4200,
        "uploadedBy": "default-user"
    },
    {
        "id": "3",
        "title": "Binary Sunrise",
        "artist": "Algorithm Orchestra",
        "album": "Code & Melodies",
        "duration": "3:15",
        "coverUrl": "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&h=300&fit=crop&crop=faces",
        "audioUrl": "https://www.soundjay.com/misc/sounds/magic-chime-02.mp3",
        "genre": "Electronic AI",
        "generatedBy": "Suno-AI-V3",
        "createdAt": "2024-01-13T00:00:00Z",
        "likes": 3240,
        "likedBy": [],
        "isGenerated": True,
        "playCount": 1800,
        "uploadedBy": "default-user"
    },
    {
        "id": "4",
        "title": "Quantum Jazz Fusion",
        "artist": "AI Improviser",
        "album": "Machine Learning Blues",
        "duration": "5:22",
        "coverUrl": "https://images.unsplash.com/photo-1571974599782-87624638275c?w=300&h=300&fit=crop&crop=faces",
        "audioUrl": "https://www.soundjay.com/misc/sounds/magic-chime-02.mp3",
        "genre": "Jazz AI",
        "generatedBy": "MusicLM-Advanced",
        "createdAt": "2024-01-12T00:00:00Z",
        "likes": 1876,
        "likedBy": ["default-user"],
        "isGenerated": True,
        "playCount": 3100,
        "uploadedBy": "default-user"
    },
    {
        "id": "5",
        "title": "Synthetic Serenity",
        "artist": "Neural Network Sound",
        "album": "Peaceful Algorithms",
        "duration": "4:03",
        "coverUrl": "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&h=300&fit=crop&crop=faces",
        "audioUrl": "https://www.soundjay.com/misc/sounds/magic-chime-02.mp3",
        "genre": "Chill AI",
        "generatedBy": "AIVA-Composer",
        "createdAt": "2024-01-11T00:00:00Z",
        "likes": 987,
        "likedBy": [],
        "isGenerated": True,
        "playCount": 1250,
        "uploadedBy": "default-user"
    }
]

sample_playlists = [
    {
        "id": "1",
        "name": "Mi Música AI Favorita",
        "description": "Las mejores canciones generadas por IA",
        "coverUrl": "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&h=300&fit=crop&crop=faces",
        "tracks": ["1", "2", "4"],
        "owner": "default-user",
        "isPublic": True,
        "createdAt": "2024-01-10T00:00:00Z",
        "updatedAt": "2024-01-15T00:00:00Z"
    },
    {
        "id": "2",
        "name": "Ambient AI Collection",
        "description": "Música relajante creada por inteligencia artificial",
        "coverUrl": "https://images.unsplash.com/photo-1571974599782-87624638275c?w=300&h=300&fit=crop&crop=faces",
        "tracks": ["1", "5"],
        "owner": "default-user",
        "isPublic": True,
        "createdAt": "2024-01-08T00:00:00Z",
        "updatedAt": "2024-01-08T00:00:00Z"
    }
]

sample_genres = [
    {
        "id": "1",
        "name": "Ambient AI",
        "color": "#1DB954",
        "description": "Música relajante generada por IA",
        "trackCount": 0
    },
    {
        "id": "2",
        "name": "Classical AI",
        "color": "#E22134",
        "description": "Música clásica creada por inteligencia artificial",
        "trackCount": 0
    },
    {
        "id": "3",
        "name": "Electronic AI",
        "color": "#FF6B35",
        "description": "Beats electrónicos generados por IA",
        "trackCount": 0
    },
    {
        "id": "4",
        "name": "Jazz AI",
        "color": "#9B59B6",
        "description": "Jazz improvisado por inteligencia artificial",
        "trackCount": 0
    },
    {
        "id": "5",
        "name": "Chill AI",
        "color": "#3498DB",
        "description": "Música chill y lo-fi generada por IA",
        "trackCount": 0
    },
    {
        "id": "6",
        "name": "Rock AI",
        "color": "#E74C3C",
        "description": "Rock y metal creado por IA",
        "trackCount": 0
    }
]

sample_ai_generators = [
    {
        "id": "1",
        "name": "MusicGen Pro",
        "description": "Genera música AI de alta calidad con prompts de texto",
        "model": "musicgen-large",
        "maxDuration": 300,
        "supportedGenres": ["Todos"],
        "isActive": True
    },
    {
        "id": "2",
        "name": "AIVA Composer",
        "description": "Especializado en música clásica y orquestal",
        "model": "aiva-classical",
        "maxDuration": 600,
        "supportedGenres": ["Classical AI", "Ambient AI"],
        "isActive": True
    },
    {
        "id": "3",
        "name": "Suno AI Beat",
        "description": "Perfecto para crear beats y música electrónica",
        "model": "suno-electronic",
        "maxDuration": 240,
        "supportedGenres": ["Electronic AI", "Rock AI"],
        "isActive": True
    }
]

async def seed_database():
    """Poblar la base de datos con datos iniciales"""
    client = AsyncIOMotorClient(mongo_url)
    db = client[db_name]
    
    try:
        print("🌱 Iniciando seed de la base de datos...")
        
        # Clear existing data
        await db.tracks.delete_many({})
        await db.playlists.delete_many({})
        await db.genres.delete_many({})
        await db.ai_generators.delete_many({})
        await db.recently_played.delete_many({})
        print("🗑️  Datos existentes eliminados")
        
        # Insert sample data
        await db.tracks.insert_many(sample_tracks)
        print(f"🎵 {len(sample_tracks)} pistas insertadas")
        
        await db.playlists.insert_many(sample_playlists)
        print(f"📋 {len(sample_playlists)} playlists insertadas")
        
        await db.genres.insert_many(sample_genres)
        print(f"🎭 {len(sample_genres)} géneros insertados")
        
        await db.ai_generators.insert_many(sample_ai_generators)
        print(f"🤖 {len(sample_ai_generators)} generadores AI insertados")
        
        # Update genre track counts
        for genre in sample_genres:
            count = await db.tracks.count_documents({"genre": genre["name"]})
            await db.genres.update_one(
                {"id": genre["id"]},
                {"$set": {"trackCount": count}}
            )
        
        print("✅ Base de datos poblada exitosamente!")
        
    except Exception as e:
        print(f"❌ Error poblando la base de datos: {e}")
    finally:
        client.close()

if __name__ == "__main__":
    asyncio.run(seed_database())