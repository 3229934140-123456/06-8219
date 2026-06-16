import React, { useCallback, useState, useMemo, useEffect } from 'react'
import {
  Button,
  Input,
  message,
  Space,
} from 'antd'
import {
  ArrowLeftOutlined,
  SaveOutlined,
  PlayCircleOutlined,
  DeleteOutlined,
} from '@ant-design/icons'
import { useNavigate, useParams } from 'react-router-dom'
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  addEdge,
  useNodesState,
  useEdgesState,
  type Connection,
  type Edge,
  type Node,
  type NodeTypes,
  ReactFlowProvider,
  useReactFlow,
  BackgroundVariant,
} from 'reactflow'
import NodePalette, { type NodeType } from '../components/designer/NodePalette'
import CustomNode from '../components/designer/CustomNode'
import NodeConfigPanel from '../components/designer/NodeConfigPanel'
import * as api from '../api'
import type { User } from '../types'

const initialNodes: Node[] = [
  {
    id: 'start',
    type: 'start',
    position: { x: 100, y: 200 },
    data: { label: '开始' },
  },
  {
    id: 'end',
    type: 'end',
    position: { x: 600, y: 200 },
    data: { label: '结束' },
  },
]

const initialEdges: Edge[] = []

const nodeTypes: NodeTypes = {
  start: CustomNode,
  end: CustomNode,
  approval: CustomNode,
  notification: CustomNode,
  condition: CustomNode,
}

const DesignerCanvas: React.FC = () => {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const { screenToFlowPosition } = useReactFlow()
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges)
  const [processName, setProcessName] = useState('新建流程')
  const [editingName, setEditingName] = useState(false)
  const [selectedNode, setSelectedNode] = useState<Node | null>(null)
  const [users, setUsers] = useState<User[]>([])

  useEffect(() => {
    loadUsers()
    if (id) {
      loadDefinition()
    }
  }, [id])

  const loadUsers = async () => {
    try {
      const userList = await api.fetchUsers()
      setUsers(userList)
    } catch (error) {
      message.error('加载用户列表失败')
    }
  }

  const loadDefinition = async () => {
    try {
      const definition = await api.fetchDefinition(id!)
      setProcessName(definition.name)
      if (definition.nodes && definition.nodes.length > 0) {
        setNodes(definition.nodes.map((n: any) => ({
          id: n.id,
          type: n.type,
          position: n.position,
          data: n.data,
        })))
      }
      if (definition.edges) {
        setEdges(definition.edges.map((e: any) => ({
          id: e.id,
          source: e.source,
          target: e.target,
        })))
      }
    } catch (error) {
      message.error('加载流程失败')
    }
  }

  const selectedNodeData = useMemo(() => {
    if (!selectedNode) return null
    return nodes.find((n) => n.id === selectedNode.id) || null
  }, [selectedNode, nodes])

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  )

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
  }, [])

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault()

      const type = event.dataTransfer.getData('application/reactflow') as NodeType

      if (!type) return

      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      })

      const newNode: Node = {
        id: `${type}-${Date.now()}`,
        type,
        position,
        data: { label: '' },
      }

      setNodes((nds) => nds.concat(newNode))
    },
    [screenToFlowPosition, setNodes]
  )

  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    setSelectedNode(node)
  }, [])

  const onPaneClick = useCallback(() => {
    setSelectedNode(null)
  }, [])

  const handleNodeUpdate = useCallback((nodeId: string, newData: any) => {
    setNodes((nds) =>
      nds.map((n) =>
        n.id === nodeId
          ? { ...n, data: { ...n.data, ...newData } }
          : n
      )
    )
    setSelectedNode((prev) =>
      prev && prev.id === nodeId
        ? { ...prev, data: { ...prev.data, ...newData } }
        : prev
    )
  }, [setNodes])

  const handleSave = async () => {
    try {
      const payload = {
        name: processName,
        nodes: nodes.map((n) => ({
          id: n.id,
          type: n.type,
          position: n.position,
          data: n.data,
        })),
        edges: edges.map((e) => ({
          id: e.id,
          source: e.source,
          target: e.target,
        })),
      }
      if (id) {
        await api.updateDefinition(id, payload)
        message.success('保存成功')
      } else {
        const newDef = await api.createDefinition({
          ...payload,
          createdBy: 'user1',
          startNodeId: 'start',
        })
        message.success('创建成功')
        navigate(`/designer/${newDef.id}`, { replace: true })
      }
    } catch (error) {
      message.error('保存失败')
    }
  }

  const handlePublish = async () => {
    if (!id) {
      message.error('请先保存流程')
      return
    }
    try {
      await api.publishDefinition(id)
      message.success('发布成功')
    } catch (error) {
      message.error('发布失败')
    }
  }

  const handleBack = () => {
    navigate('/designer')
  }

  const handleDeleteNode = () => {
    if (selectedNode) {
      const nodeId = selectedNode.id
      if (nodeId === 'start' || nodeId === 'end') {
        message.warning('开始节点和结束节点不可删除')
        return
      }
      setNodes((nds) => nds.filter((n) => n.id !== nodeId))
      setEdges((eds) => eds.filter((e) => e.source !== nodeId && e.target !== nodeId))
      setSelectedNode(null)
      message.success('节点已删除')
    }
  }

  return (
    <div style={{ height: 'calc(100vh - 112px)', display: 'flex', flexDirection: 'column' }}>
      <div
        style={{
          padding: '12px 24px',
          background: '#fff',
          borderBottom: '1px solid #f0f0f0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Space size="middle">
          <Button icon={<ArrowLeftOutlined />} onClick={handleBack}>
            返回
          </Button>
          {editingName ? (
            <Input
              value={processName}
              onChange={(e) => setProcessName(e.target.value)}
              onBlur={() => setEditingName(false)}
              onPressEnter={() => setEditingName(false)}
              autoFocus
              style={{ width: 240 }}
            />
          ) : (
            <span
              onClick={() => setEditingName(true)}
              style={{
                fontSize: 16,
                fontWeight: 600,
                cursor: 'pointer',
                padding: '4px 8px',
                borderRadius: 4,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#f5f5f5'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'transparent'
              }}
            >
              {processName}
            </span>
          )}
        </Space>
        <Space>
          <Button icon={<SaveOutlined />} onClick={handleSave}>
            保存
          </Button>
          <Button type="primary" icon={<PlayCircleOutlined />} onClick={handlePublish}>
            发布
          </Button>
        </Space>
      </div>

      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        <div
          style={{
            width: 240,
            background: '#fafafa',
            borderRight: '1px solid #f0f0f0',
            overflowY: 'auto',
          }}
        >
          <NodePalette />
        </div>

        <div style={{ flex: 1, position: 'relative' }}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onDrop={onDrop}
            onDragOver={onDragOver}
            onNodeClick={onNodeClick}
            onPaneClick={onPaneClick}
            nodeTypes={nodeTypes}
            fitView
            style={{ background: '#fff' }}
          >
            <Background variant={BackgroundVariant.Dots} gap={16} size={1} />
            <Controls />
            <MiniMap
              nodeColor={(node) => {
                const colors: Record<string, string> = {
                  start: '#52c41a',
                  end: '#ff4d4f',
                  approval: '#1890ff',
                  notification: '#722ed1',
                  condition: '#fa8c16',
                }
                return colors[node.type || ''] || '#ccc'
              }}
              style={{ background: '#fff', border: '1px solid #f0f0f0' }}
            />
          </ReactFlow>
        </div>

        <div
          style={{
            width: 320,
            background: '#fafafa',
            borderLeft: '1px solid #f0f0f0',
            overflowY: 'auto',
          }}
        >
          <NodeConfigPanel
            node={selectedNodeData}
            onUpdate={handleNodeUpdate}
            users={users}
          />
          {selectedNodeData && selectedNodeData.id !== 'start' && selectedNodeData.id !== 'end' && (
            <div style={{ padding: 16 }}>
              <Button
                danger
                icon={<DeleteOutlined />}
                onClick={handleDeleteNode}
                block
              >
                删除节点
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

const Designer: React.FC = () => (
  <ReactFlowProvider>
    <DesignerCanvas />
  </ReactFlowProvider>
)

export default Designer
