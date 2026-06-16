import React, { useState, useEffect } from 'react'
import { Table, Button, Tag, Space, Popconfirm, message } from 'antd'
import { EyeOutlined, PauseCircleOutlined, PlayCircleOutlined, StopOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import dayjs from 'dayjs'
import * as api from '../../api'
import type { ProcessInstance, InstanceStatus } from '../../types'

const statusConfig: Record<InstanceStatus, { color: string; text: string }> = {
  running: { color: 'blue', text: '运行中' },
  suspended: { color: 'orange', text: '已挂起' },
  completed: { color: 'green', text: '已完成' },
  terminated: { color: 'default', text: '已终止' },
}

const MyInstances: React.FC = () => {
  const navigate = useNavigate()
  const [data, setData] = useState<ProcessInstance[]>([])
  const [loading, setLoading] = useState(false)

  const startedBy = 'user1'

  const fetchMyInstances = async () => {
    try {
      setLoading(true)
      const instances = await api.fetchInstances({ startedBy })
      setData(instances)
    } catch (error) {
      message.error('加载我的流程失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchMyInstances()
  }, [])

  const handleViewDetail = (record: ProcessInstance) => {
    navigate(`/instance/${record.id}`)
  }

  const handleSuspend = async (record: ProcessInstance) => {
    try {
      await api.suspendInstance(record.id)
      message.success(`已挂起流程：${record.definitionName}`)
      fetchMyInstances()
    } catch (error) {
      message.error('挂起失败')
    }
  }

  const handleResume = async (record: ProcessInstance) => {
    try {
      await api.resumeInstance(record.id)
      message.success(`已恢复流程：${record.definitionName}`)
      fetchMyInstances()
    } catch (error) {
      message.error('恢复失败')
    }
  }

  const handleTerminate = async (record: ProcessInstance) => {
    try {
      await api.terminateInstance(record.id, { userId: startedBy })
      message.success(`已终止流程：${record.definitionName}`)
      fetchMyInstances()
    } catch (error) {
      message.error('终止失败')
    }
  }

  const renderActions = (_: unknown, record: ProcessInstance) => {
    const actions: React.ReactNode[] = [
      <Button
        key="view"
        size="small"
        icon={<EyeOutlined />}
        onClick={(e) => {
          e.stopPropagation()
          handleViewDetail(record)
        }}
      >
        详情
      </Button>,
    ]

    if (record.status === 'running') {
      actions.push(
        <Popconfirm
          key="suspend"
          title="确定要挂起该流程吗？"
          onConfirm={(e) => {
            e?.stopPropagation()
            handleSuspend(record)
          }}
          onCancel={(e) => e?.stopPropagation()}
        >
          <Button
            size="small"
            icon={<PauseCircleOutlined />}
            onClick={(e) => e.stopPropagation()}
          >
            挂起
          </Button>
        </Popconfirm>
      )
    }

    if (record.status === 'suspended') {
      actions.push(
        <Popconfirm
          key="resume"
          title="确定要恢复该流程吗？"
          onConfirm={(e) => {
            e?.stopPropagation()
            handleResume(record)
          }}
          onCancel={(e) => e?.stopPropagation()}
        >
          <Button
            size="small"
            type="primary"
            icon={<PlayCircleOutlined />}
            onClick={(e) => e.stopPropagation()}
          >
            恢复
          </Button>
        </Popconfirm>
      )
    }

    if (record.status === 'running' || record.status === 'suspended') {
      actions.push(
        <Popconfirm
          key="terminate"
          title="确定要终止该流程吗？此操作不可撤销。"
          okButtonProps={{ danger: true }}
          onConfirm={(e) => {
            e?.stopPropagation()
            handleTerminate(record)
          }}
          onCancel={(e) => e?.stopPropagation()}
        >
          <Button
            size="small"
            danger
            icon={<StopOutlined />}
            onClick={(e) => e.stopPropagation()}
          >
            终止
          </Button>
        </Popconfirm>
      )
    }

    return <Space size="small" wrap>{actions}</Space>
  }

  const columns = [
    {
      title: '流程名称',
      dataIndex: 'definitionName',
      key: 'definitionName',
      width: 200,
    },
    {
      title: '当前节点',
      key: 'currentNode',
      width: 150,
      render: (_: unknown, record: ProcessInstance) => {
        return record.currentNodeIds?.length ? record.currentNodeIds.join(', ') : '-'
      },
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: InstanceStatus) => (
        <Tag color={statusConfig[status].color}>{statusConfig[status].text}</Tag>
      ),
    },
    {
      title: '发起时间',
      dataIndex: 'startedAt',
      key: 'startedAt',
      width: 180,
      render: (text: string) => dayjs(text).format('YYYY-MM-DD HH:mm:ss'),
    },
    {
      title: '操作',
      key: 'action',
      width: 280,
      fixed: 'right' as const,
      render: renderActions,
    },
  ]

  return (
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
        showTotal: (total) => `共 ${total} 条流程`,
      }}
    />
  )
}

export default MyInstances
