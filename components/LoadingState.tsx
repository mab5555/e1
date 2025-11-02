
import React from 'react';

const LoadingState: React.FC = () => {
  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-80 backdrop-blur-sm flex flex-col items-center justify-center z-50">
      <div className="w-16 h-16 border-4 border-t-amber-400 border-gray-600 rounded-full animate-spin"></div>
      <p className="font-title text-2xl text-amber-300 mt-6 tracking-wider">The mists of fate are swirling...</p>
      <p className="text-gray-400 mt-2">Gemini is crafting your next chapter.</p>
    </div>
  );
};

export default LoadingState;
