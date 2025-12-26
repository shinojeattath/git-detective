// Branch Label Component for React Flow
import React, { memo } from 'react';
import { motion } from 'framer-motion';
import { Branch } from '../../types';

interface BranchLabelProps {
  data: {
    branch: Branch;
    isCurrentBranch: boolean;
    isHead: boolean;
  };
}

const BranchLabel: React.FC<BranchLabelProps> = memo(({ data }) => {
  const { branch, isCurrentBranch, isHead } = data;
  
  const bgColor = branch.isRemote 
    ? 'bg-purple-600' 
    : isCurrentBranch 
      ? 'bg-green-600' 
      : 'bg-gray-600';
  
  return (
    <motion.div
      className={`
        px-2 py-1 rounded text-xs font-medium text-white
        ${bgColor}
        ${isHead ? 'ring-2 ring-yellow-500 ring-offset-1 ring-offset-gray-900' : ''}
      `}
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      whileHover={{ scale: 1.05 }}
    >
      {isCurrentBranch && <span className="mr-1">→</span>}
      {branch.isRemote ? `origin/${branch.name}` : branch.name}
    </motion.div>
  );
});

BranchLabel.displayName = 'BranchLabel';

export default BranchLabel;
