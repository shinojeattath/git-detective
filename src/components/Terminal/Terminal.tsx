// Terminal Component
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppDispatch, useAppSelector } from '../../hooks/useAppStore';
import { addCommand } from '../../state/gameSlice';
import { incrementCommandsExecuted } from '../../state/progressSlice';
import { executeCommand, getSuggestions } from '../../game/engine/commandParser';

interface TerminalProps {
  onClueDiscovered?: (clueIds: string[]) => void;
  clueChecker?: (command: string, output: string) => string[];
}

const Terminal: React.FC<TerminalProps> = ({ onClueDiscovered, clueChecker }) => {
  const dispatch = useAppDispatch();
  const repository = useAppSelector(state => state.git.repository);
  const commandHistory = useAppSelector(state => state.game.commandHistory);
  
  const [input, setInput] = useState('');
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  
  const inputRef = useRef<HTMLInputElement>(null);
  const outputRef = useRef<HTMLDivElement>(null);
  
  // Auto-scroll to bottom
  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [commandHistory]);
  
  // Focus input on click
  const handleContainerClick = () => {
    inputRef.current?.focus();
  };
  
  // Handle command execution
  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    
    const trimmedInput = input.trim();
    if (!trimmedInput || !repository) return;
    
    const result = executeCommand(trimmedInput, repository, clueChecker);
    
    dispatch(addCommand({
      command: trimmedInput,
      output: result.output,
      timestamp: Date.now(),
      success: result.success,
    }));
    
    dispatch(incrementCommandsExecuted());
    
    // Notify about discovered clues
    if (result.cluesDiscovered && result.cluesDiscovered.length > 0 && onClueDiscovered) {
      onClueDiscovered(result.cluesDiscovered);
    }
    
    setInput('');
    setHistoryIndex(-1);
    setShowSuggestions(false);
  }, [input, repository, dispatch, clueChecker, onClueDiscovered]);
  
  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      const commands = commandHistory.filter(c => c.command.startsWith('git'));
      if (historyIndex < commands.length - 1) {
        const newIndex = historyIndex + 1;
        setHistoryIndex(newIndex);
        setInput(commands[commands.length - 1 - newIndex].command);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex > 0) {
        const newIndex = historyIndex - 1;
        setHistoryIndex(newIndex);
        const commands = commandHistory.filter(c => c.command.startsWith('git'));
        setInput(commands[commands.length - 1 - newIndex].command);
      } else if (historyIndex === 0) {
        setHistoryIndex(-1);
        setInput('');
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const newSuggestions = getSuggestions(input);
      if (newSuggestions.length === 1) {
        setInput(newSuggestions[0]);
        setShowSuggestions(false);
      } else if (newSuggestions.length > 1) {
        setSuggestions(newSuggestions);
        setShowSuggestions(true);
      }
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
    }
  };
  
  // Handle input change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInput(e.target.value);
    setHistoryIndex(-1);
    
    // Auto-suggest
    if (e.target.value.length > 2) {
      const newSuggestions = getSuggestions(e.target.value);
      setSuggestions(newSuggestions);
      setShowSuggestions(newSuggestions.length > 0);
    } else {
      setShowSuggestions(false);
    }
  };
  
  // Apply suggestion
  const applySuggestion = (suggestion: string) => {
    setInput(suggestion);
    setShowSuggestions(false);
    inputRef.current?.focus();
  };
  
  return (
    <div 
      className="bg-gray-900 h-full flex flex-col overflow-hidden"
      onClick={handleContainerClick}
    >
      {/* Terminal Output */}
      <div 
        ref={outputRef}
        className="flex-1 overflow-y-auto p-4 font-mono text-sm"
      >
        {/* Welcome message */}
        <div className="text-green-400 mb-4">
          Welcome to Git Detective Terminal<br />
          Type 'git help' for available commands
        </div>
        
        {/* Command history */}
        {commandHistory.map((entry, index) => (
          <div key={index} className="mb-3">
            <div className="flex items-center text-gray-300">
              <span className="text-green-400 mr-2">$</span>
              <span>{entry.command}</span>
            </div>
            <pre className={`mt-1 whitespace-pre-wrap ${entry.success ? 'text-gray-400' : 'text-red-400'}`}>
              {entry.output}
            </pre>
          </div>
        ))}
        
        {/* Current input line */}
        <form onSubmit={handleSubmit} className="flex items-center text-gray-300 relative">
          <span className="text-green-400 mr-2">$</span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            className="flex-1 bg-transparent outline-none text-white caret-green-400"
            autoFocus
            spellCheck={false}
            autoComplete="off"
          />
        </form>
        
        {/* Suggestions dropdown */}
        <AnimatePresence>
          {showSuggestions && suggestions.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute bg-gray-800 border border-gray-600 rounded mt-1 max-h-40 overflow-y-auto z-10"
            >
              {suggestions.map((suggestion, index) => (
                <div
                  key={index}
                  className="px-3 py-1 hover:bg-gray-700 cursor-pointer text-gray-300 text-sm"
                  onClick={() => applySuggestion(suggestion)}
                >
                  {suggestion}
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Terminal;
