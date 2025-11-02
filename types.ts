
export interface GameState {
  inventory: string[];
  currentQuest: string;
}

export interface StoryTurn {
  id: number;
  story: string;
  image: string;
  imagePrompt: string;
}

export interface ApiResponse {
  story: string;
  choices: string[];
  gameState: GameState;
}
