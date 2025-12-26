// Suspect Card Component
import React from 'react';
import { motion } from 'framer-motion';
import { Suspect, Clue } from '../../types';

interface SuspectCardProps {
  suspect: Suspect;
  isSelected: boolean;
  connectedClues: Clue[];
  onClick: () => void;
  onAccuse: () => void;
  canAccuse: boolean;
}

const SuspectCard: React.FC<SuspectCardProps> = ({
  suspect,
  isSelected,
  connectedClues,
  onClick,
  onAccuse,
  canAccuse,
}) => {
  return (
    <motion.div
      className={`
        p-4 rounded-lg border-2 cursor-pointer transition-all
        ${isSelected
          ? 'bg-blue-900/30 border-blue-500'
          : 'bg-gray-800 border-gray-700 hover:border-gray-500'
        }
      `}
      onClick={onClick}
      whileHover={{ scale: 1.01 }}
      whileTap={{ scale: 0.99 }}
    >
      {/* Header */}
      <div className="flex items-start gap-4">
        <div className="text-4xl">{suspect.avatar}</div>
        <div className="flex-1">
          <h3 className="text-white font-bold text-lg">{suspect.name}</h3>
          <p className="text-gray-400 text-sm">{suspect.role}</p>
        </div>
        <div className="text-right">
          <span className={`
            px-2 py-1 rounded text-xs font-medium
            ${connectedClues.length >= 5
              ? 'bg-red-600 text-white'
              : connectedClues.length >= 3
                ? 'bg-yellow-600 text-white'
                : 'bg-gray-600 text-gray-300'
            }
          `}>
            {connectedClues.length} clue{connectedClues.length !== 1 ? 's' : ''}
          </span>
        </div>
      </div>
      
      {/* Alibi */}
      <div className="mt-3 p-3 bg-gray-900/50 rounded">
        <div className="text-xs text-gray-500 uppercase mb-1">Alibi</div>
        <p className="text-gray-300 text-sm italic">"{suspect.alibi}"</p>
      </div>
      
      {/* Connected Clues */}
      {connectedClues.length > 0 && (
        <div className="mt-3">
          <div className="text-xs text-gray-500 uppercase mb-2">Connected Evidence</div>
          <div className="flex flex-wrap gap-2">
            {connectedClues.map(clue => (
              <span
                key={clue.id}
                className={`
                  px-2 py-1 rounded text-xs
                  ${clue.importance === 'critical'
                    ? 'bg-red-900/50 text-red-300 border border-red-700'
                    : clue.importance === 'high'
                      ? 'bg-yellow-900/50 text-yellow-300 border border-yellow-700'
                      : 'bg-gray-700 text-gray-300 border border-gray-600'
                  }
                `}
              >
                {clue.title}
              </span>
            ))}
          </div>
        </div>
      )}
      
      {/* Accuse Button */}
      {canAccuse && connectedClues.length >= 5 && (
        <motion.button
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          onClick={(e) => {
            e.stopPropagation();
            onAccuse();
          }}
          className="mt-4 w-full py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded transition-colors"
        >
          Accuse {suspect.name}
        </motion.button>
      )}
    </motion.div>
  );
};

export default SuspectCard;
