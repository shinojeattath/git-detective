// Badge Display Component
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Badge } from '../../types';

interface BadgeDisplayProps {
  badges: Badge[];
  newBadgeId?: string;
  onBadgeClick?: (badge: Badge) => void;
}

const BadgeDisplay: React.FC<BadgeDisplayProps> = ({ badges, newBadgeId, onBadgeClick }) => {
  return (
    <div className="flex flex-wrap gap-2">
      <AnimatePresence>
        {badges.map((badge) => {
          const isNew = badge.id === newBadgeId;
          
          return (
            <motion.button
              key={badge.id}
              initial={isNew ? { scale: 0, rotate: -180 } : { opacity: 1 }}
              animate={{ scale: 1, rotate: 0, opacity: 1 }}
              exit={{ scale: 0 }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              className={`w-12 h-12 rounded-full flex items-center justify-center text-2xl border-2 transition-all ${
                badge.unlockedAt
                  ? 'bg-gradient-to-br from-yellow-500 to-amber-600 border-yellow-400 shadow-lg shadow-yellow-500/30 cursor-pointer'
                  : 'bg-gray-800 border-gray-600 opacity-50 cursor-default grayscale'
              }`}
              onClick={() => badge.unlockedAt && onBadgeClick?.(badge)}
              title={badge.unlockedAt ? badge.name : '???'}
            >
              {badge.unlockedAt ? badge.icon : '🔒'}
              
              {/* New badge indicator */}
              {isNew && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ repeat: Infinity, duration: 1 }}
                  className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center"
                >
                  <span className="text-white text-xs">!</span>
                </motion.div>
              )}
            </motion.button>
          );
        })}
      </AnimatePresence>
    </div>
  );
};

// Badge Detail Modal
interface BadgeDetailModalProps {
  badge: Badge | null;
  onClose: () => void;
}

export const BadgeDetailModal: React.FC<BadgeDetailModalProps> = ({ badge, onClose }) => {
  if (!badge) return null;
  
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/80 flex items-center justify-center z-50"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.8, opacity: 0 }}
          className="bg-gray-800 border border-gray-700 rounded-lg p-6 max-w-sm text-center"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Badge Icon */}
          <motion.div
            animate={{
              scale: [1, 1.1, 1],
              rotate: [0, 5, -5, 0],
            }}
            transition={{ repeat: Infinity, duration: 3 }}
            className="w-24 h-24 mx-auto mb-4 rounded-full bg-gradient-to-br from-yellow-500 to-amber-600 flex items-center justify-center text-5xl shadow-lg shadow-yellow-500/30"
          >
            {badge.icon}
          </motion.div>
          
          {/* Badge Info */}
          <h3 className="text-2xl font-bold text-white mb-2">{badge.name}</h3>
          <p className="text-gray-400 mb-4">{badge.description}</p>
          
          {badge.unlockedAt && (
            <div className="text-sm text-gray-500">
              Unlocked: {new Date(badge.unlockedAt).toLocaleDateString()}
            </div>
          )}
          
          <button
            onClick={onClose}
            className="mt-4 px-6 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded transition-colors"
          >
            Close
          </button>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default BadgeDisplay;

// Default badges for the game
export const defaultBadges: Badge[] = [
  {
    id: 'first-case',
    name: 'First Case',
    description: 'Complete your first investigation',
    icon: '🔍',
  },
  {
    id: 'git-log-master',
    name: 'Log Master',
    description: 'Use git log 50 times',
    icon: '📜',
  },
  {
    id: 'blame-artist',
    name: 'Blame Artist',
    description: 'Successfully identify a culprit using git blame',
    icon: '👉',
  },
  {
    id: 'no-hints',
    name: 'Natural Detective',
    description: 'Complete a chapter without using any hints',
    icon: '🧠',
  },
  {
    id: 'speed-runner',
    name: 'Speed Runner',
    description: 'Complete a chapter in under 5 minutes',
    icon: '⚡',
  },
  {
    id: 'perfect-score',
    name: 'Perfect Score',
    description: 'Complete a chapter with maximum XP',
    icon: '💯',
  },
  {
    id: 'evidence-collector',
    name: 'Evidence Collector',
    description: 'Discover all clues in a chapter',
    icon: '🗃️',
  },
  {
    id: 'master-detective',
    name: 'Master Detective',
    description: 'Complete all chapters on Hard difficulty',
    icon: '🏆',
  },
];
