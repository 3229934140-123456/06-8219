import React, { useState, useEffect } from 'react'
import {
  Table,
  Button,
  Tag,
  Space,
  Modal,
  Form,
  Input,
  Popconfirm,
  message,
} from 'antd'
import {
  PlusOutlined,
  EditOutlined,
  PlayCircleOutlined,
  DeleteOutlined,
} from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import type { ColumnsType } from 'antd/es/table'
import dayjs from 'dayjs'
import * as api from '../api'
import type { ProcessDefinition } from '../types'

const DesignerList: React.FC = () => {
  const navigate = useNavigate()
  const [data, setData] = useState<ProcessDefinition[]>([])
  const [loading, setLoading] = useState(false)
  const [modalVisible, setModalVisible] = useState(false)
  const [form] = Form.useForm()

  useEffect(() => {
    loadDefinitions()
  }, [])

  const loadDefinitions = async () => {
    try {
      setLoading(true)
      const res = await api.fetchDefinitions()
      setData(res)
    } catch (error) {
      message.error('加载流程列表失败')
    } finally {
      setLoading(false)
    }
  }

  const columns: ColumnsType<ProcessDefinition> = [
    {
      title: '流程名称',
      dataIndex: 'name',
      key: 'name',
      width: 200,
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: 'draft' | 'published') => (
        <Tag color={status === 'published' ? 'green' : 'orange'}>
          {status === 'published' ? '已发布' : '草稿'}
        </Tag>
      ),
    },
    {
      title: '版本',
      dataIndex: 'version',
      key: 'version',
      width: 80,
      render: (version: number) => `v${version}`,
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 180,
      render: (date: string) => dayjs(date).format('YYYY-MM-DD HH:mm:ss'),
    },
    {
      title: '操作',
      key: 'action',
      width: 220,
      render: (_, record) => (
        <Space size="middle">
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record.id)}
          >
            编辑
          </Button>
          {record.status === 'draft' && (
            <Button
              type="link"
              icon={<PlayCircleOutlined />}
              onClick={() => handlePublish(record.id)}
            >
              发布
            </Button>
          )}
          <Popconfirm
            title="确定要删除该流程吗？"
            onConfirm={() => handleDelete(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="link" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  const handleEdit = (id: string) => {
    navigate(`/designer/${id}`)
  }

  const handlePublish = async (id: string) => {
    try {
      await api.publishDefinition(id)
      message.success('发布成功')
      loadDefinitions()
    } catch (error) {
      message.error('发布失败')
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await api.deleteDefinition(id)
      message.success('删除成功')
      loadDefinitions()
    } catch (error) {
      message.error('删除失败')
    }
  }

  const handleCreate = () => {
    setModalVisible(true)
    form.resetFields()
  }

  const handleModalOk = async () => {
    try {
      const values = await form.validateFields()
      const newProcess = await api.createDefinition({
        name: values.name,
        description: values.description,
        nodes: [
          { id: 'start', type: 'start', position: { x: 100, y: 200 }, data: { label: '开始' } },
          { id: 'end', type: 'end', position: { x: 600, y: 200 }, data: { label: '结束' } },
        ],
        edges: [],
        createdBy: 'user1',
        startNodeId: 'start',
      })
      setModalVisible(false)
      message.success('创建成功')
      navigate(`/designer/${newProcess.id}`)
    } catch (error) {
      console.log(error)
      message.error('创建失败')
    }
  }

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'flex-end' }}>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
          新建流程
        </Button>
      </div>
      <Table
        columns={columns}
        dataSource={data}
        rowKey="id"
        loading={loading}
        pagination={{ pageSize: 10 }}
      />
      <Modal
        title="新建流程"
        open={modalVisible}
        onOk={handleModalOk}
        onCancel={() => setModalVisible(false)}
        okText="确定"
        cancelText="取消"
        destroyOnHidden
      >
        <Form form={form} layout="vertical" style={{ marginTop: 24 }}>
          <Form.Item
            name="name"
            label="流程名称"
            rules={[{ required: true, message: '请输入流程名称' }]}
          >
            <Input placeholder="请输入流程名称" maxLength={50} />
          </Form.Item>
          <Form.Item name="description" label="流程描述">
            <Input.TextArea
              placeholder="请输入流程描述"
              rows={3}
              maxLength={200}
              showCount
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default DesignerList
