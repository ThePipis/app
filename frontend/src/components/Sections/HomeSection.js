import React from 'react';
import TrackCard from '../Music/TrackCard';
import { mockAITracks, mockGenres, mockRecentlyPlayed } from '../../data/mockData';
import { Button } from '../ui/button';
import { Card, CardContent } from '../ui/card';

const HomeSection = ({ onTrackPlay, onToggleLike, currentTrack, isPlaying }) => {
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
          {mockRecentlyPlayed.slice(0, 6).map((track, index) => (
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
          ))}
        </div>
      </div>

      {/* Made For You */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-white text-xl font-bold">Hecho para ti</h2>
          <Button variant="ghost" className="text-gray-400 hover:text-white text-sm">
            MOSTRAR TODO
          </Button>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {mockAITracks.slice(0, 5).map((track) => (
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

      {/* Popular AI Genres */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-white text-xl font-bold">Géneros populares de IA</h2>
          <Button variant="ghost" className="text-gray-400 hover:text-white text-sm">
            MOSTRAR TODO
          </Button>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {mockGenres.map((genre) => (
            <Card
              key={genre.id}
              className="relative h-32 cursor-pointer group border-0 overflow-hidden"
              style={{ backgroundColor: genre.color }}
            >
              <CardContent className="p-4 h-full flex items-end">
                <h3 className="text-white text-lg font-bold">{genre.name}</h3>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Recently Generated */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-white text-xl font-bold">Generadas recientemente</h2>
          <Button variant="ghost" className="text-gray-400 hover:text-white text-sm">
            MOSTRAR TODO
          </Button>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {mockAITracks.slice(2).map((track) => (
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
    </div>
  );
};

export default HomeSection;