// Clue Card Component
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clue, Suspect } from '../../types';

interface ClueCardProps {
  clue: Clue;
  isSelected: boolean;
  suspects: Suspect[];
  onClick: () => void;
  onLinkToSuspect: (suspectId: string) => void;
}

const ClueCard: React.FC<ClueCardProps> = ({
  clue,
  isSelected,
  suspects,
  onClick,
  onLinkToSuspect,
}) => {
  const [showLinkMenu, setShowLinkMenu] = useState(false);
  const [menuPosition, setMenuPosition] = useState<'above' | 'below'>('below');
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  
  // Close menu when clicking outside
  useEffect(() => {
    if (!showLinkMenu) return;
    
    const handleClickOutside = (event: MouseEvent) => {
      if (
        menuRef.current && 
        !menuRef.current.contains(event.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        setShowLinkMenu(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showLinkMenu]);
  
  // Calculate menu position based on viewport
  useEffect(() => {
    if (showLinkMenu && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      const menuHeight = suspects.length * 44 + 8;
      const spaceBelow = window.innerHeight - rect.bottom;
      
      if (spaceBelow < menuHeight && rect.top > menuHeight) {
        setMenuPosition('above');
      } else {
        setMenuPosition('below');
      }
    }
  }, [showLinkMenu, suspects.length]);
  
  const typeIcons: Record<string, string> = {
    commit: '📝',
    diff: '📊',
    message: '💬',
    timestamp: '⏰',
    author: '👤',
    code: '💻',
  };
  
  const importanceColors: Record<string, string> = {
    critical: 'border-red-500 bg-red-900/20',
    high: 'border-yellow-500 bg-yellow-900/20',
    medium: 'border-blue-500 bg-blue-900/20',
    low: 'border-gray-500 bg-gray-900/20',
  };
  
  const linkedSuspect = suspects.find(s => s.id === clue.linkedTo);
  
  return (
    <motion.div
      className={`
        p-3 rounded-lg border-2 cursor-pointer transition-all relative
        ${importanceColors[clue.importance]}
        ${isSelected ? 'ring-2 ring-blue-400' : ''}
      `}
      onClick={onClick}
      whileHover={{ scale: 1.01 }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xl">{typeIcons[clue.type] || '🔍'}</span>
          <div>
            <h4 className="text-white font-medium text-sm">{clue.title}</h4>
            <span className="text-xs text-gray-500 uppercase">{clue.type}</span>
          </div>
        </div>
        <span className={`
          px-2 py-0.5 rounded text-xs font-medium
          ${clue.importance === 'critical'
            ? 'bg-red-600 text-white'
            : clue.importance === 'high'
              ? 'bg-yellow-600 text-white'
              : 'bg-gray-600 text-gray-300'
          }
        `}>
          {clue.importance}
        </span>
      </div>
      
      {/* Content */}
      <div className="mt-2 p-2 bg-gray-900/50 rounded font-mono text-xs text-gray-300 overflow-x-auto">
        {clue.content}
      </div>
      
      {/* Details */}
      {clue.details && (
        <p className="mt-2 text-gray-400 text-sm">{clue.details}</p>
      )}
      
      {/* Link to Suspect */}
      <div className="mt-3 flex items-center justify-between">
        {linkedSuspect ? (
          <div className="flex items-center gap-2 text-sm">
            <span className="text-gray-400">Linked to:</span>
            <span className="flex items-center gap-1 text-green-400">
              <span>{linkedSuspect.avatar}</span>
              <span>{linkedSuspect.name}</span>
            </span>
          </div>
        ) : (
          <span className="text-gray-500 text-sm">Not linked</span>
        )}
        
        <button
          ref={buttonRef}
          onClick={(e) => {
            e.stopPropagation();
            setShowLinkMenu(!showLinkMenu);
          }}
          className="px-2 py-1 bg-gray-700 hover:bg-gray-600 text-gray-300 text-xs rounded transition-colors"
        >
          {linkedSuspect ? 'Change' : 'Link to Suspect'}
        </button>
      </div>
      
      {/* Link Menu */}
      <AnimatePresence>
        {showLinkMenu && (
          <motion.div
            ref={menuRef}
            initial={{ opacity: 0, y: menuPosition === 'above' ? 10 : -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: menuPosition === 'above' ? 10 : -10 }}
            className={`absolute right-0 bg-gray-800 border border-gray-700 rounded-lg shadow-xl z-50 overflow-hidden min-w-[180px] ${
              menuPosition === 'above' ? 'bottom-full mb-1' : 'top-full mt-1'
            }`}
          >
            {suspects.map(suspect => (
              <button
                key={suspect.id}
                onClick={(e) => {
                  e.stopPropagation();
                  onLinkToSuspect(suspect.id);
                  setShowLinkMenu(false);
                }}
                className={`
                  w-full px-3 py-2 text-left flex items-center gap-2 hover:bg-gray-700 transition-colors cursor-pointer
                  ${suspect.id === clue.linkedTo ? 'bg-blue-900/30' : ''}
                `}
              >
                <span>{suspect.avatar}</span>
                <span className="text-white text-sm">{suspect.name}</span>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default ClueCard;
