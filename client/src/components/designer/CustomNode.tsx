import React from 'react'
import { Handle, Position, type NodeProps } from 'reactflow'
import {
  PlayCircleOutlined,
  StopOutlined,
  AuditOutlined,
  BellOutlined,
  BranchesOutlined,
} from '@ant-design/icons'
import type { NodeType } from './NodePalette'

interface NodeData {
  label: string
}

const nodeStyles: Record<NodeType, { color: string; bgColor: string; borderColor: string }> = {
  start: {
    color: '#52c41a',
    bgColor: '#f6ffed',
    borderColor: '#b7eb8f',
  },
  end: {
    color: '#ff4d4f',
    bgColor: '#fff1f0',
    borderColor: '#ffa39e',
  },
  approval: {
    color: '#1890ff',
    bgColor: '#e6f7ff',
    borderColor: '#91d5ff',
  },
  notification: {
    color: '#722ed1',
    bgColor: '#f9f0ff',
    borderColor: '#d3adf7',
  },
  condition: {
    color: '#fa8c16',
    bgColor: '#fff7e6',
    borderColor: '#ffd591',
  },
}

const nodeIcons: Record<NodeType, React.ReactNode> = {
  start: <PlayCircleOutlined />,
  end: <StopOutlined />,
  approval: <AuditOutlined />,
  notification: <BellOutlined />,
  condition: <BranchesOutlined />,
}

const nodeLabels: Record<NodeType, string> = {
  start: '开始',
  end: '结束',
  approval: '审批节点',
  notification: '通知节点',
  condition: '条件节点',
}

const CustomNode: React.FC<NodeProps<NodeData>> = ({
  data,
  type,
  selected,
}) => {
  const nodeType = type as NodeType
  const style = nodeStyles[nodeType]
  const icon = nodeIcons[nodeType]
  const defaultLabel = nodeLabels[nodeType]

  return (
    <div
      style={{
        padding: '12px 20px',
        borderRadius: 8,
        border: `2px solid ${selected ? '#1677ff' : style.borderColor}`,
        background: style.bgColor,
        minWidth: 140,
        boxShadow: selected ? '0 0 0 4px rgba(22, 119, 255, 0.1)' : '0 2px 8px rgba(0, 0, 0, 0.06)',
        transition: 'all 0.2s',
      }}
    >
      {nodeType !== 'start' && (
        <Handle
          type="target"
          position={Position.Left}
          style={{
            width: 10,
            height: 10,
            background: '#fff',
            border: `2px solid ${style.color}`,
          }}
        />
      )}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          justifyContent: 'center',
        }}
      >
        <span style={{ color: style.color, fontSize: 18 }}>{icon}</span>
        <span
          style={{
            fontSize: 14,
            fontWeight: 500,
            color: 'rgba(0, 0, 0, 0.85)',
          }}
        >
          {data.label || defaultLabel}
        </span>
      </div>
      {nodeType !== 'end' && (
        <Handle
          type="source"
          position={Position.Right}
          style={{
            width: 10,
            height: 10,
            background: '#fff',
            border: `2px solid ${style.color}`,
          }}
        />
      )}
    </div>
  )
}

export default CustomNode
