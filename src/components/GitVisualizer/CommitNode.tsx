// Commit Node Component for React Flow
import React, { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { motion } from 'framer-motion';
import { Commit, Branch } from '../../types';

interface CommitNodeProps {
  data: {
    commit: Commit;
    isHead: boolean;
    branches: Branch[];
    currentBranch: string | null;
    onClick?: (commit: Commit) => void;
  };
}

const CommitNode: React.FC<CommitNodeProps> = memo(({ data }) => {
  const { commit, isHead, onClick } = data;
  
  const shortHash = commit.hash.substring(0, 7);
  const shortMessage = commit.message.split('\n')[0].substring(0, 30);
  const date = new Date(commit.timestamp).toLocaleDateString();
  
  return (
    <motion.div
      className={`
        relative px-3 py-2 rounded-lg border-2 cursor-pointer
        transition-all duration-200 min-w-[180px]
        ${isHead 
          ? 'bg-yellow-900/50 border-yellow-500 shadow-lg shadow-yellow-500/20' 
          : 'bg-gray-800 border-blue-500 hover:border-blue-400'
        }
      `}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => onClick?.(commit)}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
    >
      {/* Connection handles */}
      <Handle
        type="target"
        position={Position.Top}
        className="!bg-blue-500 !w-2 !h-2"
      />
      <Handle
        type="source"
        position={Position.Bottom}
        className="!bg-blue-500 !w-2 !h-2"
      />
      
      {/* HEAD indicator */}
      {isHead && (
        <div className="absolute -top-6 left-1/2 -translate-x-1/2">
          <motion.div
            className="px-2 py-0.5 bg-yellow-500 text-black text-xs font-bold rounded"
            animate={{ y: [0, -2, 0] }}
            transition={{ repeat: Infinity, duration: 2 }}
          >
            HEAD
          </motion.div>
        </div>
      )}
      
      {/* Commit info */}
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs text-blue-400 bg-blue-900/50 px-1.5 py-0.5 rounded">
            {shortHash}
          </span>
        </div>
        <div className="text-white text-sm font-medium truncate">
          {shortMessage}
        </div>
        <div className="flex items-center gap-2 text-xs text-gray-400">
          <span>{commit.author}</span>
          <span>•</span>
          <span>{date}</span>
        </div>
      </div>
    </motion.div>
  );
});

CommitNode.displayName = 'CommitNode';

export default CommitNode;
