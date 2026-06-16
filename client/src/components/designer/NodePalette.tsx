import React from 'react'
import {
  PlayCircleOutlined,
  StopOutlined,
  AuditOutlined,
  BellOutlined,
  BranchesOutlined,
} from '@ant-design/icons'

export type NodeType = 'start' | 'end' | 'approval' | 'notification' | 'condition'

interface NodeItem {
  type: NodeType
  label: string
  icon: React.ReactNode
  color: string
}

const nodeItems: NodeItem[] = [
  {
    type: 'start',
    label: '开始节点',
    icon: <PlayCircleOutlined />,
    color: '#52c41a',
  },
  {
    type: 'approval',
    label: '审批节点',
    icon: <AuditOutlined />,
    color: '#1890ff',
  },
  {
    type: 'notification',
    label: '通知节点',
    icon: <BellOutlined />,
    color: '#722ed1',
  },
  {
    type: 'condition',
    label: '条件节点',
    icon: <BranchesOutlined />,
    color: '#fa8c16',
  },
  {
    type: 'end',
    label: '结束节点',
    icon: <StopOutlined />,
    color: '#ff4d4f',
  },
]

const NodePalette: React.FC = () => {
  const onDragStart = (event: React.DragEvent, nodeType: NodeType) => {
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('application/reactflow', nodeType)
  }

  return (
    <div style={{ padding: 16 }}>
      <div
        style={{
          fontSize: 14,
          fontWeight: 600,
          marginBottom: 16,
          color: 'rgba(0, 0, 0, 0.85)',
        }}
      >
        节点面板
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {nodeItems.map((item) => (
          <div
            key={item.type}
            draggable
            onDragStart={(e) => onDragStart(e, item.type)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '12px 16px',
              border: '1px solid #f0f0f0',
              borderRadius: 8,
              cursor: 'grab',
              background: '#fff',
              transition: 'all 0.2s',
              userSelect: 'none',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = item.color
              e.currentTarget.style.boxShadow = `0 2px 8px rgba(0, 0, 0, 0.09)`
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#f0f0f0'
              e.currentTarget.style.boxShadow = 'none'
            }}
          >
            <div
              style={{
                width: 32,
                height: 32,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: 6,
                background: item.color + '15',
                color: item.color,
                fontSize: 16,
              }}
            >
              {item.icon}
            </div>
            <span style={{ fontSize: 14, color: 'rgba(0, 0, 0, 0.85)' }}>
              {item.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default NodePalette
