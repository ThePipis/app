import React from 'react';
import { Play, Heart, MoreHorizontal } from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent } from '../ui/card';

const TrackCard = ({ track, onPlay, onToggleLike, isPlaying = false }) => {
  return (
    <Card className="bg-gray-900 hover:bg-gray-800 transition-all duration-300 group cursor-pointer border-0">
      <CardContent className="p-4">
        <div className="relative mb-4">
          <img
            src={track.coverUrl}
            alt={track.title}
            className="w-full aspect-square object-cover rounded-md"
          />
          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all duration-300 rounded-md flex items-center justify-center">
            <Button
              onClick={(e) => {
                e.stopPropagation();
                onPlay(track);
              }}
              size="icon"
              className={`bg-green-500 hover:bg-green-400 text-black rounded-full w-12 h-12 opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all duration-300 ${
                isPlaying ? 'opacity-100 translate-y-0' : ''
              }`}
            >
              <Play className="h-5 w-5 ml-1" fill="currentColor" />
            </Button>
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="text-white font-semibold text-sm truncate">
            {track.title}
          </h3>
          <p className="text-gray-400 text-xs truncate">
            {track.artist}
          </p>
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span>Por {track.generatedBy}</span>
            <div className="flex items-center space-x-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleLike(track.id);
                }}
                className="p-1 h-auto hover:bg-gray-700"
              >
                <Heart
                  className={`h-4 w-4 ${
                    track.likedBy && track.likedBy.includes('default-user')
                      ? 'fill-green-500 text-green-500'
                      : 'text-gray-400 hover:text-white'
                  }`}
                />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="p-1 h-auto hover:bg-gray-700"
              >
                <MoreHorizontal className="h-4 w-4 text-gray-400 hover:text-white" />
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default TrackCard;