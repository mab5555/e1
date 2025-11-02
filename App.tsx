
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GameState, StoryTurn, ApiResponse } from './types';
import { createAdventureChat, getNextStoryPart, generateStoryImage } from './services/geminiService';
import Sidebar from './components/Sidebar';
import StoryTurnComponent from './components/StoryTurn';
import LoadingState from './components/LoadingState';
import { Chat } from '@google/genai';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>({ inventory: [], currentQuest: '' });
  const [storyHistory, setStoryHistory] = useState<StoryTurn[]>([]);
  const [currentChoices, setCurrentChoices] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const chatSessionRef = useRef<Chat | null>(null);
  const storyEndRef = useRef<HTMLDivElement | null>(null);

  const scrollToBottom = () => {
    storyEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [storyHistory]);

  const startGame = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      chatSessionRef.current = createAdventureChat();
      const initialResponse = await getNextStoryPart(chatSessionRef.current, "Start the adventure.");
      
      const imageUrl = await generateStoryImage(initialResponse.story);

      const firstTurn: StoryTurn = {
        id: Date.now(),
        story: initialResponse.story,
        image: imageUrl,
        imagePrompt: initialResponse.story.substring(0, 200),
      };
      
      setStoryHistory([firstTurn]);
      setCurrentChoices(initialResponse.choices);
      setGameState(initialResponse.gameState);

    } catch (e) {
      setError(e instanceof Error ? e.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    startGame();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChoice = async (choice: string) => {
    if (!chatSessionRef.current) {
        setError("Chat session not initialized.");
        return;
    }

    setIsLoading(true);
    setError(null);
    setCurrentChoices([]); // Disable choices while loading

    try {
        const response: ApiResponse = await getNextStoryPart(chatSessionRef.current, `My choice is: "${choice}"`);
        const imageUrl = await generateStoryImage(response.story);

        const newTurn: StoryTurn = {
            id: Date.now(),
            story: response.story,
            image: imageUrl,
            imagePrompt: response.story.substring(0, 200),
        };

        setStoryHistory(prev => [...prev, newTurn]);
        setCurrentChoices(response.choices);
        setGameState(response.gameState);

    } catch (e) {
        setError(e instanceof Error ? e.message : 'An unknown error occurred.');
        // Restore previous choices on error to allow retry
        setCurrentChoices(currentChoices);
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col md:flex-row h-screen bg-gray-900 text-gray-200">
      {isLoading && storyHistory.length === 0 && <LoadingState />}
      
      <main className="flex-1 flex flex-col h-full overflow-hidden">
        <header className="p-4 bg-gray-900/80 backdrop-blur-sm border-b border-gray-700/50 z-10">
          <h1 className="font-title text-3xl text-center text-amber-300 tracking-widest">Gemini Adventure Engine</h1>
        </header>

        <div className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 pb-32">
          {storyHistory.map(turn => <StoryTurnComponent key={turn.id} turn={turn} />)}
          <div ref={storyEndRef} />
        </div>
        
        <footer className="absolute bottom-0 left-0 right-0 md:w-2/3 lg:w-3/4 p-4 bg-gradient-to-t from-gray-900 to-transparent">
          {error && (
            <div className="bg-red-800/50 border border-red-500 text-red-200 p-3 rounded-lg mb-4 text-center">
              <p><strong>An error occurred:</strong> {error}</p>
              <button onClick={startGame} className="mt-2 px-4 py-1 bg-red-600 hover:bg-red-500 rounded-md text-white font-bold">
                Restart Adventure
              </button>
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-4xl mx-auto">
            {!isLoading && currentChoices.map((choice, index) => (
              <button
                key={index}
                onClick={() => handleChoice(choice)}
                disabled={isLoading}
                className="w-full text-left p-4 bg-gray-800/70 border border-gray-600 rounded-lg hover:bg-amber-800/50 hover:border-amber-500 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-amber-400 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {choice}
              </button>
            ))}
          </div>
        </footer>
      </main>

      <Sidebar gameState={gameState} isLoading={isLoading && storyHistory.length === 0} />

      {isLoading && storyHistory.length > 0 && (
         <div className="absolute inset-0 bg-gray-900/70 backdrop-blur-sm flex items-center justify-center z-20">
            <div className="flex flex-col items-center">
                <div className="w-12 h-12 border-4 border-t-amber-400 border-gray-600 rounded-full animate-spin"></div>
                <p className="font-title text-xl text-amber-300 mt-4">Crafting your destiny...</p>
            </div>
        </div>
      )}
    </div>
  );
};

export default App;
