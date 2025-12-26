// Evidence Board Component
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppDispatch, useAppSelector } from '../../hooks/useAppStore';
import {
  selectClue,
  selectSuspect,
  connectClueToSuspect,
  makeAccusation,
} from '../../state/evidenceSlice';
import SuspectCard from './SuspectCard';
import ClueCard from './ClueCard';
import Timeline from './Timeline';

interface EvidenceBoardProps {
  onAccuse?: (suspectId: string) => void;
  onConnectClue?: (clueId: string, suspectId: string) => void;
}

const EvidenceBoard: React.FC<EvidenceBoardProps> = ({ onAccuse, onConnectClue }) => {
  const dispatch = useAppDispatch();
  const { clues, suspects, connections, timeline, selectedClue, selectedSuspect, accusationMade } = 
    useAppSelector(state => state.evidence);
  
  const [activeTab, setActiveTab] = useState<'suspects' | 'clues' | 'timeline'>('suspects');
  const [showAccuseModal, setShowAccuseModal] = useState(false);
  
  const discoveredClues = clues.filter(c => c.discovered);
  const connectedClueCount = clues.filter(c => c.linkedTo).length;
  
  // Handle clue drag to suspect
  const handleClueToSuspect = (clueId: string, suspectId: string) => {
    dispatch(connectClueToSuspect({ clueId, suspectId }));
    onConnectClue?.(clueId, suspectId);
  };
  
  // Check if accusation can be made
  const canAccuse = () => {
    // Need at least 5 clues connected to the same suspect
    const suspectClueCounts: Record<string, number> = {};
    connections.forEach(conn => {
      suspectClueCounts[conn.suspectId] = (suspectClueCounts[conn.suspectId] || 0) + 1;
    });
    return Object.values(suspectClueCounts).some(count => count >= 5);
  };
  
  // Handle accusation
  const handleAccuse = (suspectId: string) => {
    const suspect = suspects.find(s => s.id === suspectId);
    const isCorrect = suspect?.isGuilty || false;
    dispatch(makeAccusation({ suspectId, isCorrect }));
    onAccuse?.(suspectId);
    setShowAccuseModal(false);
  };
  
  return (
    <div className="h-full flex flex-col overflow-hidden bg-gray-900">
      {/* Header */}
      <div className="px-4 py-3 bg-gray-800 border-b border-gray-700 shrink-0">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            🔍 Evidence Board
          </h2>
          <div className="flex items-center gap-4 text-sm">
            <span className="text-gray-400">
              Clues: <span className="text-yellow-400">{discoveredClues.length}/{clues.length}</span>
            </span>
            <span className="text-gray-400">
              Connected: <span className="text-green-400">{connectedClueCount}</span>
            </span>
          </div>
        </div>
        
        {/* Tabs */}
        <div className="flex gap-2 mt-3">
          {(['suspects', 'clues', 'timeline'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-1.5 rounded text-sm font-medium transition-colors ${
                activeTab === tab
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>
      </div>
      
      {/* Content - Scrollable Area */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 min-h-0">
        <AnimatePresence mode="wait">
          {activeTab === 'suspects' && (
            <motion.div
              key="suspects"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="grid gap-4"
            >
              {suspects.map(suspect => (
                <SuspectCard
                  key={suspect.id}
                  suspect={suspect}
                  isSelected={selectedSuspect === suspect.id}
                  connectedClues={clues.filter(c => c.linkedTo === suspect.id)}
                  onClick={() => dispatch(selectSuspect(suspect.id))}
                  onAccuse={() => setShowAccuseModal(true)}
                  canAccuse={canAccuse() && !accusationMade}
                />
              ))}
            </motion.div>
          )}
          
          {activeTab === 'clues' && (
            <motion.div
              key="clues"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="grid gap-3"
            >
              {discoveredClues.length === 0 ? (
                <div className="text-center text-gray-500 py-8">
                  <div className="text-4xl mb-2">🔎</div>
                  <p>No clues discovered yet</p>
                  <p className="text-sm">Use git commands to find evidence</p>
                </div>
              ) : (
                discoveredClues.map(clue => (
                  <ClueCard
                    key={clue.id}
                    clue={clue}
                    isSelected={selectedClue === clue.id}
                    suspects={suspects}
                    onClick={() => dispatch(selectClue(clue.id))}
                    onLinkToSuspect={(suspectId) => handleClueToSuspect(clue.id, suspectId)}
                  />
                ))
              )}
            </motion.div>
          )}
          
          {activeTab === 'timeline' && (
            <motion.div
              key="timeline"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              <Timeline events={timeline} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      
      {/* Accuse Button - Fixed at bottom */}
      {canAccuse() && !accusationMade && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 border-t border-gray-700 bg-gray-800 shrink-0"
        >
          <button
            onClick={() => setShowAccuseModal(true)}
            className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            <span>⚖️</span>
            Make Accusation
          </button>
        </motion.div>
      )}
      
      {/* Accusation Modal */}
      <AnimatePresence>
        {showAccuseModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
            onClick={() => setShowAccuseModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-gray-800 rounded-lg p-6 max-w-md w-full border border-gray-700"
              onClick={e => e.stopPropagation()}
            >
              <h3 className="text-xl font-bold text-white mb-4">Make Accusation</h3>
              <p className="text-gray-300 mb-4">
                Based on the evidence you've collected, who do you think is responsible for the incident?
              </p>
              
              <div className="space-y-2 mb-6">
                {suspects.map(suspect => {
                  const clueCount = clues.filter(c => c.linkedTo === suspect.id).length;
                  return (
                    <button
                      key={suspect.id}
                      onClick={() => handleAccuse(suspect.id)}
                      className={`w-full p-3 rounded-lg text-left transition-colors flex items-center justify-between ${
                        clueCount > 0
                          ? 'bg-gray-700 hover:bg-gray-600'
                          : 'bg-gray-700/50 opacity-50'
                      }`}
                      disabled={clueCount === 0}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{suspect.avatar}</span>
                        <div>
                          <div className="text-white font-medium">{suspect.name}</div>
                          <div className="text-gray-400 text-sm">{suspect.role}</div>
                        </div>
                      </div>
                      <span className="text-yellow-400 text-sm">
                        {clueCount} clues
                      </span>
                    </button>
                  );
                })}
              </div>
              
              <button
                onClick={() => setShowAccuseModal(false)}
                className="w-full py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
              >
                Cancel
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default EvidenceBoard;
