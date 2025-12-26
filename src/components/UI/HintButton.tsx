// Hint Button Component
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Hint, Difficulty } from '../../types';

interface HintButtonProps {
  hints: Hint[];
  hintsUsed: number;
  difficulty: Difficulty;
  onUseHint: () => void;
}

const HintButton: React.FC<HintButtonProps> = ({ hints, hintsUsed, difficulty, onUseHint }) => {
  const [showHintPanel, setShowHintPanel] = useState(false);
  
  const maxHints = difficulty === 'easy' ? 5 : difficulty === 'medium' ? 3 : 1;
  const availableHints = Math.min(hintsUsed + 1, hints.length);
  const canUseHint = hintsUsed < maxHints && hintsUsed < hints.length;
  
  return (
    <div className="relative">
      <motion.button
        onClick={() => setShowHintPanel(!showHintPanel)}
        className={`px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-colors ${
          canUseHint
            ? 'bg-yellow-600 hover:bg-yellow-700 text-white'
            : 'bg-gray-700 text-gray-400 cursor-not-allowed'
        }`}
        whileHover={canUseHint ? { scale: 1.02 } : {}}
        whileTap={canUseHint ? { scale: 0.98 } : {}}
      >
        <span>💡</span>
        Hints ({maxHints - hintsUsed} left)
      </motion.button>
      
      <AnimatePresence>
        {showHintPanel && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            className="absolute top-full right-0 mt-2 w-80 bg-gray-800 border border-gray-700 rounded-lg shadow-xl overflow-hidden z-50"
          >
            <div className="p-3 bg-gray-700 border-b border-gray-600">
              <h4 className="text-white font-medium">Hints</h4>
              <p className="text-xs text-gray-400">
                Using hints reduces your XP reward (-{hints[0]?.xpCost[difficulty] || 0} XP per hint)
              </p>
            </div>
            
            <div className="p-3 space-y-2">
              {hints.slice(0, availableHints).map((hint, index) => (
                <div
                  key={index}
                  className={`p-3 rounded ${
                    index < hintsUsed
                      ? 'bg-yellow-900/30 border border-yellow-700'
                      : 'bg-gray-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-gray-400">Hint {index + 1}</span>
                    {index < hintsUsed ? (
                      <span className="text-xs text-yellow-500">Used</span>
                    ) : (
                      <span className="text-xs text-gray-500">-{hint.xpCost[difficulty]} XP</span>
                    )}
                  </div>
                  {index < hintsUsed ? (
                    <p className="text-gray-200 text-sm">{hint.text}</p>
                  ) : (
                    <p className="text-gray-500 text-sm italic">Click "Use Hint" to reveal</p>
                  )}
                </div>
              ))}
              
              {hintsUsed >= hints.length ? (
                <p className="text-gray-500 text-sm text-center py-2">No more hints available</p>
              ) : hintsUsed >= maxHints ? (
                <p className="text-gray-500 text-sm text-center py-2">
                  Hint limit reached for {difficulty} difficulty
                </p>
              ) : (
                <button
                  onClick={() => {
                    onUseHint();
                    // Keep panel open to show the hint
                  }}
                  className="w-full py-2 bg-yellow-600 hover:bg-yellow-700 text-white font-medium rounded transition-colors"
                >
                  Use Hint (-{hints[hintsUsed]?.xpCost[difficulty] || 0} XP)
                </button>
              )}
            </div>
            
            <button
              onClick={() => setShowHintPanel(false)}
              className="w-full py-2 bg-gray-700 hover:bg-gray-600 text-gray-300 text-sm transition-colors"
            >
              Close
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default HintButton;
