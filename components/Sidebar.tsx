
import React from 'react';
import { GameState } from '../types';
import { BackpackIcon, ScrollIcon } from './icons';

interface SidebarProps {
  gameState: GameState;
  isLoading: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ gameState, isLoading }) => {
  return (
    <aside className="w-full md:w-1/3 lg:w-1/4 bg-gray-900/50 backdrop-blur-sm border-l border-gray-700/50 p-6 flex flex-col gap-8 h-full overflow-y-auto">
      <div>
        <h2 className="font-title text-2xl text-amber-300 flex items-center gap-3 mb-4">
          <BackpackIcon className="w-6 h-6" />
          Inventory
        </h2>
        {isLoading && gameState.inventory.length === 0 ? (
          <div className="animate-pulse">
            <div className="h-4 bg-gray-700 rounded w-3/4 mb-2"></div>
            <div className="h-4 bg-gray-700 rounded w-1/2"></div>
          </div>
        ) : gameState.inventory.length > 0 ? (
          <ul className="list-disc list-inside text-gray-300 space-y-2">
            {gameState.inventory.map((item, index) => (
              <li key={index} className="transition-all duration-300">{item}</li>
            ))}
          </ul>
        ) : (
          <p className="text-gray-500 italic">Your pockets are empty.</p>
        )}
      </div>
      <div className="border-t border-gray-700/50 pt-8">
        <h2 className="font-title text-2xl text-amber-300 flex items-center gap-3 mb-4">
          <ScrollIcon className="w-6 h-6" />
          Current Quest
        </h2>
        {isLoading && !gameState.currentQuest ? (
           <div className="animate-pulse">
            <div className="h-4 bg-gray-700 rounded w-full mb-2"></div>
            <div className="h-4 bg-gray-700 rounded w-5/6"></div>
          </div>
        ) : gameState.currentQuest ? (
          <p className="text-gray-300 leading-relaxed">{gameState.currentQuest}</p>
        ) : (
          <p className="text-gray-500 italic">No active quest.</p>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
