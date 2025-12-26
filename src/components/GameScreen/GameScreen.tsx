// Game Screen Component - Main game layout with all panels
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../state/store';
import { completeChallenge, useHint, setGamePhase } from '../../state/gameSlice';
import { addClue, connectClueToSuspect, makeAccusation } from '../../state/evidenceSlice';
import { addXP, completeChapterProgress, unlockBadge } from '../../state/progressSlice';
import Terminal from '../Terminal/Terminal';
import GitVisualizer from '../GitVisualizer/GitVisualizer';
import EvidenceBoard from '../EvidenceBoard/EvidenceBoard';
import HintButton from '../UI/HintButton';
import TutorialOverlay, { defaultTutorialSteps } from '../UI/TutorialOverlay';
import { checkForClues } from '../../data/chapter1';

interface GameScreenProps {
  onChapterComplete: () => void;
}

const GameScreen: React.FC<GameScreenProps> = ({ onChapterComplete }) => {
  const dispatch = useDispatch();
  const [showTutorial, setShowTutorial] = useState(false);
  const [activePanelIndex, setActivePanelIndex] = useState<number | null>(null);
  
  const gameState = useSelector((state: RootState) => state.game);
  const gitState = useSelector((state: RootState) => state.git);
  const evidenceState = useSelector((state: RootState) => state.evidence);
  const progressState = useSelector((state: RootState) => state.progress);
  
  const { currentChapter, currentChallenge, hintsUsed, phase, difficulty, chapterData } = gameState;
  const { repository, currentBranch } = gitState;
  const { clues, suspects } = evidenceState;
  const { totalXP, level, chaptersCompleted } = progressState;
  
  // Show tutorial for first-time players
  useEffect(() => {
    if (chaptersCompleted.length === 0 && phase === 'playing') {
      setShowTutorial(true);
    }
  }, [chaptersCompleted, phase]);
  
  // Handle clue discovery from terminal
  const handleClueDiscovery = (clueIds: string[]) => {
    if (!chapterData) return;
    
    clueIds.forEach((clueId) => {
      const clue = chapterData.clues.find((c) => c.id === clueId);
      if (clue && !clues.find((c) => c.id === clueId)) {
        dispatch(addClue(clue));
      }
    });
    
    // Check if current challenge is complete
    if (chapterData && currentChallenge) {
      const challenge = chapterData.challenges.find((c) => c.id === currentChallenge);
      if (challenge?.validator(repository!, clues)) {
        handleChallengeComplete();
      }
    }
  };
  
  const handleChallengeComplete = () => {
    if (!currentChallenge || !chapterData) return;
    
    const challenge = chapterData.challenges.find((c) => c.id === currentChallenge);
    if (!challenge) return;
    
    // Calculate XP based on difficulty and hints used
    const baseXP = challenge.xpReward[difficulty];
    const hintPenalty =
      challenge.hints.slice(0, hintsUsed).reduce((sum, hint) => sum + hint.xpCost[difficulty], 0);
    const earnedXP = Math.max(0, baseXP - hintPenalty);
    
    dispatch(completeChallenge({ challengeId: currentChallenge, xpEarned: earnedXP }));
    dispatch(addXP(earnedXP));
    
    // Check if chapter is complete
    const challengeIndex = chapterData.challenges.findIndex((c) => c.id === currentChallenge);
    if (challengeIndex === chapterData.challenges.length - 1) {
      dispatch(setGamePhase('accusation'));
    }
  };
  
  const handleAccusation = (suspectId: string) => {
    if (!chapterData) return;
    
    const suspect = suspects.find((s) => s.id === suspectId);
    const isCorrect = suspect?.isGuilty || false;
    
    dispatch(makeAccusation({ suspectId, isCorrect }));
    
    if (isCorrect) {
      dispatch(setGamePhase('chapter_complete'));
      dispatch(completeChapterProgress(chapterData.id));
      
      // Award badges
      if (hintsUsed === 0) {
        dispatch(unlockBadge('no-hints'));
      }
      
      onChapterComplete();
    }
  };
  
  const handleUseHint = () => {
    dispatch(useHint());
  };
  
  const handleConnectClue = (clueId: string, suspectId: string) => {
    dispatch(connectClueToSuspect({ clueId, suspectId }));
  };
  
  if (!chapterData || !repository) {
    return (
      <div className="h-full flex items-center justify-center bg-gray-900 text-white">
        <div className="text-center">
          <div className="text-4xl mb-4">🔍</div>
          <p>Loading investigation...</p>
        </div>
      </div>
    );
  }
  
  const currentChallengeData = chapterData.challenges.find((c) => c.id === currentChallenge);
  
  return (
    <div className="h-full flex flex-col bg-gray-900">
      {/* Tutorial Overlay */}
      <TutorialOverlay
        steps={defaultTutorialSteps}
        isActive={showTutorial}
        onComplete={() => setShowTutorial(false)}
        onSkip={() => setShowTutorial(false)}
      />
      
      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h1 className="text-white font-bold text-lg">
            Chapter {chapterData.chapterNumber}: {chapterData.title}
          </h1>
          {currentChallengeData && (
            <div className="flex items-center gap-2">
              <span className="text-gray-500">|</span>
              <span className="text-gray-400 text-sm">
                Objective: {currentChallengeData.title}
              </span>
            </div>
          )}
        </div>
        
        <div className="flex items-center gap-4" data-tutorial="hints">
          <HintButton
            hints={currentChallengeData?.hints || []}
            hintsUsed={hintsUsed}
            difficulty={difficulty}
            onUseHint={handleUseHint}
          />
          
          <div className="text-yellow-400 font-bold flex items-center gap-1">
            <span>⭐</span>
            {totalXP} XP
          </div>
        </div>
      </header>
      
      {/* Current Objective Banner */}
      {currentChallengeData && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-blue-900/50 border-b border-blue-700 px-4 py-2"
        >
          <div className="flex items-center gap-2">
            <span className="text-blue-400">🎯</span>
            <p className="text-blue-200">{currentChallengeData.description}</p>
          </div>
          {currentChallengeData.prerequisiteHint && (
            <p className="text-blue-300/60 text-sm mt-1 ml-6">
              💡 {currentChallengeData.prerequisiteHint}
            </p>
          )}
        </motion.div>
      )}
      
      {/* Main Game Area */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* Left Panel - Terminal */}
        <div
          className={`border-r border-gray-700 flex flex-col min-h-0 transition-all duration-300 ${
            activePanelIndex === 0 ? 'w-2/3' : 'w-1/2'
          }`}
          data-tutorial="terminal"
        >
          <div className="bg-gray-800 px-4 py-2 flex items-center justify-between border-b border-gray-700 shrink-0">
            <div className="flex items-center gap-2">
              <span className="text-green-400">💻</span>
              <span className="text-white font-medium">Investigation Terminal</span>
            </div>
            <button
              onClick={() => setActivePanelIndex(activePanelIndex === 0 ? null : 0)}
              className="text-gray-500 hover:text-gray-300 text-sm px-2 py-1 rounded hover:bg-gray-700 transition-colors"
            >
              {activePanelIndex === 0 ? '◀ Shrink' : 'Expand ▶'}
            </button>
          </div>
          
          <div className="flex-1 min-h-0 overflow-hidden">
            <Terminal
              onClueDiscovered={handleClueDiscovery}
              clueChecker={checkForClues}
            />
          </div>
        </div>
        
        {/* Right Panel - Git Visualizer + Evidence Board */}
        <div className={`flex flex-col min-h-0 transition-all duration-300 ${
          activePanelIndex === 0 ? 'w-1/3' : 'w-1/2'
        }`}>
          {/* Git Visualizer */}
          <div
            className={`border-b border-gray-700 flex flex-col min-h-0 transition-all duration-300 ${
              activePanelIndex === 1 ? 'flex-[2]' : activePanelIndex === 2 ? 'h-12 flex-none' : 'flex-1'
            }`}
            data-tutorial="git-visualizer"
          >
            <div className="bg-gray-800 px-4 py-2 flex items-center justify-between border-b border-gray-700 shrink-0">
              <div className="flex items-center gap-2">
                <span className="text-purple-400">📊</span>
                <span className="text-white font-medium">Commit History</span>
              </div>
              <button
                onClick={() => setActivePanelIndex(activePanelIndex === 1 ? null : 1)}
                className="text-gray-500 hover:text-gray-300 text-sm px-2 py-1 rounded hover:bg-gray-700 transition-colors"
              >
                {activePanelIndex === 1 ? '▲ Shrink' : activePanelIndex === 2 ? '▼ Restore' : '▼ Expand'}
              </button>
            </div>
            
            {activePanelIndex !== 2 && (
              <div className="flex-1 min-h-0 overflow-hidden">
                <GitVisualizer />
              </div>
            )}
          </div>
          
          {/* Evidence Board */}
          <div
            className={`flex flex-col min-h-0 transition-all duration-300 ${
              activePanelIndex === 2 ? 'flex-[2]' : activePanelIndex === 1 ? 'h-12 flex-none' : 'flex-1'
            }`}
            data-tutorial="evidence-board"
          >
            <div className="bg-gray-800 px-4 py-2 flex items-center justify-between border-b border-gray-700 shrink-0">
              <div className="flex items-center gap-2">
                <span className="text-red-400">📋</span>
                <span className="text-white font-medium">Evidence Board</span>
                <span className="bg-gray-700 px-2 py-0.5 rounded text-xs text-gray-300">
                  {clues.length} clue{clues.length !== 1 ? 's' : ''}
                </span>
              </div>
              <button
                onClick={() => setActivePanelIndex(activePanelIndex === 2 ? null : 2)}
                className="text-gray-500 hover:text-gray-300 text-sm px-2 py-1 rounded hover:bg-gray-700 transition-colors"
              >
                {activePanelIndex === 2 ? '▼ Shrink' : activePanelIndex === 1 ? '▲ Restore' : '▲ Expand'}
              </button>
            </div>
            
            {activePanelIndex !== 1 && (
              <div className="flex-1 min-h-0 overflow-hidden">
                <EvidenceBoard
                  onAccuse={handleAccusation}
                  onConnectClue={handleConnectClue}
                />
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Status Bar */}
      <footer className="bg-gray-800 border-t border-gray-700 px-4 py-2 flex items-center justify-between text-sm">
        <div className="flex items-center gap-4 text-gray-400">
          <span>
            Branch: <span className="text-green-400">{currentBranch}</span>
          </span>
          <span>
            HEAD: <span className="text-yellow-400">{repository.HEAD.slice(0, 7)}</span>
          </span>
        </div>
        
        <div className="flex items-center gap-4 text-gray-400">
          <span>
            Level {level} | {totalXP} XP
          </span>
          <span>
            Difficulty: <span className="capitalize">{difficulty}</span>
          </span>
        </div>
      </footer>
    </div>
  );
};

export default GameScreen;
