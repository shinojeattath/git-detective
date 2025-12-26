// Chapter Select Component
import React from 'react';
import { motion } from 'framer-motion';
import { Chapter, Difficulty } from '../../types';

interface ChapterSelectProps {
  chapters: Chapter[];
  completedChapters: string[];
  currentChapter?: string;
  onSelectChapter: (chapterId: string, difficulty: Difficulty) => void;
  onBack: () => void;
}

const ChapterSelect: React.FC<ChapterSelectProps> = ({
  chapters,
  completedChapters,
  currentChapter,
  onSelectChapter,
  onBack,
}) => {
  const [selectedChapter, setSelectedChapter] = React.useState<string | null>(null);
  const [selectedDifficulty, setSelectedDifficulty] = React.useState<Difficulty>('medium');
  
  const isChapterUnlocked = (chapter: Chapter, index: number): boolean => {
    if (index === 0) return true;
    // Unlock if previous chapter is completed
    const previousChapterId = chapters[index - 1]?.id;
    return completedChapters.includes(previousChapterId);
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900 p-8">
      {/* Header */}
      <div className="max-w-6xl mx-auto">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-gray-400 hover:text-white mb-8 transition-colors"
        >
          <span>←</span>
          <span>Back to Menu</span>
        </button>
        
        <h1 className="text-4xl font-bold text-white mb-2">Select Chapter</h1>
        <p className="text-gray-400 mb-8">Choose a case to investigate</p>
        
        {/* Chapters Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {chapters.map((chapter, index) => {
            const isUnlocked = isChapterUnlocked(chapter, index);
            const isCompleted = completedChapters.includes(chapter.id);
            const isCurrent = currentChapter === chapter.id;
            
            return (
              <motion.div
                key={chapter.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`relative rounded-lg overflow-hidden ${
                  isUnlocked
                    ? 'cursor-pointer'
                    : 'cursor-not-allowed opacity-60'
                }`}
                onClick={() => isUnlocked && setSelectedChapter(chapter.id)}
              >
                <div
                  className={`p-6 border-2 rounded-lg transition-all ${
                    selectedChapter === chapter.id
                      ? 'bg-blue-900/50 border-blue-500'
                      : isCompleted
                      ? 'bg-green-900/30 border-green-700'
                      : 'bg-gray-800 border-gray-700 hover:border-gray-600'
                  }`}
                >
                  {/* Chapter Number Badge */}
                  <div className="absolute top-4 right-4">
                    {isCompleted ? (
                      <span className="text-2xl">✅</span>
                    ) : isUnlocked ? (
                      <span className="bg-blue-600 text-white px-2 py-1 rounded text-sm font-bold">
                        Ch. {chapter.chapterNumber}
                      </span>
                    ) : (
                      <span className="text-2xl">🔒</span>
                    )}
                  </div>
                  
                  {/* Chapter Info */}
                  <div className="pr-16">
                    <h3 className="text-xl font-bold text-white mb-2">{chapter.title}</h3>
                    <p className="text-gray-400 text-sm mb-4">{chapter.synopsis}</p>
                    
                    {/* Tags */}
                    <div className="flex flex-wrap gap-2 mb-4">
                      {chapter.gitConcepts.slice(0, 3).map((concept) => (
                        <span
                          key={concept}
                          className="bg-gray-700 text-gray-300 px-2 py-0.5 rounded text-xs"
                        >
                          {concept}
                        </span>
                      ))}
                    </div>
                    
                    {/* Stats */}
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span>{chapter.challenges.length} challenges</span>
                      <span>{chapter.estimatedTime}</span>
                    </div>
                  </div>
                  
                  {/* Current indicator */}
                  {isCurrent && !isCompleted && (
                    <div className="absolute bottom-0 left-0 right-0 h-1 bg-blue-500" />
                  )}
                </div>
              </motion.div>
            );
          })}
          
          {/* Coming Soon Cards */}
          {[2, 3].map((num) => (
            <motion.div
              key={`coming-${num}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: chapters.length * 0.1 + (num - 2) * 0.1 }}
              className="relative rounded-lg overflow-hidden opacity-50"
            >
              <div className="p-6 border-2 border-dashed border-gray-700 rounded-lg bg-gray-800/50">
                <div className="absolute top-4 right-4">
                  <span className="text-2xl">🔒</span>
                </div>
                
                <div className="pr-16">
                  <h3 className="text-xl font-bold text-gray-500 mb-2">Chapter {num}</h3>
                  <p className="text-gray-600 text-sm mb-4">Coming soon...</p>
                  
                  <div className="flex flex-wrap gap-2">
                    <span className="bg-gray-700/50 text-gray-500 px-2 py-0.5 rounded text-xs">
                      ???
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
        
        {/* Difficulty Selection Modal */}
        {selectedChapter && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 bg-black/80 flex items-center justify-center z-50"
            onClick={() => setSelectedChapter(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-gray-800 border border-gray-700 rounded-lg p-6 max-w-md w-full mx-4"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-xl font-bold text-white mb-4">Select Difficulty</h3>
              
              <div className="space-y-2 mb-6">
                {(['easy', 'medium', 'hard'] as Difficulty[]).map((diff) => (
                  <button
                    key={diff}
                    onClick={() => setSelectedDifficulty(diff)}
                    className={`w-full p-3 rounded-lg border-2 text-left transition-all ${
                      selectedDifficulty === diff
                        ? diff === 'easy'
                          ? 'bg-green-900/50 border-green-500'
                          : diff === 'medium'
                          ? 'bg-yellow-900/50 border-yellow-500'
                          : 'bg-red-900/50 border-red-500'
                        : 'bg-gray-700 border-gray-600 hover:border-gray-500'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">
                        {diff === 'easy' ? '🔎' : diff === 'medium' ? '🕵️' : '🎯'}
                      </span>
                      <div>
                        <div className="text-white font-medium capitalize">{diff}</div>
                        <div className="text-gray-400 text-sm">
                          {diff === 'easy'
                            ? '5 hints, 100 XP base'
                            : diff === 'medium'
                            ? '3 hints, 200 XP base'
                            : '1 hint, 400 XP base'}
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
              
              <div className="flex gap-3">
                <button
                  onClick={() => setSelectedChapter(null)}
                  className="flex-1 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => onSelectChapter(selectedChapter, selectedDifficulty)}
                  className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition-colors"
                >
                  Start Chapter
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default ChapterSelect;
