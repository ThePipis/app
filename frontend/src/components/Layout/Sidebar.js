import React from 'react';
import { Home, Search, Library, Plus, Heart, Upload, Bot } from 'lucide-react';
import { Button } from '../ui/button';

const Sidebar = ({ activeSection, onSectionChange }) => {
  const menuItems = [
    { icon: Home, label: 'Inicio', section: 'home' },
    { icon: Search, label: 'Buscar', section: 'search' },
    { icon: Library, label: 'Tu biblioteca', section: 'library' }
  ];

  const libraryItems = [
    { icon: Plus, label: 'Crear playlist', section: 'create-playlist' },
    { icon: Heart, label: 'Canciones que te gustan', section: 'liked' },
    { icon: Upload, label: 'Subir música AI', section: 'upload' },
    { icon: Bot, label: 'Generar música AI', section: 'generate' }
  ];

  return (
    <div className="w-64 bg-black text-white h-full flex flex-col">
      <div className="p-6">
        <div className="flex items-center mb-8">
          <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
            <Bot className="w-5 h-5 text-black" />
          </div>
          <span className="ml-2 text-xl font-bold">AI Spotify</span>
        </div>
        
        <nav className="space-y-2">
          {menuItems.map((item) => (
            <Button
              key={item.section}
              variant="ghost"
              className={`w-full justify-start text-gray-300 hover:text-white ${
                activeSection === item.section ? 'bg-gray-800 text-white' : ''
              }`}
              onClick={() => onSectionChange(item.section)}
            >
              <item.icon className="mr-3 h-5 w-5" />
              {item.label}
            </Button>
          ))}
        </nav>
      </div>

      <div className="px-6 py-4 border-t border-gray-800">
        <h3 className="text-gray-400 text-sm font-semibold mb-4">TU BIBLIOTECA</h3>
        <div className="space-y-2">
          {libraryItems.map((item) => (
            <Button
              key={item.section}
              variant="ghost"
              className={`w-full justify-start text-gray-300 hover:text-white ${
                activeSection === item.section ? 'bg-gray-800 text-white' : ''
              }`}
              onClick={() => onSectionChange(item.section)}
            >
              <item.icon className="mr-3 h-4 w-4" />
              {item.label}
            </Button>
          ))}
        </div>
      </div>

      <div className="mt-auto p-6 border-t border-gray-800">
        <div className="bg-gradient-to-r from-purple-500 to-blue-600 p-4 rounded-lg">
          <h4 className="font-semibold mb-2">Modo Premium AI</h4>
          <p className="text-sm text-gray-200 mb-3">
            Genera música ilimitada con IA avanzada
          </p>
          <Button className="w-full bg-white text-black hover:bg-gray-100">
            Obtener Premium
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;