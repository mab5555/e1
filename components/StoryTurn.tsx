
import React, { useState } from 'react';
import { StoryTurn } from '../types';

interface StoryTurnProps {
  turn: StoryTurn;
}

const StoryTurnComponent: React.FC<StoryTurnProps> = ({ turn }) => {
  const [isImageLoaded, setIsImageLoaded] = useState(false);

  return (
    <div className="py-8 border-b border-gray-700/50 last:border-b-0">
      <div className="aspect-video w-full rounded-lg bg-gray-800 mb-6 overflow-hidden relative">
        {!isImageLoaded && (
          <div className="absolute inset-0 bg-gray-800 animate-pulse"></div>
        )}
        <img
          src={turn.image}
          alt={turn.imagePrompt}
          className={`w-full h-full object-cover transition-opacity duration-500 ${isImageLoaded ? 'opacity-100' : 'opacity-0'}`}
          onLoad={() => setIsImageLoaded(true)}
        />
      </div>
      <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">{turn.story}</p>
    </div>
  );
};

export default StoryTurnComponent;
