import React, { useState, useRef } from 'react';
import { Upload, Music, FileAudio, Check, X } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { toast } from '../ui/sonner';
import { tracksAPI } from '../../services/api';

const UploadSection = () => {
  const [dragActive, setDragActive] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [currentUpload, setCurrentUpload] = useState(null);
  const fileInputRef = useRef(null);

  const [trackInfo, setTrackInfo] = useState({
    title: '',
    artist: '',
    album: '',
    genre: '',
    description: '',
    aiModel: '',
    prompt: ''
  });

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    const files = [...e.dataTransfer.files];
    handleFiles(files);
  };

  const handleFiles = (files) => {
    const audioFiles = files.filter(file => file.type.startsWith('audio/'));
    
    if (audioFiles.length === 0) {
      toast.error('Por favor, selecciona archivos de audio válidos');
      return;
    }

    audioFiles.forEach(file => {
      if (file.size > 50 * 1024 * 1024) { // 50MB limit
        toast.error(`El archivo ${file.name} es demasiado grande (máx. 50MB)`);
        return;
      }

      const newFile = {
        id: Date.now() + Math.random(),
        file: file,
        name: file.name,
        size: file.size,
        progress: 0,
        status: 'pending' // pending, uploading, completed, error
      };

      setCurrentUpload(newFile);
      simulateUpload(newFile);
    });
  };

  const simulateUpload = (fileObj) => {
    setCurrentUpload(prev => ({ ...prev, status: 'uploading' }));
    
    const interval = setInterval(() => {
      setCurrentUpload(prev => {
        if (!prev || prev.id !== fileObj.id) return prev;
        
        const newProgress = prev.progress + Math.random() * 15;
        
        if (newProgress >= 100) {
          clearInterval(interval);
          const completedFile = { 
            ...prev, 
            progress: 100, 
            status: 'completed',
            url: URL.createObjectURL(fileObj.file)
          };
          
          setUploadedFiles(prev => [...prev, completedFile]);
          setCurrentUpload(null);
          
          toast.success(`${fileObj.name} se subió correctamente`);
          
          return completedFile;
        }
        
        return { ...prev, progress: newProgress };
      });
    }, 200);
  };

  const handleFileInputChange = (e) => {
    const files = [...e.target.files];
    handleFiles(files);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (uploadedFiles.length === 0) {
      toast.error('Por favor, sube al menos un archivo de audio');
      return;
    }

    if (!trackInfo.title.trim()) {
      toast.error('Por favor, ingresa un título para la pista');
      return;
    }

    try {
      // Create track in backend
      const trackData = {
        title: trackInfo.title.trim(),
        artist: trackInfo.artist.trim() || 'Artista Desconocido',
        album: trackInfo.album.trim() || 'Álbum Desconocido',
        genre: trackInfo.genre.trim() || 'AI Generated',
        generatedBy: trackInfo.aiModel.trim() || 'Usuario',
        prompt: trackInfo.prompt.trim(),
        isGenerated: !!trackInfo.prompt.trim(),
        duration: '0:00' // Will be updated when audio is processed
      };

      await tracksAPI.create(trackData, 'default-user');

      toast.success('¡Tu música AI ha sido publicada exitosamente!');

      // Reset form
      setTrackInfo({
        title: '',
        artist: '',
        album: '',
        genre: '',
        description: '',
        aiModel: '',
        prompt: ''
      });
      setUploadedFiles([]);

    } catch (error) {
      console.error('Error creating track:', error);
      toast.error('Error al publicar la música');
    }
  };

  const removeUploadedFile = (fileId) => {
    setUploadedFiles(prev => prev.filter(f => f.id !== fileId));
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="space-y-8 pb-24">
      <div className="mb-8">
        <h1 className="text-white text-3xl font-bold mb-4">Subir Música AI</h1>
        <p className="text-gray-400">Comparte tus creaciones de música generada por IA con la comunidad</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Upload Area */}
        <Card className="bg-gray-900 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white flex items-center">
              <Upload className="mr-2 h-5 w-5 text-green-500" />
              Subir Archivos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div
              className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                dragActive 
                  ? 'border-green-500 bg-green-500 bg-opacity-10' 
                  : 'border-gray-600 hover:border-gray-500'
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="audio/*"
                onChange={handleFileInputChange}
                className="hidden"
              />
              
              <FileAudio className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              
              <p className="text-white mb-2">Arrastra archivos de audio aquí</p>
              <p className="text-gray-400 text-sm mb-4">o haz clic para seleccionar</p>
              
              <Button
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                className="border-gray-600 text-gray-300 hover:bg-gray-800"
              >
                Seleccionar archivos
              </Button>
              
              <p className="text-gray-500 text-xs mt-4">
                Formatos soportados: MP3, WAV, FLAC, M4A (máx. 50MB)
              </p>
            </div>

            {/* Current Upload Progress */}
            {currentUpload && (
              <div className="mt-6 p-4 bg-gray-800 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-white text-sm">{currentUpload.name}</span>
                  <span className="text-gray-400 text-xs">{Math.round(currentUpload.progress)}%</span>
                </div>
                <div className="bg-gray-700 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-green-500 h-full transition-all duration-300"
                    style={{ width: `${currentUpload.progress}%` }}
                  ></div>
                </div>
              </div>
            )}

            {/* Uploaded Files */}
            {uploadedFiles.length > 0 && (
              <div className="mt-6 space-y-3">
                <h3 className="text-white font-medium">Archivos subidos</h3>
                {uploadedFiles.map(file => (
                  <div key={file.id} className="flex items-center justify-between bg-gray-800 p-3 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Check className="h-5 w-5 text-green-500" />
                      <div>
                        <p className="text-white text-sm">{file.name}</p>
                        <p className="text-gray-400 text-xs">{formatFileSize(file.size)}</p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeUploadedFile(file.id)}
                      className="text-gray-400 hover:text-red-400"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Track Information Form */}
        <Card className="bg-gray-900 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white flex items-center">
              <Music className="mr-2 h-5 w-5 text-green-500" />
              Información de la Pista
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-white text-sm font-medium">Título *</label>
                  <Input
                    placeholder="Nombre de la pista"
                    value={trackInfo.title}
                    onChange={(e) => setTrackInfo(prev => ({ ...prev, title: e.target.value }))}
                    className="bg-gray-800 border-gray-600 text-white placeholder-gray-400"
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="text-white text-sm font-medium">Artista</label>
                  <Input
                    placeholder="Tu nombre de artista"
                    value={trackInfo.artist}
                    onChange={(e) => setTrackInfo(prev => ({ ...prev, artist: e.target.value }))}
                    className="bg-gray-800 border-gray-600 text-white placeholder-gray-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-white text-sm font-medium">Álbum</label>
                  <Input
                    placeholder="Nombre del álbum"
                    value={trackInfo.album}
                    onChange={(e) => setTrackInfo(prev => ({ ...prev, album: e.target.value }))}
                    className="bg-gray-800 border-gray-600 text-white placeholder-gray-400"
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="text-white text-sm font-medium">Género</label>
                  <Input
                    placeholder="Ej: Ambient AI, Classical AI"
                    value={trackInfo.genre}
                    onChange={(e) => setTrackInfo(prev => ({ ...prev, genre: e.target.value }))}
                    className="bg-gray-800 border-gray-600 text-white placeholder-gray-400"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-white text-sm font-medium">Modelo de IA utilizado</label>
                <Input
                  placeholder="Ej: Suno AI, MusicLM, AIVA"
                  value={trackInfo.aiModel}
                  onChange={(e) => setTrackInfo(prev => ({ ...prev, aiModel: e.target.value }))}
                  className="bg-gray-800 border-gray-600 text-white placeholder-gray-400"
                />
              </div>

              <div className="space-y-2">
                <label className="text-white text-sm font-medium">Prompt utilizado</label>
                <Textarea
                  placeholder="Describe el prompt que usaste para generar esta música..."
                  value={trackInfo.prompt}
                  onChange={(e) => setTrackInfo(prev => ({ ...prev, prompt: e.target.value }))}
                  className="bg-gray-800 border-gray-600 text-white placeholder-gray-400"
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <label className="text-white text-sm font-medium">Descripción</label>
                <Textarea
                  placeholder="Describe tu creación musical..."
                  value={trackInfo.description}
                  onChange={(e) => setTrackInfo(prev => ({ ...prev, description: e.target.value }))}
                  className="bg-gray-800 border-gray-600 text-white placeholder-gray-400"
                  rows={3}
                />
              </div>

              <Button
                type="submit"
                className="w-full bg-green-500 hover:bg-green-600 text-black font-semibold"
                disabled={uploadedFiles.length === 0 || !trackInfo.title.trim()}
              >
                Publicar Música AI
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default UploadSection;