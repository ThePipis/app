# Contratos API - Spotify AI Music Clone

## 📋 Datos Mock a Reemplazar con Backend Real

### En `/app/frontend/src/data/mockData.js`:
- **mockAITracks**: Pistas de música AI (título, artista, álbum, duración, URL de audio, etc.)
- **mockPlaylists**: Listas de reproducción de usuarios
- **mockGenres**: Géneros de música AI disponibles
- **mockRecentlyPlayed**: Historial de reproducción reciente
- **mockAIGenerators**: Modelos de IA disponibles para generación

## 🔌 Contratos API Necesarios

### 1. **Pistas de Música (Tracks)**
```
GET /api/tracks - Obtener todas las pistas
GET /api/tracks/:id - Obtener pista específica
POST /api/tracks - Crear nueva pista (subida)
PUT /api/tracks/:id - Actualizar pista
DELETE /api/tracks/:id - Eliminar pista
POST /api/tracks/:id/like - Toggle like/unlike
GET /api/tracks/recent - Obtener pistas reproducidas recientemente
GET /api/tracks/featured - Obtener pistas destacadas
```

### 2. **Generación de Música AI**
```
POST /api/generate - Generar nueva música AI
GET /api/generators - Obtener modelos AI disponibles
GET /api/generate/history - Obtener historial de generaciones
```

### 3. **Playlists**
```
GET /api/playlists - Obtener playlists del usuario
POST /api/playlists - Crear nueva playlist
PUT /api/playlists/:id - Actualizar playlist
DELETE /api/playlists/:id - Eliminar playlist
POST /api/playlists/:id/tracks - Añadir pista a playlist
DELETE /api/playlists/:id/tracks/:trackId - Quitar pista de playlist
```

### 4. **Géneros**
```
GET /api/genres - Obtener géneros disponibles
GET /api/genres/:id/tracks - Obtener pistas por género
```

### 5. **Subida de Archivos**
```
POST /api/upload - Subir archivo de audio
POST /api/upload/complete - Completar subida con metadata
```

### 6. **Búsqueda**
```
GET /api/search?q={query} - Buscar pistas, artistas, álbumes
```

## 🗄️ Modelos de Base de Datos (MongoDB)

### Track Model:
```javascript
{
  _id: ObjectId,
  title: String,
  artist: String,
  album: String,
  duration: String,
  coverUrl: String,
  audioUrl: String,
  genre: String,
  generatedBy: String, // Modelo AI usado
  prompt: String, // Prompt usado para generar
  createdAt: Date,
  likes: Number,
  likedBy: [ObjectId], // Array de user IDs
  isGenerated: Boolean, // true si fue generada por AI
  uploadedBy: ObjectId, // User ID
  fileSize: Number,
  playCount: Number
}
```

### Playlist Model:
```javascript
{
  _id: ObjectId,
  name: String,
  description: String,
  coverUrl: String,
  tracks: [ObjectId], // Array de track IDs
  owner: ObjectId, // User ID
  isPublic: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### Genre Model:
```javascript
{
  _id: ObjectId,
  name: String,
  color: String,
  description: String,
  trackCount: Number
}
```

### User Model:
```javascript
{
  _id: ObjectId,
  username: String,
  email: String,
  avatar: String,
  likedTracks: [ObjectId],
  playlists: [ObjectId],
  recentlyPlayed: [{
    track: ObjectId,
    playedAt: Date
  }],
  createdAt: Date
}
```

### AIGenerator Model:
```javascript
{
  _id: ObjectId,
  name: String,
  description: String,
  model: String,
  maxDuration: Number,
  supportedGenres: [String],
  isActive: Boolean
}
```

## 🔄 Plan de Integración Frontend & Backend

### Fase 1: Reemplazar Mock Data
1. Crear servicios API en frontend (`/src/services/`)
2. Reemplazar imports de mockData con llamadas a API
3. Actualizar componentes para manejar estados de carga/error

### Fase 2: Funcionalidad Básica
1. CRUD de pistas musicales
2. Sistema de likes
3. Historial de reproducción
4. Búsqueda básica

### Fase 3: Funcionalidad Avanzada
1. Subida de archivos de audio
2. Generación de música AI (simulada)
3. Gestión de playlists
4. Sistema de usuarios básico

### Archivos Frontend a Modificar:
- `src/App.js` - Reemplazar mockAITracks con API calls
- `src/components/Sections/HomeSection.js` - Integrar APIs
- `src/components/Sections/GenerateSection.js` - Conectar con backend
- `src/components/Sections/UploadSection.js` - Implementar subida real
- Crear `src/services/api.js` - Servicios de API centralizados

### Archivos Backend a Crear:
- `models/Track.js` - Modelo de pistas
- `models/Playlist.js` - Modelo de playlists  
- `models/User.js` - Modelo de usuarios
- `models/Genre.js` - Modelo de géneros
- `routes/tracks.py` - Rutas de pistas
- `routes/playlists.py` - Rutas de playlists
- `routes/upload.py` - Rutas de subida
- `routes/generate.py` - Rutas de generación AI

## 🎯 Objetivos de la Integración

1. **Datos Persistentes**: Toda la música y playlists se almacenan en MongoDB
2. **Subida Real**: Los usuarios pueden subir archivos de audio reales
3. **Generación AI**: Simulación realista de generación de música AI
4. **Búsqueda Funcional**: Búsqueda en tiempo real por título, artista, género
5. **Gestión de Estados**: Loading, error handling, optimistic updates
6. **Performance**: Lazy loading, paginación, caching básico