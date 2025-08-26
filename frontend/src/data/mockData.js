// Mock data for AI Music Spotify Clone

export const mockAITracks = [
  {
    id: '1',
    title: 'Ethereal Frequencies',
    artist: 'AI Composer Alpha',
    album: 'Digital Dreams',
    duration: '3:42',
    coverUrl: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&h=300&fit=crop&crop=faces',
    audioUrl: 'https://www.soundjay.com/misc/sounds/magic-chime-02.mp3',
    genre: 'Ambient AI',
    generatedBy: 'GPT-Music-V2',
    createdAt: '2024-01-15',
    likes: 1250,
    isLiked: false
  },
  {
    id: '2',
    title: 'Neural Symphony No.1',
    artist: 'DeepMind Beats',
    album: 'Artificial Emotions',
    duration: '4:28',
    coverUrl: 'https://images.unsplash.com/photo-1571974599782-87624638275c?w=300&h=300&fit=crop&crop=faces',
    audioUrl: 'https://www.soundjay.com/misc/sounds/magic-chime-02.mp3',
    genre: 'Classical AI',
    generatedBy: 'Claude-Music-Pro',
    createdAt: '2024-01-14',
    likes: 2890,
    isLiked: true
  },
  {
    id: '3',
    title: 'Binary Sunrise',
    artist: 'Algorithm Orchestra',
    album: 'Code & Melodies',
    duration: '3:15',
    coverUrl: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&h=300&fit=crop&crop=faces',
    audioUrl: 'https://www.soundjay.com/misc/sounds/magic-chime-02.mp3',
    genre: 'Electronic AI',
    generatedBy: 'Suno-AI-V3',
    createdAt: '2024-01-13',
    likes: 3240,
    isLiked: false
  },
  {
    id: '4',
    title: 'Quantum Jazz Fusion',
    artist: 'AI Improviser',
    album: 'Machine Learning Blues',
    duration: '5:22',
    coverUrl: 'https://images.unsplash.com/photo-1571974599782-87624638275c?w=300&h=300&fit=crop&crop=faces',
    audioUrl: 'https://www.soundjay.com/misc/sounds/magic-chime-02.mp3',
    genre: 'Jazz AI',
    generatedBy: 'MusicLM-Advanced',
    createdAt: '2024-01-12',
    likes: 1876,
    isLiked: true
  },
  {
    id: '5',
    title: 'Synthetic Serenity',
    artist: 'Neural Network Sound',
    album: 'Peaceful Algorithms',
    duration: '4:03',
    coverUrl: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&h=300&fit=crop&crop=faces',
    audioUrl: 'https://www.soundjay.com/misc/sounds/magic-chime-02.mp3',
    genre: 'Chill AI',
    generatedBy: 'AIVA-Composer',
    createdAt: '2024-01-11',
    likes: 987,
    isLiked: false
  }
];

export const mockPlaylists = [
  {
    id: '1',
    name: 'Mi Música AI Favorita',
    description: 'Las mejores canciones generadas por IA',
    coverUrl: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&h=300&fit=crop&crop=faces',
    tracks: ['1', '2', '4'],
    isOwned: true,
    createdAt: '2024-01-10'
  },
  {
    id: '2',
    name: 'Ambient AI Collection',
    description: 'Música relajante creada por inteligencia artificial',
    coverUrl: 'https://images.unsplash.com/photo-1571974599782-87624638275c?w=300&h=300&fit=crop&crop=faces',
    tracks: ['1', '5'],
    isOwned: false,
    createdAt: '2024-01-08'
  },
  {
    id: '3',
    name: 'Mis Creaciones',
    description: 'Música que he subido al sistema',
    coverUrl: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=300&h=300&fit=crop&crop=faces',
    tracks: [],
    isOwned: true,
    createdAt: '2024-01-05'
  }
];

export const mockGenres = [
  { id: '1', name: 'Ambient AI', color: '#1DB954' },
  { id: '2', name: 'Classical AI', color: '#E22134' },
  { id: '3', name: 'Electronic AI', color: '#FF6B35' },
  { id: '4', name: 'Jazz AI', color: '#9B59B6' },
  { id: '5', name: 'Chill AI', color: '#3498DB' },
  { id: '6', name: 'Rock AI', color: '#E74C3C' }
];

export const mockRecentlyPlayed = [
  { ...mockAITracks[0], playedAt: '2024-01-15T10:30:00Z' },
  { ...mockAITracks[1], playedAt: '2024-01-15T09:15:00Z' },
  { ...mockAITracks[3], playedAt: '2024-01-15T08:45:00Z' }
];

export const mockAIGenerators = [
  {
    id: '1',
    name: 'MusicGen Pro',
    description: 'Genera música AI de alta calidad con prompts de texto',
    model: 'musicgen-large',
    maxDuration: 300,
    genres: ['Todos']
  },
  {
    id: '2',
    name: 'AIVA Composer',
    description: 'Especializado en música clásica y orquestal',
    model: 'aiva-classical',
    maxDuration: 600,
    genres: ['Classical AI', 'Ambient AI']
  },
  {
    id: '3',
    name: 'Suno AI Beat',
    description: 'Perfecto para crear beats y música electrónica',
    model: 'suno-electronic',
    maxDuration: 240,
    genres: ['Electronic AI', 'Rock AI']
  }
];