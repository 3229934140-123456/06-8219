import React, { useMemo, useCallback } from 'react';
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  Handle,
  Position,
  type NodeProps,
  type EdgeProps,
  type Node,
  type Edge,
  BaseEdge,
  getStraightPath,
} from 'reactflow';
import type { WorkflowNode, WorkflowEdge, ProcessLog } from '../../types';

export type NodeStatus = 'completed' | 'current' | 'pending' | 'rejected';

interface InstanceProgressProps {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  currentNodeIds: string[];
  logs: ProcessLog[];
}

const nodeColors: Record<NodeStatus, { bg: string; border: string; text: string }> = {
  completed: { bg: '#f6ffed', border: '#52c41a', text: '#389e0d' },
  current: { bg: '#e6f4ff', border: '#1677ff', text: '#0958d9' },
  pending: { bg: '#fafafa', border: '#d9d9d9', text: '#8c8c8c' },
  rejected: { bg: '#fff2f0', border: '#ff4d4f', text: '#cf1322' },
};

const StatusNode: React.FC<NodeProps<{ status: NodeStatus; label: string; type: string }>> = ({ data }) => {
  const colors = nodeColors[data.status];
  const isCurrent = data.status === 'current';

  return (
    <div
      style={{
        padding: '10px 20px',
        borderRadius: 8,
        border: `2px solid ${colors.border}`,
        backgroundColor: colors.bg,
        color: colors.text,
        fontWeight: 600,
        fontSize: 14,
        minWidth: 100,
        textAlign: 'center',
        boxShadow: isCurrent ? `0 0 0 4px ${colors.border}33` : 'none',
        animation: isCurrent ? 'pulse 2s infinite' : undefined,
      }}
    >
      <Handle type="target" position={Position.Top} style={{ opacity: 0 }} />
      {data.label}
      <Handle type="source" position={Position.Bottom} style={{ opacity: 0 }} />
      <style>{`
        @keyframes pulse {
          0%, 100% { box-shadow: 0 0 0 4px ${colors.border}33; }
          50% { box-shadow: 0 0 0 8px ${colors.border}11; }
        }
      `}</style>
    </div>
  );
};

const StatusEdge: React.FC<EdgeProps> = (props) => {
  const { sourceX, sourceY, targetX, targetY, markerEnd, style } = props;
  const [edgePath] = getStraightPath({ sourceX, sourceY, targetX, targetY });

  return (
    <BaseEdge
      path={edgePath}
      markerEnd={markerEnd}
      style={{ ...style, strokeWidth: 2 }}
    />
  );
};

const nodeTypes = {
  statusNode: StatusNode,
};

const edgeTypes = {
  statusEdge: StatusEdge,
};

const InstanceProgress: React.FC<InstanceProgressProps> = ({ nodes, edges, currentNodeIds, logs }) => {
  const computeNodeStatus = useCallback((nodeId: string): NodeStatus => {
    if (currentNodeIds.includes(nodeId)) {
      const nodeLogs = logs.filter(l => l.nodeId === nodeId);
      const hasRejected = nodeLogs.some(l => l.result === 'rejected');
      return hasRejected ? 'rejected' : 'current';
    }

    const nodeLogs = logs.filter(l => l.nodeId === nodeId);
    if (nodeLogs.length > 0) {
      const hasRejected = nodeLogs.some(l => l.result === 'rejected');
      const hasCompleted = nodeLogs.some(l => l.result === 'approved' || l.result === 'completed' || l.result === 'sent');
      if (hasRejected) return 'rejected';
      if (hasCompleted) return 'completed';
    }

    return 'pending';
  }, [currentNodeIds, logs]);

  const reactFlowNodes: Node[] = useMemo(() => {
    return nodes.map(node => {
      const status = computeNodeStatus(node.id);
      return {
        id: node.id,
        type: 'statusNode',
        position: node.position,
        data: {
          label: node.data.label,
          status,
          type: node.type,
        },
      };
    });
  }, [nodes, computeNodeStatus]);

  const reactFlowEdges: Edge[] = useMemo(() => {
    return edges.map(edge => {
      const sourceStatus = computeNodeStatus(edge.source);
      const targetStatus = computeNodeStatus(edge.target);

      let strokeColor = '#d9d9d9';
      if (sourceStatus === 'completed' && targetStatus === 'completed') {
        strokeColor = '#52c41a';
      } else if (sourceStatus === 'completed' && (targetStatus === 'current' || targetStatus === 'pending')) {
        strokeColor = '#1677ff';
      } else if (sourceStatus === 'rejected' || targetStatus === 'rejected') {
        strokeColor = '#ff4d4f';
      }

      return {
        id: edge.id,
        source: edge.source,
        target: edge.target,
        type: 'statusEdge',
        style: { stroke: strokeColor },
        labelStyle: { fill: strokeColor, fontWeight: 500 },
        labelBgStyle: { fill: '#fff' },
      };
    });
  }, [edges, computeNodeStatus]);

  return (
    <div style={{ height: '100%', width: '100%', minHeight: 400 }}>
      <ReactFlow
        nodes={reactFlowNodes}
        edges={reactFlowEdges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitView
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={false}
        panOnDrag
        zoomOnScroll
      >
        <Background gap={16} />
        <Controls showInteractive={false} />
        <MiniMap
          nodeColor={(node) => {
            const status = (node.data as { status: NodeStatus }).status;
            return nodeColors[status].border;
          }}
          maskColor="rgba(0, 0, 0, 0.05)"
          pannable
          zoomable
        />
      </ReactFlow>
    </div>
  );
};

export default InstanceProgress;
