// Main App Component
import React, { useEffect, useState } from 'react';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { store, RootState } from './state/store';
import { 
  startChapter, 
  setDifficulty, 
  setGamePhase, 
  resetChapter,
  GamePhase 
} from './state/gameSlice';
import { initializeRepository } from './state/gitSlice';
import { loadSuspects, resetEvidence } from './state/evidenceSlice';
import { loadProgress } from './state/progressSlice';
import MainMenu from './components/Menu/MainMenu';
import ChapterSelect from './components/Menu/ChapterSelect';
import GameScreen from './components/GameScreen/GameScreen';
import Cutscene from './components/UI/Cutscene';
import { chapter1 } from './data/chapter1';
import { Difficulty, Chapter } from './types';
import { defaultBadges } from './components/UI/BadgeDisplay';
import './index.css';

// All available chapters
const allChapters: Chapter[] = [chapter1];

type AppScreen = 'menu' | 'chapter-select' | 'cutscene' | 'game' | 'chapter-complete';

const AppContent: React.FC = () => {
  const dispatch = useDispatch();
  const [currentScreen, setCurrentScreen] = useState<AppScreen>('menu');
  const [cutsceneType, setCutsceneType] = useState<'opening' | 'closing'>('opening');
  
  const gameState = useSelector((state: RootState) => state.game);
  const progressState = useSelector((state: RootState) => state.progress);
  
  const { currentChapter, phase } = gameState;
  const { totalXP, level, chaptersCompleted, badges } = progressState;
  
  // Load saved progress on mount
  useEffect(() => {
    // Progress is auto-loaded from localStorage via Redux persist
  }, []);
  
  // Handle game phase changes
  useEffect(() => {
    if (phase === 'chapter_complete') {
      setCutsceneType('closing');
      setCurrentScreen('cutscene');
    }
  }, [phase]);
  
  const handleStartGame = (difficulty: Difficulty) => {
    dispatch(setDifficulty(difficulty));
    startChapterById(chapter1.id, difficulty);
  };
  
  const handleContinue = () => {
    if (currentChapter) {
      setCurrentScreen('game');
    }
  };
  
  const handleSelectChapter = (chapterId: string, difficulty: Difficulty) => {
    dispatch(setDifficulty(difficulty));
    startChapterById(chapterId, difficulty);
  };
  
  const startChapterById = (chapterId: string, difficulty: Difficulty) => {
    const chapter = allChapters.find((c) => c.id === chapterId);
    if (!chapter) return;
    
    // Reset previous state
    dispatch(resetChapter());
    dispatch(resetEvidence());
    
    // Initialize the chapter
    dispatch(startChapter(chapter));
    dispatch(initializeRepository(chapter.repository));
    dispatch(loadSuspects(chapter.suspects));
    
    // Start with opening cutscene
    setCutsceneType('opening');
    setCurrentScreen('cutscene');
  };
  
  const handleCutsceneComplete = () => {
    if (cutsceneType === 'opening') {
      dispatch(setGamePhase('playing'));
      setCurrentScreen('game');
    } else {
      // Closing cutscene done - show completion screen
      setCurrentScreen('chapter-complete');
    }
  };
  
  const handleChapterComplete = () => {
    // Triggered when accusation is correct
    setCutsceneType('closing');
    setCurrentScreen('cutscene');
  };
  
  const handleReturnToMenu = () => {
    setCurrentScreen('menu');
  };
  
  // Merge default badges with unlocked badges
  const mergedBadges = defaultBadges.map((badge) => ({
    ...badge,
    unlockedAt: badges.find((b) => b.id === badge.id)?.unlockedAt,
  }));
  
  const currentChapterData = currentChapter 
    ? allChapters.find((c) => c.id === currentChapter)
    : null;
  
  return (
    <div className="h-screen bg-gray-900 text-white overflow-hidden">
      {currentScreen === 'menu' && (
        <MainMenu
          onStartGame={handleStartGame}
          onContinue={currentChapter ? handleContinue : undefined}
          onSelectChapter={() => setCurrentScreen('chapter-select')}
          hasSavedGame={!!currentChapter}
          badges={mergedBadges}
          totalXP={totalXP}
          level={level}
        />
      )}
      
      {currentScreen === 'chapter-select' && (
        <ChapterSelect
          chapters={allChapters}
          completedChapters={chaptersCompleted}
          currentChapter={currentChapter || undefined}
          onSelectChapter={handleSelectChapter}
          onBack={handleReturnToMenu}
        />
      )}
      
      {currentScreen === 'cutscene' && currentChapterData && (
        <Cutscene
          dialogues={
            cutsceneType === 'opening'
              ? currentChapterData.openingDialogue
              : currentChapterData.closingDialogue
          }
          onComplete={handleCutsceneComplete}
        />
      )}
      
      {currentScreen === 'game' && (
        <GameScreen onChapterComplete={handleChapterComplete} />
      )}
      
      {currentScreen === 'chapter-complete' && currentChapterData && (
        <ChapterCompleteScreen
          chapter={currentChapterData}
          xpEarned={gameState.xpEarned || 0}
          hintsUsed={gameState.hintsUsed}
          onContinue={handleReturnToMenu}
        />
      )}
    </div>
  );
};

// Chapter Complete Screen
interface ChapterCompleteScreenProps {
  chapter: Chapter;
  xpEarned: number;
  hintsUsed: number;
  onContinue: () => void;
}

const ChapterCompleteScreen: React.FC<ChapterCompleteScreenProps> = ({
  chapter,
  xpEarned,
  hintsUsed,
  onContinue,
}) => {
  return (
    <div className="h-full flex items-center justify-center bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900">
      <div className="text-center max-w-lg">
        <div className="text-6xl mb-6">🎉</div>
        <h1 className="text-4xl font-bold text-white mb-4">Case Solved!</h1>
        <p className="text-gray-400 mb-8">
          Congratulations! You've successfully solved Chapter {chapter.chapterNumber}: {chapter.title}
        </p>
        
        <div className="bg-gray-800 rounded-lg p-6 mb-8">
          <h3 className="text-xl font-bold text-white mb-4">Investigation Summary</h3>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-gray-400">XP Earned</span>
              <span className="text-yellow-400 font-bold">+{xpEarned} XP</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Hints Used</span>
              <span className="text-white">{hintsUsed}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Git Concepts Learned</span>
              <span className="text-white">{chapter.gitConcepts.length}</span>
            </div>
          </div>
          
          <div className="mt-4 pt-4 border-t border-gray-700">
            <p className="text-gray-500 text-sm">Concepts mastered:</p>
            <div className="flex flex-wrap gap-2 mt-2">
              {chapter.gitConcepts.map((concept) => (
                <span
                  key={concept}
                  className="bg-green-900/50 text-green-400 px-2 py-1 rounded text-sm"
                >
                  {concept}
                </span>
              ))}
            </div>
          </div>
        </div>
        
        <button
          onClick={onContinue}
          className="px-8 py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white font-bold text-lg rounded-lg shadow-lg shadow-blue-500/30 transition-all"
        >
          Return to Menu
        </button>
      </div>
    </div>
  );
};

// Wrap with Provider
const App: React.FC = () => {
  return (
    <Provider store={store}>
      <AppContent />
    </Provider>
  );
};

export default App;
