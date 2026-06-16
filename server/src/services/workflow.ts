import { v4 as uuidv4 } from 'uuid';

export interface Position {
  x: number;
  y: number;
}

export interface ApprovalConfig {
  approvers: string[];
  approvalType: 'all' | 'any';
}

export interface NotificationConfig {
  recipients: string[];
  content: string;
}

export interface ConditionConfig {
  expression: string;
}

export type NodeType = 'start' | 'end' | 'approval' | 'notification' | 'condition';

export interface Node {
  id: string;
  type: NodeType;
  position: Position;
  data: {
    label: string;
    config?: ApprovalConfig | NotificationConfig | ConditionConfig;
  };
}

export interface Edge {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string;
  targetHandle?: string;
}

export interface ProcessDefinition {
  id: string;
  name: string;
  description: string;
  nodes: Node[];
  edges: Edge[];
  status: 'draft' | 'published';
  version: number;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProcessLog {
  id: string;
  instanceId: string;
  nodeId: string;
  nodeName: string;
  operator: string;
  action: 'start' | 'enter' | 'approve' | 'reject' | 'complete' | 'suspend' | 'resume' | 'terminate' | 'notification' | 'condition';
  result: string;
  comment?: string;
  timestamp: string;
}

export interface ProcessInstance {
  id: string;
  definitionId: string;
  definitionName: string;
  businessData: any;
  status: 'running' | 'suspended' | 'completed' | 'terminated';
  currentNodeIds: string[];
  startedBy: string;
  startedAt: string;
  endedAt?: string;
  logs: ProcessLog[];
}

export interface TaskResult {
  userId: string;
  action: 'approved' | 'rejected';
  comment?: string;
  timestamp: string;
}

export interface Task {
  id: string;
  instanceId: string;
  nodeId: string;
  nodeName: string;
  assignees: string[];
  approvalType: 'all' | 'any';
  status: 'pending' | 'approved' | 'rejected';
  results: TaskResult[];
  createdAt: string;
  completedAt?: string;
}

export interface User {
  id: string;
  name: string;
  role: string;
}

const users: User[] = [
  { id: 'user1', name: '张三', role: 'admin' },
  { id: 'user2', name: '李四', role: 'manager' },
  { id: 'user3', name: '王五', role: 'employee' },
  { id: 'user4', name: '赵六', role: 'employee' },
];

const definitions: ProcessDefinition[] = [
  {
    id: 'def1',
    name: '请假审批流程',
    description: '员工请假审批流程，根据请假天数走不同审批路径',
    version: 1,
    status: 'published',
    createdBy: 'admin',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    nodes: [
      {
        id: 'node_start',
        type: 'start',
        position: { x: 250, y: 50 },
        data: { label: '开始' },
      },
      {
        id: 'node_condition',
        type: 'condition',
        position: { x: 250, y: 150 },
        data: {
          label: '天数判断',
          config: { expression: 'businessData.days > 3' } as ConditionConfig,
        },
      },
      {
        id: 'node_approval_manager',
        type: 'approval',
        position: { x: 100, y: 250 },
        data: {
          label: '经理审批',
          config: { approvers: ['user2'], approvalType: 'any' } as ApprovalConfig,
        },
      },
      {
        id: 'node_approval_director',
        type: 'approval',
        position: { x: 400, y: 250 },
        data: {
          label: '总监审批',
          config: { approvers: ['user1'], approvalType: 'any' } as ApprovalConfig,
        },
      },
      {
        id: 'node_notification',
        type: 'notification',
        position: { x: 250, y: 350 },
        data: {
          label: '通知申请人',
          config: { recipients: ['$starter'], content: '您的请假申请已处理完成' } as NotificationConfig,
        },
      },
      {
        id: 'node_end',
        type: 'end',
        position: { x: 250, y: 450 },
        data: { label: '结束' },
      },
    ],
    edges: [
      { id: 'e1', source: 'node_start', target: 'node_condition' },
      { id: 'e2', source: 'node_condition', sourceHandle: 'false', target: 'node_approval_manager' },
      { id: 'e3', source: 'node_condition', sourceHandle: 'true', target: 'node_approval_director' },
      { id: 'e4', source: 'node_approval_manager', target: 'node_notification' },
      { id: 'e5', source: 'node_approval_director', target: 'node_notification' },
      { id: 'e6', source: 'node_notification', target: 'node_end' },
    ],
  },
];

const instances: ProcessInstance[] = [];
const tasks: Task[] = [];

function addLog(
  instance: ProcessInstance,
  nodeId: string,
  nodeName: string,
  operator: string,
  action: ProcessLog['action'],
  result: string,
  comment?: string
) {
  const log: ProcessLog = {
    id: uuidv4(),
    instanceId: instance.id,
    nodeId,
    nodeName,
    operator,
    action,
    result,
    comment,
    timestamp: new Date().toISOString(),
  };
  instance.logs.push(log);
}

export function findStartNode(nodes: Node[]): Node | undefined {
  return nodes.find((n) => n.type === 'start');
}

export function getOutgoingEdges(definition: ProcessDefinition, nodeId: string, handle?: string): Edge[] {
  return definition.edges.filter((e) => {
    if (e.source !== nodeId) return false;
    if (handle !== undefined) return e.sourceHandle === handle;
    return true;
  });
}

function evaluateCondition(expression: string, businessData: any): boolean {
  try {
    const fn = new Function('businessData', `return ${expression}`);
    return !!fn(businessData);
  } catch {
    return false;
  }
}

export function processNode(instance: ProcessInstance, nodeId: string) {
  const definition = definitions.find((d) => d.id === instance.definitionId);
  if (!definition) return;

  const node = definition.nodes.find((n) => n.id === nodeId);
  if (!node) return;

  if (!instance.currentNodeIds.includes(nodeId)) {
    instance.currentNodeIds.push(nodeId);
  }

  addLog(instance, nodeId, node.data.label, 'system', 'enter', 'success');

  switch (node.type) {
    case 'start': {
      const outgoingEdges = getOutgoingEdges(definition, nodeId);
      if (outgoingEdges.length > 0) {
        instance.currentNodeIds = instance.currentNodeIds.filter((id) => id !== nodeId);
        moveToNextNode(instance, nodeId);
      }
      break;
    }

    case 'approval': {
      const config = node.data.config as ApprovalConfig | undefined;
      if (config) {
        const task: Task = {
          id: uuidv4(),
          instanceId: instance.id,
          nodeId: node.id,
          nodeName: node.data.label,
          assignees: [...config.approvers],
          approvalType: config.approvalType,
          status: 'pending',
          results: [],
          createdAt: new Date().toISOString(),
        };
        tasks.push(task);
        addLog(instance, nodeId, node.data.label, 'system', 'enter', 'task_created', `审批人: ${config.approvers.join(', ')}`);
      }
      break;
    }

    case 'notification': {
      const config = node.data.config as NotificationConfig | undefined;
      if (config) {
        addLog(instance, nodeId, node.data.label, 'system', 'notification', 'sent', `通知: ${config.content}`);
      }
      instance.currentNodeIds = instance.currentNodeIds.filter((id) => id !== nodeId);
      moveToNextNode(instance, nodeId);
      break;
    }

    case 'condition': {
      const config = node.data.config as ConditionConfig | undefined;
      let conditionResult = false;
      if (config) {
        conditionResult = evaluateCondition(config.expression, instance.businessData);
        addLog(instance, nodeId, node.data.label, 'system', 'condition', conditionResult ? 'true' : 'false', `表达式: ${config.expression}`);
      }
      instance.currentNodeIds = instance.currentNodeIds.filter((id) => id !== nodeId);

      const handle = conditionResult ? 'true' : 'false';
      let edges = getOutgoingEdges(definition, nodeId, handle);
      if (edges.length === 0) {
        edges = getOutgoingEdges(definition, nodeId);
      }
      if (edges.length > 0) {
        const edgeIndex = conditionResult ? 0 : Math.min(1, edges.length - 1);
        const targetEdge = edges[edgeIndex] || edges[0];
        if (targetEdge) {
          processNode(instance, targetEdge.target);
        }
      }
      break;
    }

    case 'end': {
      instance.status = 'completed';
      instance.endedAt = new Date().toISOString();
      instance.currentNodeIds = instance.currentNodeIds.filter((id) => id !== nodeId);
      addLog(instance, nodeId, node.data.label, 'system', 'complete', 'success');
      break;
    }
  }
}

export function moveToNextNode(instance: ProcessInstance, fromNodeId: string) {
  const definition = definitions.find((d) => d.id === instance.definitionId);
  if (!definition) return;

  const outgoingEdges = getOutgoingEdges(definition, fromNodeId);
  for (const edge of outgoingEdges) {
    processNode(instance, edge.target);
  }
}

export function createInstance(definitionId: string, businessData: any, startedBy: string): ProcessInstance {
  const definition = definitions.find((d) => d.id === definitionId);
  if (!definition) {
    throw new Error('流程定义不存在');
  }
  if (definition.status !== 'published') {
    throw new Error('流程定义未发布');
  }

  const startNode = findStartNode(definition.nodes);
  if (!startNode) {
    throw new Error('流程定义缺少开始节点');
  }

  const instance: ProcessInstance = {
    id: uuidv4(),
    definitionId: definition.id,
    definitionName: definition.name,
    businessData,
    status: 'running',
    currentNodeIds: [],
    startedBy,
    startedAt: new Date().toISOString(),
    logs: [],
  };

  instances.push(instance);
  addLog(instance, startNode.id, startNode.data.label, startedBy, 'start', 'success', '流程启动');
  processNode(instance, startNode.id);

  return instance;
}

export function completeTask(taskId: string, userId: string, action: 'approve' | 'reject', comment?: string): Task {
  const task = tasks.find((t) => t.id === taskId);
  if (!task) {
    throw new Error('任务不存在');
  }
  if (task.status !== 'pending') {
    throw new Error('任务已处理');
  }
  if (!task.assignees.includes(userId)) {
    throw new Error('无权处理该任务');
  }
  if (task.results.some((r) => r.userId === userId)) {
    throw new Error('该用户已处理过此任务');
  }

  const result: TaskResult = {
    userId,
    action: action === 'approve' ? 'approved' : 'rejected',
    comment,
    timestamp: new Date().toISOString(),
  };
  task.results.push(result);

  const instance = instances.find((i) => i.id === task.instanceId);
  if (!instance) {
    throw new Error('流程实例不存在');
  }

  const definition = definitions.find((d) => d.id === instance.definitionId);
  if (!definition) {
    throw new Error('流程定义不存在');
  }

  const node = definition.nodes.find((n) => n.id === task.nodeId);

  addLog(
    instance,
    task.nodeId,
    task.nodeName,
    userId,
    action === 'approve' ? 'approve' : 'reject',
    result.action,
    comment
  );

  if (action === 'reject') {
    task.status = 'rejected';
    task.completedAt = new Date().toISOString();
    instance.status = 'terminated';
    instance.endedAt = new Date().toISOString();
    instance.currentNodeIds = instance.currentNodeIds.filter((id) => id !== task.nodeId);
    addLog(instance, task.nodeId, task.nodeName, userId, 'terminate', 'rejected', '流程被驳回终止');
    return task;
  }

  let shouldMove = false;
  if (task.approvalType === 'any') {
    shouldMove = true;
  } else {
    const approvedCount = task.results.filter((r) => r.action === 'approved').length;
    shouldMove = approvedCount >= task.assignees.length;
  }

  if (shouldMove) {
    task.status = 'approved';
    task.completedAt = new Date().toISOString();
    instance.currentNodeIds = instance.currentNodeIds.filter((id) => id !== task.nodeId);
    moveToNextNode(instance, task.nodeId);
  }

  return task;
}

export function getUsers(): User[] {
  return users;
}

export function getUserById(id: string): User | undefined {
  return users.find((u) => u.id === id);
}

export function getDefinitions(): ProcessDefinition[] {
  return definitions;
}

export function getDefinitionById(id: string): ProcessDefinition | undefined {
  return definitions.find((d) => d.id === id);
}

export function createDefinition(data: {
  name: string;
  description?: string;
  nodes: Node[];
  edges: Edge[];
  createdBy: string;
}): ProcessDefinition {
  const definition: ProcessDefinition = {
    id: uuidv4(),
    name: data.name,
    description: data.description || '',
    nodes: data.nodes,
    edges: data.edges,
    status: 'draft',
    version: 1,
    createdBy: data.createdBy,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  definitions.push(definition);
  return definition;
}

export function updateDefinition(id: string, data: Partial<ProcessDefinition>): ProcessDefinition | undefined {
  const definition = definitions.find((d) => d.id === id);
  if (!definition) return undefined;

  Object.assign(definition, data, {
    version: definition.version + 1,
    updatedAt: new Date().toISOString(),
  });
  return definition;
}

export function publishDefinition(id: string): ProcessDefinition | undefined {
  const definition = definitions.find((d) => d.id === id);
  if (!definition) return undefined;

  definition.status = 'published';
  definition.updatedAt = new Date().toISOString();
  return definition;
}

export function deleteDefinition(id: string): boolean {
  const index = definitions.findIndex((d) => d.id === id);
  if (index === -1) return false;
  definitions.splice(index, 1);
  return true;
}

export function getInstances(filter?: { startedBy?: string }): ProcessInstance[] {
  let result = [...instances];
  if (filter?.startedBy) {
    result = result.filter((i) => i.startedBy === filter.startedBy);
  }
  return result;
}

export function getInstanceById(id: string): ProcessInstance | undefined {
  return instances.find((i) => i.id === id);
}

export function suspendInstance(id: string): ProcessInstance | undefined {
  const instance = instances.find((i) => i.id === id);
  if (!instance || instance.status !== 'running') return undefined;

  instance.status = 'suspended';
  for (const nodeId of instance.currentNodeIds) {
    const definition = definitions.find((d) => d.id === instance.definitionId);
    const node = definition?.nodes.find((n) => n.id === nodeId);
    addLog(instance, nodeId, node?.data.label || '', 'system', 'suspend', 'success');
  }
  return instance;
}

export function resumeInstance(id: string): ProcessInstance | undefined {
  const instance = instances.find((i) => i.id === id);
  if (!instance || instance.status !== 'suspended') return undefined;

  instance.status = 'running';
  for (const nodeId of instance.currentNodeIds) {
    const definition = definitions.find((d) => d.id === instance.definitionId);
    const node = definition?.nodes.find((n) => n.id === nodeId);
    addLog(instance, nodeId, node?.data.label || '', 'system', 'resume', 'success');
  }
  return instance;
}

export function terminateInstance(id: string, userId?: string): ProcessInstance | undefined {
  const instance = instances.find((i) => i.id === id);
  if (!instance || instance.status === 'completed' || instance.status === 'terminated') return undefined;

  instance.status = 'terminated';
  instance.endedAt = new Date().toISOString();
  for (const nodeId of instance.currentNodeIds) {
    const definition = definitions.find((d) => d.id === instance.definitionId);
    const node = definition?.nodes.find((n) => n.id === nodeId);
    addLog(instance, nodeId, node?.data.label || '', userId || 'system', 'terminate', 'success');
  }
  instance.currentNodeIds = [];
  return instance;
}

export function getTasks(filter?: { assignee?: string; status?: string }): Task[] {
  let result = [...tasks];
  if (filter?.assignee) {
    result = result.filter((t) => t.assignees.includes(filter.assignee!));
  }
  if (filter?.status) {
    result = result.filter((t) => t.status === filter.status);
  }
  return result;
}

export function getTaskById(id: string): Task | undefined {
  return tasks.find((t) => t.id === id);
}
