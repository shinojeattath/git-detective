// Main Menu Component
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import DifficultySelector from '../UI/DifficultySelector';
import BadgeDisplay, { BadgeDetailModal } from '../UI/BadgeDisplay';
import { Difficulty, Badge } from '../../types';

interface MainMenuProps {
  onStartGame: (difficulty: Difficulty) => void;
  onContinue?: () => void;
  onSelectChapter: () => void;
  hasSavedGame: boolean;
  badges: Badge[];
  totalXP: number;
  level: number;
}

const MainMenu: React.FC<MainMenuProps> = ({
  onStartGame,
  onContinue,
  onSelectChapter,
  hasSavedGame,
  badges,
  totalXP,
  level,
}) => {
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty>('medium');
  const [showDifficultySelect, setShowDifficultySelect] = useState(false);
  const [selectedBadge, setSelectedBadge] = useState<Badge | null>(null);
  
  const unlockedBadges = badges.filter((b) => b.unlockedAt);
  
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900 flex flex-col">
      {/* Header with stats */}
      <header className="p-4 flex justify-end">
        <div className="flex items-center gap-4 text-white">
          <div className="text-right">
            <div className="text-yellow-400 font-bold">{totalXP} XP</div>
            <div className="text-gray-400 text-sm">Level {level}</div>
          </div>
          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-2xl">
            🕵️
          </div>
        </div>
      </header>
      
      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center p-8">
        {/* Logo / Title */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-12"
        >
          <motion.div
            animate={{
              rotate: [0, 5, -5, 0],
            }}
            transition={{ repeat: Infinity, duration: 4 }}
            className="text-8xl mb-4"
          >
            🔍
          </motion.div>
          <h1 className="text-5xl font-bold text-white mb-2">
            Git <span className="text-blue-400">Detective</span>
          </h1>
          <p className="text-gray-400 text-lg">Master Git by Solving Crimes</p>
        </motion.div>
        
        {/* Menu Options */}
        {!showDifficultySelect ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="space-y-4 w-full max-w-md"
          >
            {hasSavedGame && (
              <motion.button
                onClick={onContinue}
                className="w-full py-4 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white font-bold text-lg rounded-lg shadow-lg shadow-blue-500/30 transition-all"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Continue Investigation
              </motion.button>
            )}
            
            <motion.button
              onClick={() => setShowDifficultySelect(true)}
              className="w-full py-4 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-500 hover:to-green-600 text-white font-bold text-lg rounded-lg shadow-lg shadow-green-500/30 transition-all"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              New Investigation
            </motion.button>
            
            <motion.button
              onClick={onSelectChapter}
              className="w-full py-4 bg-gray-700 hover:bg-gray-600 text-white font-bold text-lg rounded-lg transition-all"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              Select Chapter
            </motion.button>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-4xl"
          >
            <DifficultySelector
              selectedDifficulty={selectedDifficulty}
              onSelect={setSelectedDifficulty}
            />
            
            <div className="flex items-center justify-center gap-4 mt-8">
              <button
                onClick={() => setShowDifficultySelect(false)}
                className="px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
              >
                Back
              </button>
              <motion.button
                onClick={() => onStartGame(selectedDifficulty)}
                className="px-8 py-3 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-500 hover:to-green-600 text-white font-bold rounded-lg shadow-lg shadow-green-500/30"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Start Investigation
              </motion.button>
            </div>
          </motion.div>
        )}
        
        {/* Badges Display */}
        {unlockedBadges.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="mt-12"
          >
            <h3 className="text-gray-400 text-sm mb-3 text-center">Your Badges</h3>
            <BadgeDisplay
              badges={unlockedBadges}
              onBadgeClick={setSelectedBadge}
            />
          </motion.div>
        )}
      </main>
      
      {/* Footer */}
      <footer className="p-4 text-center text-gray-500 text-sm">
        <p>Use your Git skills to solve crimes and catch the culprit!</p>
      </footer>
      
      {/* Badge Detail Modal */}
      <BadgeDetailModal badge={selectedBadge} onClose={() => setSelectedBadge(null)} />
    </div>
  );
};

export default MainMenu;
