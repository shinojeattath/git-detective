// Timeline Component
import React from 'react';
import { motion } from 'framer-motion';
import { TimelineEvent } from '../../types';

interface TimelineProps {
  events: TimelineEvent[];
}

const Timeline: React.FC<TimelineProps> = ({ events }) => {
  const sortedEvents = [...events].sort((a, b) => a.timestamp - b.timestamp);
  
  const typeIcons: Record<string, string> = {
    commit: '📝',
    merge: '🔀',
    deployment: '🚀',
    incident: '⚠️',
    discovery: '🔍',
  };
  
  const typeColors: Record<string, string> = {
    commit: 'bg-blue-500',
    merge: 'bg-purple-500',
    deployment: 'bg-green-500',
    incident: 'bg-red-500',
    discovery: 'bg-yellow-500',
  };
  
  if (events.length === 0) {
    return (
      <div className="text-center text-gray-500 py-8">
        <div className="text-4xl mb-2">📅</div>
        <p>No timeline events yet</p>
        <p className="text-sm">Events will appear as you investigate</p>
      </div>
    );
  }
  
  return (
    <div className="relative">
      {/* Timeline line */}
      <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-700" />
      
      {/* Events */}
      <div className="space-y-4">
        {sortedEvents.map((event, index) => (
          <motion.div
            key={event.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="relative pl-10"
          >
            {/* Dot */}
            <div className={`
              absolute left-2 top-2 w-4 h-4 rounded-full
              ${typeColors[event.type] || 'bg-gray-500'}
              ring-4 ring-gray-900
            `} />
            
            {/* Content */}
            <div className="bg-gray-800 rounded-lg p-3 border border-gray-700">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-lg">{typeIcons[event.type] || '📌'}</span>
                <span className="text-xs text-gray-500 uppercase">{event.type}</span>
                <span className="text-xs text-gray-500 ml-auto">
                  {new Date(event.timestamp).toLocaleString()}
                </span>
              </div>
              <p className="text-white text-sm">{event.description}</p>
              {event.author && (
                <p className="text-gray-400 text-xs mt-1">by {event.author}</p>
              )}
              {event.commitHash && (
                <code className="text-blue-400 text-xs mt-1 block font-mono">
                  {event.commitHash.substring(0, 7)}
                </code>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default Timeline;
