// Progress Tracker Component
import React from 'react';
import { motion } from 'framer-motion';

interface ProgressTrackerProps {
  totalXP: number;
  level: number;
  chaptersCompleted: number;
  totalChapters: number;
  currentChallenge?: {
    name: string;
    progress: number;
  };
}

const ProgressTracker: React.FC<ProgressTrackerProps> = ({
  totalXP,
  level,
  chaptersCompleted,
  totalChapters,
  currentChallenge,
}) => {
  // XP needed for each level (progressive)
  const xpForLevel = (lvl: number) => lvl * 500;
  const currentLevelXP = xpForLevel(level);
  const nextLevelXP = xpForLevel(level + 1);
  const xpProgress = ((totalXP - currentLevelXP) / (nextLevelXP - currentLevelXP)) * 100;
  
  const getLevelTitle = (lvl: number): string => {
    if (lvl <= 2) return 'Junior Detective';
    if (lvl <= 4) return 'Detective';
    if (lvl <= 6) return 'Senior Detective';
    if (lvl <= 8) return 'Lead Detective';
    if (lvl <= 10) return 'Master Detective';
    return 'Legend';
  };
  
  return (
    <div className="bg-gray-800 border border-gray-700 rounded-lg p-4 space-y-4">
      {/* Level and XP */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🎖️</span>
            <div>
              <div className="text-white font-bold">Level {level}</div>
              <div className="text-gray-400 text-sm">{getLevelTitle(level)}</div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-yellow-400 font-bold">{totalXP} XP</div>
            <div className="text-gray-500 text-xs">
              {nextLevelXP - totalXP} XP to next level
            </div>
          </div>
        </div>
        
        {/* XP Progress Bar */}
        <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(xpProgress, 100)}%` }}
            transition={{ duration: 0.5 }}
            className="h-full bg-gradient-to-r from-yellow-600 to-yellow-400"
          />
        </div>
      </div>
      
      {/* Chapter Progress */}
      <div className="flex items-center justify-between py-2 border-t border-gray-700">
        <span className="text-gray-400 text-sm">Chapters</span>
        <div className="flex items-center gap-2">
          <div className="flex gap-1">
            {Array.from({ length: totalChapters }, (_, i) => (
              <div
                key={i}
                className={`w-3 h-3 rounded-full ${
                  i < chaptersCompleted
                    ? 'bg-green-500'
                    : i === chaptersCompleted
                    ? 'bg-blue-500 animate-pulse'
                    : 'bg-gray-600'
                }`}
              />
            ))}
          </div>
          <span className="text-white text-sm">
            {chaptersCompleted}/{totalChapters}
          </span>
        </div>
      </div>
      
      {/* Current Challenge */}
      {currentChallenge && (
        <div className="py-2 border-t border-gray-700">
          <div className="flex items-center justify-between mb-2">
            <span className="text-gray-400 text-sm">Current Objective</span>
            <span className="text-white text-sm">{currentChallenge.progress}%</span>
          </div>
          <div className="text-white text-sm mb-2">{currentChallenge.name}</div>
          <div className="h-1.5 bg-gray-700 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${currentChallenge.progress}%` }}
              className="h-full bg-blue-500"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ProgressTracker;
