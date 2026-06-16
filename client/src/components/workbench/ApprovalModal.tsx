import React, { useState, useEffect } from 'react'
import { Modal, Form, Input, Descriptions, Button, Space, message } from 'antd'
import { CheckOutlined, CloseOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import type { Task } from '../../types'

interface ApprovalModalProps {
  open: boolean
  taskInfo: Task | null
  onCancel: () => void
  onSubmit: (comment: string, result: 'approve' | 'reject') => void
}

const ApprovalModal: React.FC<ApprovalModalProps> = ({ open, taskInfo, onCancel, onSubmit }) => {
  const [form] = Form.useForm()
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (open) {
      form.resetFields()
    }
  }, [open, form])

  const handleSubmit = async (result: 'approve' | 'reject') => {
    try {
      const values = await form.validateFields()
      setSubmitting(true)
      onSubmit(values.comment || '', result)
      setSubmitting(false)
      form.resetFields()
    } catch {
      message.warning('请填写审批意见')
    }
  }

  const getSummary = (task: Task) => {
    const bd = task.businessData || {}
    const entries = Object.entries(bd)
    if (entries.length === 0) return '-'
    return entries.map(([k, v]) => `${k}: ${typeof v === 'object' ? JSON.stringify(v) : v}`).join(', ')
  }

  return (
    <Modal
      title="审批处理"
      open={open}
      onCancel={onCancel}
      width={600}
      destroyOnHidden
      footer={null}
    >
      {taskInfo && (
        <>
          <Descriptions column={1} bordered size="small" style={{ marginBottom: 16 }}>
            <Descriptions.Item label="流程名称">{taskInfo.definitionName || '-'}</Descriptions.Item>
            <Descriptions.Item label="节点名称">{taskInfo.nodeName}</Descriptions.Item>
            <Descriptions.Item label="发起人">-</Descriptions.Item>
            <Descriptions.Item label="发起时间">
              {dayjs(taskInfo.createdAt).format('YYYY-MM-DD HH:mm:ss')}
            </Descriptions.Item>
            <Descriptions.Item label="摘要信息">{getSummary(taskInfo)}</Descriptions.Item>
          </Descriptions>

          <Form form={form} layout="vertical">
            <Form.Item
              name="comment"
              label="审批意见"
              rules={[{ required: true, message: '请填写审批意见' }]}
            >
              <Input.TextArea
                rows={4}
                placeholder="请输入审批意见..."
                maxLength={500}
                showCount
              />
            </Form.Item>
          </Form>

          <div style={{ textAlign: 'right', marginTop: 16 }}>
            <Space>
              <Button onClick={onCancel}>取消</Button>
              <Button
                danger
                icon={<CloseOutlined />}
                loading={submitting}
                onClick={() => handleSubmit('reject')}
              >
                驳回
              </Button>
              <Button
                type="primary"
                icon={<CheckOutlined />}
                loading={submitting}
                onClick={() => handleSubmit('approve')}
              >
                同意
              </Button>
            </Space>
          </div>
        </>
      )}
    </Modal>
  )
}

export default ApprovalModal
