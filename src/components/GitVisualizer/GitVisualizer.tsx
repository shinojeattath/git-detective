// Git Visualizer - Commit Graph Component
import React, { useMemo } from 'react';
import {
  ReactFlow,
  Node,
  Edge,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  MarkerType,
  Position,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { motion } from 'framer-motion';
import { useAppSelector } from '../../hooks/useAppStore';
import { Commit } from '../../types';
import CommitNode from './CommitNode';
import BranchLabel from './BranchLabel';

const nodeTypes = {
  commit: CommitNode,
  branch: BranchLabel,
};

interface GitVisualizerProps {
  onCommitClick?: (commit: Commit) => void;
}

const GitVisualizer: React.FC<GitVisualizerProps> = ({ onCommitClick }) => {
  const repository = useAppSelector(state => state.git.repository);
  
  // Convert repository to React Flow nodes and edges
  const { nodes: initialNodes, edges: initialEdges } = useMemo(() => {
    const nodes: Node[] = [];
    const edges: Edge[] = [];
    
    if (!repository) {
      return { nodes, edges };
    }
    
    // Get all commits sorted by timestamp
    const commits = Object.values(repository.commits).sort(
      (a, b) => b.timestamp - a.timestamp
    );
    
    // Position calculation
    const commitPositions: Record<string, { x: number; y: number }> = {};
    const VERTICAL_SPACING = 80;
    
    // Simple layout: stack commits vertically
    commits.forEach((commit, index) => {
      const x = 200;
      const y = index * VERTICAL_SPACING + 100;
      commitPositions[commit.hash] = { x, y };
      
      // Check if this is HEAD
      const isHead = repository.HEAD === commit.hash;
      
      // Find branches pointing to this commit
      const branchesHere = repository.branches.filter(
        b => b.commitHash === commit.hash
      );
      
      nodes.push({
        id: commit.hash,
        type: 'commit',
        position: { x, y },
        data: {
          commit,
          isHead,
          branches: branchesHere,
          currentBranch: repository.currentBranch,
          onClick: onCommitClick,
        },
        sourcePosition: Position.Top,
        targetPosition: Position.Bottom,
      });
    });
    
    // Create edges for parent relationships
    commits.forEach(commit => {
      commit.parents.forEach((parentHash, index) => {
        if (commitPositions[parentHash]) {
          edges.push({
            id: `${commit.hash}-${parentHash}`,
            source: commit.hash,
            target: parentHash,
            type: 'smoothstep',
            style: { 
              stroke: index === 0 ? '#3b82f6' : '#8b5cf6',
              strokeWidth: 2,
            },
            markerEnd: {
              type: MarkerType.ArrowClosed,
              color: index === 0 ? '#3b82f6' : '#8b5cf6',
            },
          });
        }
      });
    });
    
    // Add branch labels
    repository.branches.forEach((branch, index) => {
      const commitPos = commitPositions[branch.commitHash];
      if (commitPos) {
        const isCurrentBranch = branch.name === repository.currentBranch;
        nodes.push({
          id: `branch-${branch.name}`,
          type: 'branch',
          position: { 
            x: commitPos.x + 80 + (index * 20), 
            y: commitPos.y - 10 
          },
          data: {
            branch,
            isCurrentBranch,
            isHead: repository.HEAD === branch.commitHash && isCurrentBranch,
          },
          draggable: false,
        });
      }
    });
    
    return { nodes, edges };
  }, [repository, onCommitClick]);
  
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  
  // Update nodes when repository changes
  React.useEffect(() => {
    setNodes(initialNodes);
    setEdges(initialEdges);
  }, [initialNodes, initialEdges, setNodes, setEdges]);
  
  if (!repository || Object.keys(repository.commits).length === 0) {
    return (
      <div className="h-full flex items-center justify-center bg-gray-900">
        <div className="text-gray-500 text-center">
          <div className="text-4xl mb-2">📊</div>
          <div>No commits yet</div>
          <div className="text-sm text-gray-600">Run git commands to see the visualization</div>
        </div>
      </div>
    );
  }
  
  return (
    <motion.div 
      className="h-full bg-gray-900 overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <div className="h-full">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 0.2 }}
          minZoom={0.5}
          maxZoom={2}
          defaultViewport={{ x: 0, y: 0, zoom: 1 }}
          proOptions={{ hideAttribution: true }}
        >
          <Background color="#374151" gap={20} />
          <Controls className="bg-gray-800 border-gray-700" />
          <MiniMap 
            nodeColor={(node) => {
              if (node.data?.isHead) return '#eab308';
              return '#3b82f6';
            }}
            maskColor="rgba(0,0,0,0.8)"
            className="bg-gray-800 border-gray-700"
          />
        </ReactFlow>
      </div>
    </motion.div>
  );
};

export default GitVisualizer;
