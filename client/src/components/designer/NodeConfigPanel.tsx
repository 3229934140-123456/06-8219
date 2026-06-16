import React, { useState, useEffect } from 'react';
import { Card, Form, Input, Select, Space, Typography, Empty } from 'antd';
import type { Node } from 'reactflow';
import type { User, ApprovalConfig, NotificationConfig, ConditionConfig } from '../../types';

const { Title, Text } = Typography;
const { Option } = Select;
const { TextArea } = Input;

interface NodeConfigPanelProps {
  node: Node | null;
  onUpdate: (nodeId: string, data: any) => void;
  users: User[];
}

const NodeConfigPanel: React.FC<NodeConfigPanelProps> = ({ node, onUpdate, users }) => {
  const [form] = Form.useForm();
  const [roleFilter, setRoleFilter] = useState<string>('all');

  useEffect(() => {
    if (node) {
      const values: Record<string, unknown> = {
        label: node.data?.label,
      };
      if (node.type === 'approval') {
        const config = node.data?.config as ApprovalConfig;
        values.approvalType = config?.approvalType || 'any';
        values.assignees = config?.assignees || [];
      } else if (node.type === 'notification') {
        const config = node.data?.config as NotificationConfig;
        values.recipients = config?.recipients || [];
        values.content = config?.content || '';
      } else if (node.type === 'condition') {
        const config = node.data?.config as ConditionConfig;
        values.expression = config?.expression || '';
      }
      form.setFieldsValue(values);
    } else {
      form.resetFields();
    }
  }, [node, form]);

  const handleValuesChange = (_: Record<string, unknown>, allValues: Record<string, unknown>) => {
    if (!node) return;

    const newData: Record<string, unknown> = {
      label: allValues.label as string,
    };

    if (node.type === 'approval') {
      newData.config = {
        approvalType: allValues.approvalType as 'all' | 'any',
        assignees: allValues.assignees as string[],
      } as ApprovalConfig;
    } else if (node.type === 'notification') {
      newData.config = {
        recipients: allValues.recipients as string[],
        content: allValues.content as string,
      } as NotificationConfig;
    } else if (node.type === 'condition') {
      newData.config = {
        expression: allValues.expression as string,
      } as ConditionConfig;
    }

    onUpdate(node.id, newData);
  };

  const filteredUsers = roleFilter === 'all'
    ? users
    : users.filter(u => u.role === roleFilter);

  const getUserOptions = () => filteredUsers.map(u => (
    <Option key={u.id} value={u.id}>
      {u.name} <Text type="secondary" style={{ fontSize: 12 }}>({u.role})</Text>
    </Option>
  ));

  if (!node) {
    return (
      <Card style={{ height: '100%' }}>
        <Empty description="请从左侧选择节点进行配置" />
      </Card>
    );
  }

  const renderTypeSpecificConfig = () => {
    switch (node.type) {
      case 'approval':
        return (
          <>
            <Form.Item label="审批类型" name="approvalType" rules={[{ required: true, message: '请选择审批类型' }]}>
              <Select>
                <Option value="all">会签（所有人同意）</Option>
                <Option value="any">或签（一人同意）</Option>
              </Select>
            </Form.Item>
            <Form.Item label="按角色筛选">
              <Select
                value={roleFilter}
                onChange={setRoleFilter}
                style={{ width: '100%' }}
                allowClear={false}
              >
                <Option value="all">全部</Option>
                <Option value="admin">管理员</Option>
                <Option value="manager">经理</Option>
                <Option value="employee">员工</Option>
              </Select>
            </Form.Item>
            <Form.Item label="审批人" name="assignees" rules={[{ required: true, message: '请选择审批人' }]}>
              <Select mode="multiple" placeholder="请选择审批人" allowClear showSearch optionFilterProp="children">
                {getUserOptions()}
              </Select>
            </Form.Item>
          </>
        );

      case 'notification':
        return (
          <>
            <Form.Item label="按角色筛选">
              <Select
                value={roleFilter}
                onChange={setRoleFilter}
                style={{ width: '100%' }}
                allowClear={false}
              >
                <Option value="all">全部</Option>
                <Option value="admin">管理员</Option>
                <Option value="manager">经理</Option>
                <Option value="employee">员工</Option>
              </Select>
            </Form.Item>
            <Form.Item label="接收人" name="recipients" rules={[{ required: true, message: '请选择接收人' }]}>
              <Select mode="multiple" placeholder="请选择接收人" allowClear showSearch optionFilterProp="children">
                {getUserOptions()}
              </Select>
            </Form.Item>
            <Form.Item label="通知内容" name="content" rules={[{ required: true, message: '请输入通知内容' }]}>
              <TextArea rows={4} placeholder="请输入通知内容..." />
            </Form.Item>
          </>
        );

      case 'condition':
        return (
          <Form.Item label="条件表达式" name="expression" rules={[{ required: true, message: '请输入条件表达式' }]}>
            <Input placeholder="例如: amount > 1000" />
          </Form.Item>
        );

      case 'start':
      case 'end':
        return (
          <Text type="secondary">
            {node.type === 'start' ? '开始节点：流程入口，无需额外配置' : '结束节点：流程终点，无需额外配置'}
          </Text>
        );

      default:
        return null;
    }
  };

  const nodeTypeLabels: Record<string, string> = {
    start: '开始节点',
    end: '结束节点',
    approval: '审批节点',
    notification: '通知节点',
    condition: '条件节点',
  };

  return (
    <Card
      style={{ height: '100%', overflow: 'auto' }}
      title={
        <Space direction="vertical" size={2}>
          <Title level={5} style={{ margin: 0 }}>{nodeTypeLabels[node.type as string] || '节点配置'}</Title>
          <Text type="secondary" style={{ fontSize: 12 }}>ID: {node.id}</Text>
        </Space>
      }
    >
      <Form
        form={form}
        layout="vertical"
        onValuesChange={handleValuesChange}
        initialValues={{ approvalType: 'any' }}
      >
        <Form.Item label="节点名称" name="label" rules={[{ required: true, message: '请输入节点名称' }]}>
          <Input placeholder="请输入节点名称" />
        </Form.Item>
        {renderTypeSpecificConfig()}
      </Form>
    </Card>
  );
};

export default NodeConfigPanel;
