export type UserRole = 'admin' | 'manager' | 'employee';

export type ProcessStatus = 'draft' | 'published';

export type InstanceStatus = 'running' | 'suspended' | 'completed' | 'terminated';

export type TaskStatus = 'pending' | 'approved' | 'rejected';

export type ApprovalType = 'all' | 'any';

export type NodeType = 'start' | 'end' | 'approval' | 'notification' | 'condition';

export interface User {
  id: string;
  name: string;
  role: UserRole;
}

export interface Position {
  x: number;
  y: number;
}

export interface BaseNodeConfig {
  [key: string]: unknown;
}

export interface ApprovalConfig extends BaseNodeConfig {
  assignees: string[];
  approvalType: ApprovalType;
}

export interface NotificationConfig extends BaseNodeConfig {
  recipients: string[];
  content: string;
}

export interface ConditionConfig extends BaseNodeConfig {
  expression: string;
  trueBranch?: string;
  falseBranch?: string;
}

export type NodeConfig = ApprovalConfig | NotificationConfig | ConditionConfig | BaseNodeConfig;

export interface WorkflowNode {
  id: string;
  type: NodeType;
  position: Position;
  data: {
    label: string;
    config?: NodeConfig;
  };
}

export interface WorkflowEdge {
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
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  status: ProcessStatus;
  version: number;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProcessInstance {
  id: string;
  definitionId: string;
  definitionName: string;
  businessData: Record<string, unknown>;
  status: InstanceStatus;
  currentNodeIds: string[];
  startedBy: string;
  startedAt: string;
  endedAt?: string;
  logs?: ProcessLog[];
}

export interface Task {
  id: string;
  instanceId: string;
  nodeId: string;
  nodeName: string;
  assignees: string[];
  approvalType: ApprovalType;
  status: TaskStatus;
  results: Record<string, unknown>;
  createdAt: string;
  completedAt?: string;
  businessData?: Record<string, unknown>;
  definitionName?: string;
}

export interface ProcessLog {
  id: string;
  instanceId: string;
  nodeId: string;
  nodeName: string;
  operator: string;
  action: string;
  result: string;
  comment?: string;
  timestamp: string;
}
