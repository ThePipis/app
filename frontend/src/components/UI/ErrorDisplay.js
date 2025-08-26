import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from '../ui/button';
import { Alert, AlertDescription } from '../ui/alert';

export const ErrorMessage = ({ error, onRetry, className = '' }) => {
  return (
    <Alert className={`border-red-500 bg-red-500 bg-opacity-10 ${className}`}>
      <AlertCircle className="h-4 w-4 text-red-500" />
      <AlertDescription className="text-red-300">
        {error || 'Ha ocurrido un error inesperado'}
        {onRetry && (
          <Button 
            variant="outline" 
            size="sm" 
            onClick={onRetry}
            className="ml-2 border-red-500 text-red-300 hover:bg-red-500 hover:text-white"
          >
            <RefreshCw className="h-3 w-3 mr-1" />
            Reintentar
          </Button>
        )}
      </AlertDescription>
    </Alert>
  );
};

export const ErrorSection = ({ title, error, onRetry }) => {
  return (
    <section className="mb-8">
      <h2 className="text-white text-xl font-bold mb-6">{title}</h2>
      <ErrorMessage error={error} onRetry={onRetry} />
    </section>
  );
};

export const ErrorCard = ({ error, onRetry }) => {
  return (
    <div className="bg-gray-900 rounded-lg p-6 text-center border border-red-500 border-opacity-20">
      <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
      <p className="text-red-300 mb-4">{error || 'Error al cargar los datos'}</p>
      {onRetry && (
        <Button 
          variant="outline" 
          onClick={onRetry}
          className="border-red-500 text-red-300 hover:bg-red-500 hover:text-white"
        >
          <RefreshCw className="h-4 w-4 mr-2" />
          Reintentar
        </Button>
      )}
    </div>
  );
};