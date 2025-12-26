// Difficulty Selector Component
import React from 'react';
import { motion } from 'framer-motion';
import { Difficulty } from '../../types';

interface DifficultySelectorProps {
  selectedDifficulty: Difficulty;
  onSelect: (difficulty: Difficulty) => void;
  showDescription?: boolean;
}

interface DifficultyOption {
  value: Difficulty;
  label: string;
  emoji: string;
  description: string;
  features: string[];
  color: string;
  borderColor: string;
  hoverColor: string;
}

const difficultyOptions: DifficultyOption[] = [
  {
    value: 'easy',
    label: 'Rookie Detective',
    emoji: '🔎',
    description: 'For those new to Git investigation',
    features: [
      '5 hints per challenge',
      'Detailed command suggestions',
      'Lenient validation',
      '100 XP base reward',
    ],
    color: 'bg-green-900/50',
    borderColor: 'border-green-500',
    hoverColor: 'hover:border-green-400',
  },
  {
    value: 'medium',
    label: 'Senior Detective',
    emoji: '🕵️',
    description: 'For Git users ready for a challenge',
    features: [
      '3 hints per challenge',
      'Basic command suggestions',
      'Standard validation',
      '200 XP base reward',
    ],
    color: 'bg-yellow-900/50',
    borderColor: 'border-yellow-500',
    hoverColor: 'hover:border-yellow-400',
  },
  {
    value: 'hard',
    label: 'Master Detective',
    emoji: '🎯',
    description: 'For Git experts seeking mastery',
    features: [
      '1 hint per challenge',
      'No command suggestions',
      'Strict validation',
      '400 XP base reward',
    ],
    color: 'bg-red-900/50',
    borderColor: 'border-red-500',
    hoverColor: 'hover:border-red-400',
  },
];

const DifficultySelector: React.FC<DifficultySelectorProps> = ({
  selectedDifficulty,
  onSelect,
  showDescription = true,
}) => {
  return (
    <div className="space-y-4">
      {showDescription && (
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-white mb-2">Choose Your Difficulty</h2>
          <p className="text-gray-400">Select how challenging your investigation will be</p>
        </div>
      )}
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {difficultyOptions.map((option) => {
          const isSelected = selectedDifficulty === option.value;
          
          return (
            <motion.button
              key={option.value}
              onClick={() => onSelect(option.value)}
              className={`p-4 rounded-lg border-2 transition-all text-left ${option.color} ${
                isSelected ? `${option.borderColor} ring-2 ring-offset-2 ring-offset-gray-900` : 'border-gray-600'
              } ${option.hoverColor}`}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="flex items-center gap-3 mb-3">
                <span className="text-3xl">{option.emoji}</span>
                <div>
                  <h3 className="text-white font-bold">{option.label}</h3>
                  <p className="text-gray-400 text-sm">{option.description}</p>
                </div>
              </div>
              
              <ul className="space-y-1">
                {option.features.map((feature, index) => (
                  <li key={index} className="text-gray-300 text-sm flex items-center gap-2">
                    <span className="text-green-400">✓</span>
                    {feature}
                  </li>
                ))}
              </ul>
              
              {isSelected && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`mt-3 py-2 rounded text-center text-white font-medium ${
                    option.value === 'easy'
                      ? 'bg-green-600'
                      : option.value === 'medium'
                      ? 'bg-yellow-600'
                      : 'bg-red-600'
                  }`}
                >
                  Selected
                </motion.div>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};

export default DifficultySelector;
