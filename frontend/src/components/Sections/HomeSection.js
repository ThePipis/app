import React, { useState, useEffect } from 'react';
import TrackCard from '../Music/TrackCard';
import { Button } from '../ui/button';
import { Card, CardContent } from '../ui/card';
import { LoadingSection, LoadingCard } from '../UI/Loading';
import { ErrorSection } from '../UI/ErrorDisplay';
import { useFeaturedTracks, useRecentTracks, useGenres } from '../../hooks/useAPI';
import { tracksAPI } from '../../services/api';

const HomeSection = ({ onTrackPlay, onToggleLike, currentTrack, isPlaying }) => {
  const [quickAccessTracks, setQuickAccessTracks] = useState([]);
  const [loadingQuickAccess, setLoadingQuickAccess] = useState(true);
  
  const { 
    data: featuredTracks, 
    loading: loadingFeatured, 
    error: errorFeatured, 
    refetch: refetchFeatured 
  } = useFeaturedTracks(5);
  
  const { 
    data: recentTracks, 
    loading: loadingRecent, 
    error: errorRecent, 
    refetch: refetchRecent 
  } = useRecentTracks('default-user', 6);
  
  const { 
    data: genres, 
    loading: loadingGenres, 
    error: errorGenres, 
    refetch: refetchGenres 
  } = useGenres();

  // Load quick access tracks (recent + featured mix)
  useEffect(() => {
    const loadQuickAccess = async () => {
      try {
        setLoadingQuickAccess(true);
        const recent = await tracksAPI.getRecent('default-user', 3);
        const featured = await tracksAPI.getFeatured(3);
        
        // Combine and deduplicate
        const combined = [...recent, ...featured];
        const unique = combined.filter((track, index, self) => 
          index === self.findIndex(t => t.id === track.id)
        ).slice(0, 6);
        
        setQuickAccessTracks(unique);
      } catch (error) {
        console.error('Error loading quick access tracks:', error);
      } finally {
        setLoadingQuickAccess(false);
      }
    };
    
    loadQuickAccess();
  }, []);

  const greetingTime = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Buenos días';
    if (hour < 18) return 'Buenas tardes';
    return 'Buenas noches';
  };

  return (
    <div className="space-y-8 pb-24">
      {/* Greeting Section */}
      <div className="mb-8">
        <h1 className="text-white text-3xl font-bold mb-6">{greetingTime()}</h1>
        
        {/* Quick Access Grid */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {loadingQuickAccess ? (
            Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="bg-gray-700 rounded-lg p-0 animate-pulse">
                <div className="flex items-center">
                  <div className="w-20 h-20 bg-gray-600 rounded-l-md"></div>
                  <div className="flex-1 px-4 py-2 space-y-2">
                    <div className="h-4 bg-gray-600 rounded w-3/4"></div>
                    <div className="h-3 bg-gray-600 rounded w-1/2"></div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            quickAccessTracks.map((track) => (
              <Card 
                key={track.id}
                className="bg-gray-700 hover:bg-gray-600 transition-colors cursor-pointer border-0 group"
                onClick={() => onTrackPlay(track)}
              >
                <CardContent className="flex items-center p-0">
                  <img
                    src={track.coverUrl}
                    alt={track.title}
                    className="w-20 h-20 rounded-l-md"
                  />
                  <div className="flex-1 px-4 py-2">
                    <h3 className="text-white font-semibold text-sm truncate">
                      {track.title}
                    </h3>
                    <p className="text-gray-300 text-xs truncate">
                      {track.artist}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>

      {/* Made For You */}
      {loadingFeatured ? (
        <LoadingSection title="Hecho para ti" cardCount={5} />
      ) : errorFeatured ? (
        <ErrorSection 
          title="Hecho para ti" 
          error={errorFeatured} 
          onRetry={refetchFeatured} 
        />
      ) : (
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-white text-xl font-bold">Hecho para ti</h2>
            <Button variant="ghost" className="text-gray-400 hover:text-white text-sm">
              MOSTRAR TODO
            </Button>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {featuredTracks?.map((track) => (
              <TrackCard
                key={track.id}
                track={track}
                onPlay={onTrackPlay}
                onToggleLike={onToggleLike}
                isPlaying={currentTrack?.id === track.id && isPlaying}
              />
            ))}
          </div>
        </section>
      )}

      {/* Popular AI Genres */}
      {loadingGenres ? (
        <LoadingSection title="Géneros populares de IA" cardCount={6} />
      ) : errorGenres ? (
        <ErrorSection 
          title="Géneros populares de IA" 
          error={errorGenres} 
          onRetry={refetchGenres} 
        />
      ) : (
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-white text-xl font-bold">Géneros populares de IA</h2>
            <Button variant="ghost" className="text-gray-400 hover:text-white text-sm">
              MOSTRAR TODO
            </Button>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {genres?.map((genre) => (
              <Card
                key={genre.id}
                className="relative h-32 cursor-pointer group border-0 overflow-hidden"
                style={{ backgroundColor: genre.color }}
              >
                <CardContent className="p-4 h-full flex items-end">
                  <div>
                    <h3 className="text-white text-lg font-bold">{genre.name}</h3>
                    <p className="text-white text-xs opacity-80">
                      {genre.trackCount} canciones
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Recently Generated */}
      {loadingRecent ? (
        <LoadingSection title="Escuchadas recientemente" cardCount={5} />
      ) : errorRecent ? (
        <ErrorSection 
          title="Escuchadas recientemente" 
          error={errorRecent} 
          onRetry={refetchRecent} 
        />
      ) : recentTracks && recentTracks.length > 0 ? (
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-white text-xl font-bold">Escuchadas recientemente</h2>
            <Button variant="ghost" className="text-gray-400 hover:text-white text-sm">
              MOSTRAR TODO
            </Button>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {recentTracks.map((track) => (
              <TrackCard
                key={track.id}
                track={track}
                onPlay={onTrackPlay}
                onToggleLike={onToggleLike}
                isPlaying={currentTrack?.id === track.id && isPlaying}
              />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
};

export default HomeSection;