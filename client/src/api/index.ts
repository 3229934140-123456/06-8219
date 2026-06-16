import client from './client';
import type {
  User,
  ProcessDefinition,
  ProcessInstance,
  Task,
} from '../types';

export const fetchUsers = (): Promise<User[]> => {
  return client.get('/users');
};

export const fetchDefinitions = (): Promise<ProcessDefinition[]> => {
  return client.get('/definitions');
};

export const fetchDefinition = (id: string): Promise<ProcessDefinition> => {
  return client.get(`/definitions/${id}`);
};

export const createDefinition = (data: {
  name: string;
  description?: string;
  nodes: any[];
  edges?: any[];
  startNodeId: string;
  formSchema?: Record<string, unknown>;
  createdBy: string;
}): Promise<ProcessDefinition> => {
  return client.post('/definitions', data);
};

export const updateDefinition = (
  id: string,
  data: Partial<{
    name: string;
    description: string;
    nodes: any[];
    edges: any[];
    startNodeId: string;
    formSchema: Record<string, unknown>;
  }>
): Promise<ProcessDefinition> => {
  return client.put(`/definitions/${id}`, data);
};

export const publishDefinition = (id: string): Promise<ProcessDefinition> => {
  return client.post(`/definitions/${id}/publish`);
};

export const deleteDefinition = (id: string): Promise<void> => {
  return client.delete(`/definitions/${id}`);
};

export const fetchInstances = (params?: {
  startedBy?: string;
}): Promise<ProcessInstance[]> => {
  return client.get('/instances', { params });
};

export const fetchInstance = (id: string): Promise<ProcessInstance> => {
  return client.get(`/instances/${id}`);
};

export const createInstance = (data: {
  definitionId: string;
  businessData: Record<string, unknown>;
  startedBy: string;
}): Promise<ProcessInstance> => {
  return client.post('/instances', data);
};

export const suspendInstance = (id: string): Promise<ProcessInstance> => {
  return client.post(`/instances/${id}/suspend`);
};

export const resumeInstance = (id: string): Promise<ProcessInstance> => {
  return client.post(`/instances/${id}/resume`);
};

export const terminateInstance = (
  id: string,
  data: { userId: string }
): Promise<ProcessInstance> => {
  return client.post(`/instances/${id}/terminate`, data);
};

export const fetchTasks = (params?: {
  assignee?: string;
  status?: string;
}): Promise<Task[]> => {
  return client.get('/tasks', { params });
};

export const approveTask = (
  id: string,
  data: { userId: string; comment?: string }
): Promise<Task> => {
  return client.post(`/tasks/${id}/approve`, data);
};

export const rejectTask = (
  id: string,
  data: { userId: string; comment?: string }
): Promise<Task> => {
  return client.post(`/tasks/${id}/reject`, data);
};
