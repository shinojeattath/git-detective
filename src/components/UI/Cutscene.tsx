// Cutscene Component
import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DialogueLine } from '../../types';

interface CutsceneProps {
  dialogues: DialogueLine[];
  onComplete: () => void;
}

const Cutscene: React.FC<CutsceneProps> = ({ dialogues, onComplete }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  
  const currentDialogue = dialogues[currentIndex];
  const isLastDialogue = currentIndex === dialogues.length - 1;
  
  const handleNext = useCallback(() => {
    if (isLastDialogue) {
      onComplete();
    } else {
      setCurrentIndex(prev => prev + 1);
    }
  }, [isLastDialogue, onComplete]);
  
  const handleSkip = useCallback(() => {
    onComplete();
  }, [onComplete]);
  
  // Keyboard handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleSkip();
      } else if (e.key === 'Enter' || e.key === ' ') {
        handleNext();
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleNext, handleSkip]);
  
  if (!currentDialogue) return null;
  
  const emotionColors: Record<string, string> = {
    neutral: 'border-gray-500',
    angry: 'border-red-500',
    worried: 'border-yellow-500',
    happy: 'border-green-500',
    surprised: 'border-blue-500',
    defensive: 'border-orange-500',
  };
  
  return (
    <motion.div
      className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="max-w-2xl w-full">
        {/* Skip Button */}
        <div className="flex justify-end mb-4">
          <button
            onClick={handleSkip}
            className="text-gray-400 hover:text-white text-sm flex items-center gap-1 transition-colors"
          >
            Skip Cutscene
            <span className="text-xs">(ESC)</span>
          </button>
        </div>
        
        {/* Dialogue Box */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`bg-gray-800 rounded-xl border-2 ${emotionColors[currentDialogue.emotion || 'neutral']} p-6`}
          >
            {/* Speaker */}
            <div className="flex items-center gap-3 mb-4">
              <span className="text-4xl">{currentDialogue.avatar || '👤'}</span>
              <div>
                <h3 className="text-white font-bold text-lg">{currentDialogue.speaker}</h3>
                {currentDialogue.emotion && currentDialogue.emotion !== 'neutral' && (
                  <span className="text-xs text-gray-400 capitalize">{currentDialogue.emotion}</span>
                )}
              </div>
            </div>
            
            {/* Text */}
            <motion.p
              className="text-gray-100 text-lg leading-relaxed"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              {currentDialogue.text}
            </motion.p>
          </motion.div>
        </AnimatePresence>
        
        {/* Progress and Next */}
        <div className="mt-6 flex items-center justify-between">
          <div className="flex gap-1">
            {dialogues.map((_, index) => (
              <div
                key={index}
                className={`w-2 h-2 rounded-full transition-colors ${
                  index <= currentIndex ? 'bg-blue-500' : 'bg-gray-600'
                }`}
              />
            ))}
          </div>
          
          <motion.button
            onClick={handleNext}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors flex items-center gap-2"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            {isLastDialogue ? 'Start Investigation' : 'Continue'}
            <span>→</span>
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
};

export default Cutscene;
