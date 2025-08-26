import React, { useState, useEffect } from "react";
import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Sidebar from "./components/Layout/Sidebar";
import Header from "./components/Layout/Header";
import MusicPlayer from "./components/Music/MusicPlayer";
import HomeSection from "./components/Sections/HomeSection";
import GenerateSection from "./components/Sections/GenerateSection";
import UploadSection from "./components/Sections/UploadSection";
import { Toaster } from "./components/ui/sonner";
import { toast } from "./components/ui/sonner";
import { tracksAPI } from "./services/api";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function App() {
  const [activeSection, setActiveSection] = useState('home');
  const [currentTrack, setCurrentTrack] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [tracks, setTracks] = useState([]);
  const [loadingTracks, setLoadingTracks] = useState(true);

  // Load tracks on mount
  useEffect(() => {
    const loadTracks = async () => {
      try {
        setLoadingTracks(true);
        const allTracks = await tracksAPI.getAll();
        setTracks(allTracks);
      } catch (error) {
        console.error('Error loading tracks:', error);
        toast.error('Error al cargar las pistas');
      } finally {
        setLoadingTracks(false);
      }
    };
    
    loadTracks();
  }, []);

  const handleSectionChange = (section) => {
    setActiveSection(section);
  };

  const handleTrackPlay = async (track) => {
    if (currentTrack?.id === track.id) {
      setIsPlaying(!isPlaying);
    } else {
      setCurrentTrack(track);
      setIsPlaying(true);
      
      // Record play in backend
      try {
        await tracksAPI.recordPlay(track.id, 'default-user');
      } catch (error) {
        console.error('Error recording play:', error);
      }
    }
  };

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleNext = () => {
    if (currentTrack && tracks.length > 0) {
      const currentIndex = tracks.findIndex(track => track.id === currentTrack.id);
      const nextIndex = (currentIndex + 1) % tracks.length;
      handleTrackPlay(tracks[nextIndex]);
    }
  };

  const handlePrevious = () => {
    if (currentTrack && tracks.length > 0) {
      const currentIndex = tracks.findIndex(track => track.id === currentTrack.id);
      const prevIndex = currentIndex === 0 ? tracks.length - 1 : currentIndex - 1;
      handleTrackPlay(tracks[prevIndex]);
    }
  };

  const handleToggleLike = async (trackId) => {
    try {
      const updatedTrack = await tracksAPI.toggleLike(trackId, 'default-user');
      
      // Update tracks state
      setTracks(prevTracks =>
        prevTracks.map(track =>
          track.id === trackId ? updatedTrack : track
        )
      );
      
      // Update current track if it's the same
      if (currentTrack?.id === trackId) {
        setCurrentTrack(updatedTrack);
      }
      
    } catch (error) {
      console.error('Error toggling like:', error);
      toast.error('Error al actualizar el like');
    }
  };

  const renderActiveSection = () => {
    switch (activeSection) {
      case 'home':
        return (
          <HomeSection
            onTrackPlay={handleTrackPlay}
            onToggleLike={handleToggleLike}
            currentTrack={currentTrack}
            isPlaying={isPlaying}
          />
        );
      case 'generate':
        return <GenerateSection />;
      case 'upload':
        return <UploadSection />;
      case 'search':
        return (
          <div className="text-white p-8">
            <h1 className="text-2xl font-bold mb-4">Buscar</h1>
            <p className="text-gray-400">Busca tu música AI favorita...</p>
          </div>
        );
      case 'library':
        return (
          <div className="text-white p-8">
            <h1 className="text-2xl font-bold mb-4">Tu Biblioteca</h1>
            <p className="text-gray-400">Aquí verás tus playlists y música guardada...</p>
          </div>
        );
      case 'liked':
        return (
          <div className="text-white p-8">
            <h1 className="text-2xl font-bold mb-4">Canciones que te gustan</h1>
            <p className="text-gray-400">Tus canciones favoritas...</p>
          </div>
        );
      default:
        return (
          <HomeSection
            onTrackPlay={handleTrackPlay}
            onToggleLike={handleToggleLike}
            currentTrack={currentTrack}
            isPlaying={isPlaying}
          />
        );
    }
  };

  return (
    <div className="App">
      <BrowserRouter>
        <div className="flex h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900">
          <Sidebar 
            activeSection={activeSection} 
            onSectionChange={handleSectionChange}
          />
          
          <div className="flex-1 flex flex-col overflow-hidden">
            <Header 
              searchQuery={searchQuery} 
              onSearchChange={setSearchQuery}
            />
            
            <main className="flex-1 overflow-y-auto bg-gradient-to-b from-gray-800 via-gray-900 to-black">
              <div className="p-6">
                {renderActiveSection()}
              </div>
            </main>
          </div>
        </div>
        
        <MusicPlayer
          currentTrack={currentTrack}
          isPlaying={isPlaying}
          onPlayPause={handlePlayPause}
          onNext={handleNext}
          onPrevious={handlePrevious}
        />
        
        <Toaster />
      </BrowserRouter>
    </div>
  );
}

export default App;