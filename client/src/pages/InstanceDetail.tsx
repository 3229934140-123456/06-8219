import React, { useState, useEffect } from 'react';
import {
  Card,
  Tag,
  Button,
  Space,
  Typography,
  Row,
  Col,
  Timeline,
  Descriptions,
  Input,
  Modal,
  Empty,
  Divider,
} from 'antd';
import {
  PauseOutlined,
  PlayCircleOutlined,
  StopOutlined,
  CheckOutlined,
  CloseOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { useParams } from 'react-router-dom';
import InstanceProgress from '../components/instance/InstanceProgress';
import * as api from '../api';
import type {
  ProcessInstance,
  ProcessDefinition,
  Task,
  InstanceStatus,
} from '../types';

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;

const statusConfig: Record<InstanceStatus, { color: string; label: string }> = {
  running: { color: 'blue', label: '运行中' },
  suspended: { color: 'orange', label: '已挂起' },
  completed: { color: 'green', label: '已完成' },
  terminated: { color: 'red', label: '已终止' },
};

const InstanceDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [comment, setComment] = useState('');
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [instance, setInstance] = useState<ProcessInstance | null>(null);
  const [definition, setDefinition] = useState<ProcessDefinition | null>(null);
  const [pendingTasks, setPendingTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (id) {
      loadData();
    }
  }, [id]);

  const loadData = async () => {
    try {
      setLoading(true);
      const inst = await api.fetchInstance(id!);
      setInstance(inst);
      if (inst.definitionId) {
        const def = await api.fetchDefinition(inst.definitionId);
        setDefinition(def);
      }
      const tasks = await api.fetchTasks({ status: 'pending' });
      setPendingTasks(tasks.filter(t => t.instanceId === id));
    } catch (error) {
      console.error('加载数据失败', error);
    } finally {
      setLoading(false);
    }
  };

  const userNameMap: Record<string, string> = {
    'user1': '张三',
    'user2': '李四',
    'user3': '王五',
    system: '系统',
  };

  const handleSuspend = () => Modal.confirm({
    title: '确认挂起',
    content: '确定要挂起该流程实例吗？',
    onOk: async () => {
      try {
        await api.suspendInstance(id!);
        Modal.success({ content: '挂起成功' });
        loadData();
      } catch (error) {
        Modal.error({ content: '挂起失败' });
      }
    }
  });

  const handleResume = () => Modal.confirm({
    title: '确认恢复',
    content: '确定要恢复该流程实例吗？',
    onOk: async () => {
      try {
        await api.resumeInstance(id!);
        Modal.success({ content: '恢复成功' });
        loadData();
      } catch (error) {
        Modal.error({ content: '恢复失败' });
      }
    }
  });

  const handleTerminate = () => Modal.confirm({
    title: '确认终止',
    content: '确定要终止该流程实例吗？此操作不可恢复。',
    okButtonProps: { danger: true },
    onOk: async () => {
      try {
        await api.terminateInstance(id!, { userId: 'user1' });
        Modal.success({ content: '终止成功' });
        loadData();
      } catch (error) {
        Modal.error({ content: '终止失败' });
      }
    }
  });

  const handleApprove = () => Modal.confirm({
    title: '确认同意',
    content: '确定同意该审批？',
    onOk: async () => {
      const currentTask = pendingTasks[0];
      if (currentTask) {
        try {
          await api.approveTask(currentTask.id, { userId: 'user1', comment });
          Modal.success({ content: '审批通过' });
          setComment('');
          loadData();
        } catch (error) {
          Modal.error({ content: '审批失败' });
        }
      }
    }
  });

  const handleReject = () => setRejectModalOpen(true);

  const handleConfirmReject = async () => {
    const currentTask = pendingTasks[0];
    if (currentTask) {
      try {
        await api.rejectTask(currentTask.id, { userId: 'user1', comment: rejectReason });
        Modal.success({ content: '已驳回' });
        setRejectModalOpen(false);
        setRejectReason('');
        loadData();
      } catch (error) {
        Modal.error({ content: '驳回失败' });
      }
    }
  };

  const renderStatusAction = () => {
    if (!instance) return null;
    const status = instance.status;
    if (status === 'running') {
      return (
        <Space>
          <Button icon={<PauseOutlined />} onClick={handleSuspend}>挂起</Button>
          <Button danger icon={<StopOutlined />} onClick={handleTerminate}>终止</Button>
        </Space>
      );
    }
    if (status === 'suspended') {
      return (
        <Space>
          <Button type="primary" icon={<PlayCircleOutlined />} onClick={handleResume}>恢复</Button>
          <Button danger icon={<StopOutlined />} onClick={handleTerminate}>终止</Button>
        </Space>
      );
    }
    return null;
  };

  const renderTimelineColor = (result: string) => {
    switch (result) {
      case 'approved':
      case 'completed':
      case 'sent':
        return 'green';
      case 'rejected':
      case 'failed':
        return 'red';
      case 'pending':
        return 'blue';
      default:
        return 'gray';
    }
  };

  const renderResultLabel = (result: string) => {
    switch (result) {
      case 'approved': return <Tag color="green">通过</Tag>;
      case 'rejected': return <Tag color="red">拒绝</Tag>;
      case 'completed': return <Tag color="green">完成</Tag>;
      case 'pending': return <Tag color="blue">待处理</Tag>;
      case 'sent': return <Tag color="green">已发送</Tag>;
      case 'failed': return <Tag color="red">失败</Tag>;
      default: return <Tag>{result}</Tag>;
    }
  };

  const renderBusinessData = () => {
    if (!instance) return <Empty description="无数据" />;
    const data = instance.businessData;
    const entries = Object.entries(data || {});
    if (entries.length === 0) return <Empty description="无业务数据" />;
    return (
      <Descriptions column={1} bordered size="small">
        {entries.map(([key, value]) => (
          <Descriptions.Item key={key} label={key}>
            {typeof value === 'object' ? JSON.stringify(value) : String(value)}
          </Descriptions.Item>
        ))}
      </Descriptions>
    );
  };

  if (!instance || !definition) {
    return <Card loading={loading} />;
  }

  const logs = instance.logs || [];
  const pendingTask = pendingTasks[0] || null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <Card>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <Space direction="vertical" size={8}>
              <Space>
                <Title level={3} style={{ margin: 0 }}>{instance.definitionName}</Title>
                <Tag color={statusConfig[instance.status].color} style={{ fontSize: 14, padding: '2px 12px' }}>
                  {statusConfig[instance.status].label}
                </Tag>
              </Space>
              <Space size="large">
                <Text type="secondary">
                  发起人：<Text strong>{userNameMap[instance.startedBy] || instance.startedBy}</Text>
                </Text>
                <Text type="secondary">
                  发起时间：<Text strong>{dayjs(instance.startedAt).format('YYYY-MM-DD HH:mm:ss')}</Text>
                </Text>
                {instance.endedAt && (
                  <Text type="secondary">
                    结束时间：<Text strong>{dayjs(instance.endedAt).format('YYYY-MM-DD HH:mm:ss')}</Text>
                  </Text>
                )}
                <Text type="secondary">
                  实例ID：<Text code>{instance.id}</Text>
                </Text>
              </Space>
            </Space>
          </div>
          <div>{renderStatusAction()}</div>
        </div>
      </Card>

      <Row gutter={16}>
        <Col xs={24} lg={14}>
          <Card title="流程进度" style={{ height: '100%', minHeight: 500 }}>
            <InstanceProgress
              nodes={definition.nodes}
              edges={definition.edges}
              currentNodeIds={instance.currentNodeIds}
              logs={logs}
            />
          </Card>
        </Col>
        <Col xs={24} lg={10}>
          <Space direction="vertical" size={16} style={{ width: '100%' }}>
            <Card title="业务数据" size="small">
              {renderBusinessData()}
            </Card>

            {pendingTask && (
              <Card
                title="待办审批"
                size="small"
                extra={<Tag color="blue">{pendingTask.nodeName}</Tag>}
              >
                <Space direction="vertical" size={12} style={{ width: '100%' }}>
                  <div>
                    <Text type="secondary" style={{ display: 'block', marginBottom: 4 }}>审批意见</Text>
                    <TextArea
                      rows={3}
                      value={comment}
                      onChange={e => setComment(e.target.value)}
                      placeholder="请输入审批意见（可选）"
                    />
                  </div>
                  <Space>
                    <Button type="primary" icon={<CheckOutlined />} onClick={handleApprove}>同意</Button>
                    <Button danger icon={<CloseOutlined />} onClick={handleReject}>驳回</Button>
                  </Space>
                </Space>
              </Card>
            )}
          </Space>
        </Col>
      </Row>

      <Card title="流程日志">
        <Timeline
          mode="left"
          items={logs.map(log => ({
            color: renderTimelineColor(log.result),
            label: dayjs(log.timestamp).format('YYYY-MM-DD HH:mm:ss'),
            children: (
              <Space direction="vertical" size={4}>
                <Space>
                  <Text strong>{log.nodeName}</Text>
                  {renderResultLabel(log.result)}
                </Space>
                <Paragraph style={{ margin: 0 }}>
                  <Text type="secondary">操作人：</Text>
                  <Text>{userNameMap[log.operator] || log.operator}</Text>
                  <Divider type="vertical" />
                  <Text type="secondary">动作：</Text>
                  <Text>{log.action}</Text>
                </Paragraph>
                {log.comment && (
                  <Paragraph style={{ margin: 0 }} type="secondary">
                    备注：{log.comment}
                  </Paragraph>
                )}
              </Space>
            ),
          }))}
        />
      </Card>

      <Modal
        title="驳回审批"
        open={rejectModalOpen}
        onOk={handleConfirmReject}
        onCancel={() => setRejectModalOpen(false)}
        okButtonProps={{ danger: true }}
        okText="确认驳回"
      >
        <Space direction="vertical" size={12} style={{ width: '100%' }}>
          <Text type="secondary">请输入驳回原因：</Text>
          <TextArea
            rows={4}
            value={rejectReason}
            onChange={e => setRejectReason(e.target.value)}
            placeholder="请填写驳回原因..."
          />
        </Space>
      </Modal>
    </div>
  );
};

export default InstanceDetail;
