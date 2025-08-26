import React, { useState } from 'react';
import { Search, ChevronLeft, ChevronRight, User, Bell } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';

const Header = ({ searchQuery, onSearchChange }) => {
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  return (
    <header className="bg-black bg-opacity-50 backdrop-blur-sm text-white p-4 flex items-center justify-between sticky top-0 z-10">
      <div className="flex items-center space-x-4">
        <div className="flex space-x-2">
          <Button variant="outline" size="sm" className="bg-black border-gray-600">
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="sm" className="bg-black border-gray-600">
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            type="text"
            placeholder="¿Qué quieres escuchar?"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            onFocus={() => setIsSearchFocused(true)}
            onBlur={() => setIsSearchFocused(false)}
            className={`pl-10 pr-4 py-2 bg-gray-800 border-0 text-white placeholder-gray-400 rounded-full transition-all duration-200 ${
              isSearchFocused ? 'w-96 bg-gray-700' : 'w-80'
            }`}
          />
        </div>
      </div>

      <div className="flex items-center space-x-4">
        <Button variant="ghost" size="sm" className="text-white hover:bg-gray-800">
          Premium
        </Button>
        <Button variant="ghost" size="sm" className="text-white hover:bg-gray-800">
          Soporte
        </Button>
        <Button variant="ghost" size="sm" className="text-white hover:bg-gray-800">
          Descargar
        </Button>
        
        <div className="h-6 w-px bg-gray-600"></div>
        
        <Button variant="ghost" size="sm" className="text-white hover:bg-gray-800">
          <Bell className="h-4 w-4" />
        </Button>
        
        <Button variant="ghost" size="sm" className="text-white hover:bg-gray-800 rounded-full">
          <User className="h-4 w-4" />
        </Button>
      </div>
    </header>
  );
};

export default Header;