import React, { useState, useEffect } from 'react'
import { Table, Button, Space, message } from 'antd'
import { EyeOutlined, CheckCircleOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import dayjs from 'dayjs'
import ApprovalModal from './ApprovalModal'
import * as api from '../../api'
import type { Task } from '../../types'

const TodoList: React.FC = () => {
  const navigate = useNavigate()
  const [data, setData] = useState<Task[]>([])
  const [loading, setLoading] = useState(false)
  const [approvalOpen, setApprovalOpen] = useState(false)
  const [currentTask, setCurrentTask] = useState<Task | null>(null)

  const assignee = 'user1'

  const fetchTodoList = async () => {
    try {
      setLoading(true)
      const tasks = await api.fetchTasks({ assignee, status: 'pending' })
      setData(tasks)
    } catch (error) {
      message.error('加载待办列表失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTodoList()
  }, [])

  const handleProcess = (record: Task) => {
    setCurrentTask(record)
    setApprovalOpen(true)
  }

  const handleViewDetail = (record: Task) => {
    navigate(`/instance/${record.instanceId}`)
  }

  const handleApprovalSubmit = async (comment: string, result: 'approve' | 'reject') => {
    if (!currentTask) return
    try {
      if (result === 'approve') {
        await api.approveTask(currentTask.id, { userId: assignee, comment })
      } else {
        await api.rejectTask(currentTask.id, { userId: assignee, comment })
      }
      message.success(`已${result === 'approve' ? '同意' : '驳回'}：${currentTask.definitionName || currentTask.nodeName}`)
      setApprovalOpen(false)
      setCurrentTask(null)
      fetchTodoList()
    } catch (error) {
      message.error('操作失败')
    }
  }

  const columns = [
    {
      title: '流程名称',
      dataIndex: 'definitionName',
      key: 'definitionName',
      width: 200,
    },
    {
      title: '节点名称',
      dataIndex: 'nodeName',
      key: 'nodeName',
      width: 150,
    },
    {
      title: '摘要信息',
      key: 'summary',
      ellipsis: true,
      render: (_: unknown, record: Task) => {
        const bd = record.businessData || {}
        return Object.entries(bd).map(([k, v]) => `${k}: ${typeof v === 'object' ? JSON.stringify(v) : v}`).join(', ') || '-'
      },
    },
    {
      title: '发起人',
      key: 'initiator',
      width: 100,
      render: () => '-',
    },
    {
      title: '发起时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 180,
      render: (text: string) => dayjs(text).format('YYYY-MM-DD HH:mm:ss'),
    },
    {
      title: '操作',
      key: 'action',
      width: 160,
      fixed: 'right' as const,
      render: (_: unknown, record: Task) => (
        <Space size="small">
          <Button
            type="primary"
            size="small"
            icon={<CheckCircleOutlined />}
            onClick={(e) => {
              e.stopPropagation()
              handleProcess(record)
            }}
          >
            处理
          </Button>
          <Button
            size="small"
            icon={<EyeOutlined />}
            onClick={(e) => {
              e.stopPropagation()
              handleViewDetail(record)
            }}
          >
            详情
          </Button>
        </Space>
      ),
    },
  ]

  return (
    <>
      <Table
        rowKey="id"
        loading={loading}
        columns={columns}
        dataSource={data}
        scroll={{ x: 900 }}
        onRow={(record) => ({
          onClick: () => handleViewDetail(record),
          style: { cursor: 'pointer' },
        })}
        pagination={{
          pageSize: 10,
          showSizeChanger: true,
          showTotal: (total) => `共 ${total} 条待办`,
        }}
      />
      <ApprovalModal
        open={approvalOpen}
        taskInfo={currentTask}
        onCancel={() => setApprovalOpen(false)}
        onSubmit={handleApprovalSubmit}
      />
    </>
  )
}

export default TodoList
