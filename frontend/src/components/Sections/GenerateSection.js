import React, { useState } from 'react';
import { Bot, Wand2, Music, Download, Play } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { toast } from '../ui/sonner';
import { useAIGenerators } from '../../hooks/useAPI';
import { generateAPI, tracksAPI } from '../../services/api';
import { LoadingSpinner } from '../UI/Loading';
import { ErrorMessage } from '../UI/ErrorDisplay';

const GenerateSection = () => {
  const [selectedGenerator, setSelectedGenerator] = useState('1');
  const [prompt, setPrompt] = useState('');
  const [genre, setGenre] = useState('');
  const [duration, setDuration] = useState('180');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedTrack, setGeneratedTrack] = useState(null);
  const [generationId, setGenerationId] = useState(null);

  const { 
    data: generators, 
    loading: loadingGenerators, 
    error: errorGenerators 
  } = useAIGenerators();

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast.error('Por favor, describe la música que quieres generar');
      return;
    }

    if (!generators || generators.length === 0) {
      toast.error('No hay generadores disponibles');
      return;
    }

    setIsGenerating(true);
    setGeneratedTrack(null);
    
    try {
      const generationRequest = {
        prompt: prompt.trim(),
        generatorId: selectedGenerator,
        genre: genre || undefined,
        duration: parseInt(duration)
      };

      const generation = await generateAPI.createRequest(generationRequest, 'default-user');
      setGenerationId(generation.id);

      toast.success('Generación iniciada! Esto puede tomar unos momentos...');

      // Poll for completion
      const pollInterval = setInterval(async () => {
        try {
          const status = await generateAPI.getStatus(generation.id);
          
          if (status.status === 'completed' && status.trackId) {
            // Get the generated track
            const track = await tracksAPI.getById(status.trackId);
            setGeneratedTrack(track);
            setIsGenerating(false);
            clearInterval(pollInterval);
            
            toast.success('¡Música generada exitosamente!');
          } else if (status.status === 'failed') {
            setIsGenerating(false);
            clearInterval(pollInterval);
            toast.error('Error al generar la música. Inténtalo de nuevo.');
          }
        } catch (error) {
          console.error('Error polling generation status:', error);
        }
      }, 2000);

      // Stop polling after 30 seconds max
      setTimeout(() => {
        clearInterval(pollInterval);
        if (isGenerating) {
          setIsGenerating(false);
          toast.error('La generación está tomando más tiempo del esperado');
        }
      }, 30000);

    } catch (error) {
      setIsGenerating(false);
      console.error('Error generating music:', error);
      toast.error('Error al iniciar la generación de música');
    }
  };

  const currentGenerator = generators?.find(g => g.id === selectedGenerator) || generators?.[0];

  if (loadingGenerators) {
    return (
      <div className="space-y-8 pb-24">
        <div className="mb-8">
          <h1 className="text-white text-3xl font-bold mb-4">Generar Música con IA</h1>
          <p className="text-gray-400">Crea música única usando inteligencia artificial avanzada</p>
        </div>
        <div className="flex justify-center py-12">
          <LoadingSpinner size="xl" className="text-green-500" />
        </div>
      </div>
    );
  }

  if (errorGenerators) {
    return (
      <div className="space-y-8 pb-24">
        <div className="mb-8">
          <h1 className="text-white text-3xl font-bold mb-4">Generar Música con IA</h1>
          <p className="text-gray-400">Crea música única usando inteligencia artificial avanzada</p>
        </div>
        <ErrorMessage error={errorGenerators} />
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-24">
      <div className="mb-8">
        <h1 className="text-white text-3xl font-bold mb-4">Generar Música con IA</h1>
        <p className="text-gray-400">Crea música única usando inteligencia artificial avanzada</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Generation Form */}
        <Card className="bg-gray-900 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white flex items-center">
              <Bot className="mr-2 h-5 w-5 text-green-500" />
              Configuración de Generación
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* AI Model Selection */}
            <div className="space-y-2">
              <label className="text-white text-sm font-medium">Modelo de IA</label>
              <Select value={selectedGenerator} onValueChange={setSelectedGenerator}>
                <SelectTrigger className="bg-gray-800 border-gray-600 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-gray-800 border-gray-600">
                  {mockAIGenerators.map((generator) => (
                    <SelectItem key={generator.id} value={generator.id} className="text-white">
                      {generator.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {currentGenerator && (
                <p className="text-gray-400 text-xs">{currentGenerator.description}</p>
              )}
            </div>

            {/* Prompt */}
            <div className="space-y-2">
              <label className="text-white text-sm font-medium">Descripción de la música</label>
              <Textarea
                placeholder="Ej: Una melodía relajante de piano con sonidos de la naturaleza, estilo ambient..."
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                className="bg-gray-800 border-gray-600 text-white placeholder-gray-400 min-h-20"
              />
            </div>

            {/* Genre */}
            <div className="space-y-2">
              <label className="text-white text-sm font-medium">Género (opcional)</label>
              <Input
                placeholder="Ej: Ambient, Classical, Electronic..."
                value={genre}
                onChange={(e) => setGenre(e.target.value)}
                className="bg-gray-800 border-gray-600 text-white placeholder-gray-400"
              />
            </div>

            {/* Duration */}
            <div className="space-y-2">
              <label className="text-white text-sm font-medium">
                Duración: {Math.floor(duration / 60)}:{(duration % 60).toString().padStart(2, '0')}
              </label>
              <input
                type="range"
                min="30"
                max={currentGenerator?.maxDuration || 300}
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
              />
              <div className="flex justify-between text-xs text-gray-400">
                <span>0:30</span>
                <span>{Math.floor((currentGenerator?.maxDuration || 300) / 60)}:{((currentGenerator?.maxDuration || 300) % 60).toString().padStart(2, '0')}</span>
              </div>
            </div>

            <Button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="w-full bg-green-500 hover:bg-green-600 text-black font-semibold"
            >
              {isGenerating ? (
                <>
                  <Wand2 className="mr-2 h-4 w-4 animate-spin" />
                  Generando música...
                </>
              ) : (
                <>
                  <Music className="mr-2 h-4 w-4" />
                  Generar Música
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Generated Result */}
        <Card className="bg-gray-900 border-gray-700">
          <CardHeader>
            <CardTitle className="text-white">Resultado</CardTitle>
          </CardHeader>
          <CardContent>
            {isGenerating ? (
              <div className="text-center py-8">
                <div className="animate-pulse mb-4">
                  <div className="w-48 h-48 bg-gray-700 rounded-lg mx-auto mb-4"></div>
                  <div className="h-4 bg-gray-700 rounded w-3/4 mx-auto mb-2"></div>
                  <div className="h-4 bg-gray-700 rounded w-1/2 mx-auto"></div>
                </div>
                <p className="text-gray-400">Generando tu música AI personalizada...</p>
                <div className="mt-4">
                  <div className="bg-gray-800 rounded-full h-2 overflow-hidden">
                    <div className="bg-green-500 h-full animate-pulse"></div>
                  </div>
                </div>
              </div>
            ) : generatedTrack ? (
              <div className="space-y-4">
                <div className="flex items-center space-x-4">
                  <img
                    src={generatedTrack.coverUrl}
                    alt={generatedTrack.title}
                    className="w-20 h-20 rounded-lg"
                  />
                  <div className="flex-1">
                    <h3 className="text-white font-semibold">{generatedTrack.title}</h3>
                    <p className="text-gray-400 text-sm">{generatedTrack.artist}</p>
                    <p className="text-gray-500 text-xs">Duración: {generatedTrack.duration}</p>
                  </div>
                </div>
                
                <div className="flex space-x-2">
                  <Button size="sm" className="bg-green-500 hover:bg-green-600 text-black">
                    <Play className="mr-2 h-4 w-4" />
                    Reproducir
                  </Button>
                  <Button variant="outline" size="sm" className="border-gray-600 text-gray-300">
                    <Download className="mr-2 h-4 w-4" />
                    Descargar
                  </Button>
                </div>
                
                {generatedTrack.prompt && (
                  <div className="bg-gray-800 p-3 rounded-lg">
                    <p className="text-gray-400 text-xs mb-1">Prompt usado:</p>
                    <p className="text-gray-300 text-sm">{generatedTrack.prompt}</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-400">
                <Music className="mx-auto h-16 w-16 mb-4 opacity-50" />
                <p>Aquí aparecerá tu música generada</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* AI Models Info */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {generators?.map((generator) => (
          <Card
            key={generator.id}
            className={`bg-gray-900 border cursor-pointer transition-all ${
              selectedGenerator === generator.id 
                ? 'border-green-500 bg-gray-800' 
                : 'border-gray-700 hover:border-gray-600'
            }`}
            onClick={() => setSelectedGenerator(generator.id)}
          >
            <CardHeader>
              <CardTitle className="text-white text-lg">{generator.name}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-400 text-sm mb-3">{generator.description}</p>
              <div className="space-y-2 text-xs text-gray-500">
                <p>Duración máxima: {Math.floor(generator.maxDuration / 60)}m {generator.maxDuration % 60}s</p>
                <p>Géneros: {generator.supportedGenres.join(', ')}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default GenerateSection;