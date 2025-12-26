// Tutorial Overlay Component
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface TutorialStep {
  id: string;
  title: string;
  content: string;
  targetSelector?: string;
  position?: 'top' | 'bottom' | 'left' | 'right' | 'center';
  highlightArea?: {
    top: number;
    left: number;
    width: number;
    height: number;
  };
}

interface TutorialOverlayProps {
  steps: TutorialStep[];
  isActive: boolean;
  onComplete: () => void;
  onSkip: () => void;
}

const TutorialOverlay: React.FC<TutorialOverlayProps> = ({
  steps,
  isActive,
  onComplete,
  onSkip,
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [targetElement, setTargetElement] = useState<DOMRect | null>(null);
  
  const step = steps[currentStep];
  const isLastStep = currentStep === steps.length - 1;
  
  useEffect(() => {
    if (step?.targetSelector) {
      const element = document.querySelector(step.targetSelector);
      if (element) {
        setTargetElement(element.getBoundingClientRect());
      } else {
        setTargetElement(null);
      }
    } else {
      setTargetElement(null);
    }
  }, [step]);
  
  const handleNext = () => {
    if (isLastStep) {
      onComplete();
    } else {
      setCurrentStep(currentStep + 1);
    }
  };
  
  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };
  
  if (!isActive) return null;
  
  const getTooltipPosition = () => {
    if (!targetElement || step?.position === 'center') {
      return {
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
      };
    }
    
    const padding = 16;
    const position = step?.position || 'bottom';
    
    switch (position) {
      case 'top':
        return {
          top: `${targetElement.top - padding}px`,
          left: `${targetElement.left + targetElement.width / 2}px`,
          transform: 'translate(-50%, -100%)',
        };
      case 'bottom':
        return {
          top: `${targetElement.bottom + padding}px`,
          left: `${targetElement.left + targetElement.width / 2}px`,
          transform: 'translate(-50%, 0)',
        };
      case 'left':
        return {
          top: `${targetElement.top + targetElement.height / 2}px`,
          left: `${targetElement.left - padding}px`,
          transform: 'translate(-100%, -50%)',
        };
      case 'right':
        return {
          top: `${targetElement.top + targetElement.height / 2}px`,
          left: `${targetElement.right + padding}px`,
          transform: 'translate(0, -50%)',
        };
      default:
        return {
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
        };
    }
  };
  
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50"
      >
        {/* Dark overlay with cutout */}
        <div
          className="absolute inset-0 bg-black/70"
          onClick={(e) => e.stopPropagation()}
        />
        
        {/* Highlight area */}
        {targetElement && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute border-2 border-blue-400 rounded-lg shadow-lg shadow-blue-500/50"
            style={{
              top: targetElement.top - 4,
              left: targetElement.left - 4,
              width: targetElement.width + 8,
              height: targetElement.height + 8,
              boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.7)',
            }}
          />
        )}
        
        {/* Tutorial tooltip */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className="absolute w-96 bg-gray-800 border border-gray-700 rounded-lg shadow-xl"
          style={getTooltipPosition()}
        >
          {/* Progress indicator */}
          <div className="flex gap-1 px-4 pt-4">
            {steps.map((_, index) => (
              <div
                key={index}
                className={`h-1 flex-1 rounded-full transition-colors ${
                  index <= currentStep ? 'bg-blue-500' : 'bg-gray-600'
                }`}
              />
            ))}
          </div>
          
          {/* Content */}
          <div className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-blue-400 text-lg">📚</span>
              <h3 className="text-white font-bold text-lg">{step?.title}</h3>
            </div>
            
            <p className="text-gray-300 leading-relaxed">{step?.content}</p>
          </div>
          
          {/* Navigation */}
          <div className="flex items-center justify-between px-4 pb-4">
            <button
              onClick={onSkip}
              className="text-gray-400 hover:text-gray-300 text-sm transition-colors"
            >
              Skip Tutorial
            </button>
            
            <div className="flex items-center gap-2">
              {currentStep > 0 && (
                <button
                  onClick={handlePrevious}
                  className="px-3 py-1.5 bg-gray-700 hover:bg-gray-600 text-gray-300 rounded transition-colors"
                >
                  Previous
                </button>
              )}
              <button
                onClick={handleNext}
                className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded transition-colors"
              >
                {isLastStep ? 'Start Investigation' : 'Next'}
              </button>
            </div>
          </div>
          
          <div className="text-center pb-3 text-gray-500 text-sm">
            Step {currentStep + 1} of {steps.length}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default TutorialOverlay;

// Default tutorial steps for new players
export const defaultTutorialSteps: TutorialStep[] = [
  {
    id: 'welcome',
    title: 'Welcome, Detective!',
    content: 'Welcome to Git Detective! In this game, you\'ll use Git commands to investigate crimes and solve mysteries. Let me show you around.',
    position: 'center',
  },
  {
    id: 'terminal',
    title: 'The Terminal',
    content: 'This is your investigation terminal. Type Git commands here to explore the repository and uncover clues. Try commands like "git log" or "git blame <file>".',
    targetSelector: '[data-tutorial="terminal"]',
    position: 'top',
  },
  {
    id: 'git-visualizer',
    title: 'Commit History',
    content: 'This panel shows the commit history as a visual graph. You can see branches, commits, and how they relate to each other. Click on commits to see more details.',
    targetSelector: '[data-tutorial="git-visualizer"]',
    position: 'left',
  },
  {
    id: 'evidence-board',
    title: 'Evidence Board',
    content: 'As you investigate, clues will appear here. Connect clues to suspects to build your case. When you have enough evidence, you can make an accusation!',
    targetSelector: '[data-tutorial="evidence-board"]',
    position: 'left',
  },
  {
    id: 'hints',
    title: 'Hints',
    content: 'Stuck? Use hints to get a nudge in the right direction. Be careful though - using hints reduces your XP reward!',
    targetSelector: '[data-tutorial="hints"]',
    position: 'bottom',
  },
  {
    id: 'ready',
    title: 'Ready to Investigate!',
    content: 'That\'s all you need to know! Start by exploring the repository with "git log" to see the commit history. Good luck, Detective!',
    position: 'center',
  },
];
