import React, { useState, useEffect } from 'react'
import { Table, Button, Tag } from 'antd'
import { EyeOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import dayjs from 'dayjs'
import * as api from '../../api'
import type { Task } from '../../types'

const DoneList: React.FC = () => {
  const navigate = useNavigate()
  const [data, setData] = useState<Task[]>([])
  const [loading, setLoading] = useState(false)

  const assignee = 'user1'

  const fetchDoneList = async () => {
    try {
      setLoading(true)
      const tasks = await api.fetchTasks({ assignee, status: undefined })
      setData(tasks.filter(t => t.status !== 'pending'))
    } catch (error) {
      console.error('加载已办列表失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDoneList()
  }, [])

  const handleViewDetail = (record: Task) => {
    navigate(`/instance/${record.instanceId}`)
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
      title: '发起人',
      key: 'initiator',
      width: 100,
      render: () => '-',
    },
    {
      title: '处理时间',
      dataIndex: 'completedAt',
      key: 'completedAt',
      width: 180,
      render: (text: string) => text ? dayjs(text).format('YYYY-MM-DD HH:mm:ss') : '-',
    },
    {
      title: '处理结果',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => (
        <Tag color={status === 'approved' ? 'green' : 'red'}>
          {status === 'approved' ? '通过' : '驳回'}
        </Tag>
      ),
    },
    {
      title: '审批意见',
      key: 'comment',
      ellipsis: true,
      render: (_: unknown, record: Task) => {
        const results = record.results || {}
        const r = results[assignee] as any
        return r?.comment || '-'
      },
    },
    {
      title: '操作',
      key: 'action',
      width: 120,
      fixed: 'right' as const,
      render: (_: unknown, record: Task) => (
        <Button
          size="small"
          icon={<EyeOutlined />}
          onClick={() => handleViewDetail(record)}
        >
          查看详情
        </Button>
      ),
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
        showTotal: (total) => `共 ${total} 条已办`,
      }}
    />
  )
}

export default DoneList
