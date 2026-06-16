import { Router, Request, Response } from 'express';
import {
  getInstances,
  getInstanceById,
  createInstance,
  suspendInstance,
  resumeInstance,
  terminateInstance,
} from '../services/workflow';

const router = Router();

function success(data: any, message = 'success') {
  return { code: 0, data, message };
}

function error(message: string, code = -1) {
  return { code, data: null, message };
}

router.get('/', (req: Request, res: Response) => {
  try {
    const { startedBy } = req.query;
    const filter: { startedBy?: string } = {};
    if (startedBy) {
      filter.startedBy = startedBy as string;
    }
    const instances = getInstances(filter);
    res.json(success(instances));
  } catch (e: any) {
    res.json(error(e.message || '获取流程实例列表失败'));
  }
});

router.get('/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const instance = getInstanceById(id);
    if (!instance) {
      res.json(error('流程实例不存在', 404));
      return;
    }
    res.json(success(instance));
  } catch (e: any) {
    res.json(error(e.message || '获取流程实例详情失败'));
  }
});

router.post('/', (req: Request, res: Response) => {
  try {
    const { definitionId, businessData, startedBy } = req.body;
    if (!definitionId || !businessData || !startedBy) {
      res.json(error('缺少必要参数'));
      return;
    }
    const instance = createInstance(definitionId, businessData, startedBy);
    res.json(success(instance, '创建成功'));
  } catch (e: any) {
    res.json(error(e.message || '创建流程实例失败'));
  }
});

router.post('/:id/suspend', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const instance = suspendInstance(id);
    if (!instance) {
      res.json(error('流程实例不存在或状态不允许挂起', 404));
      return;
    }
    res.json(success(instance, '挂起成功'));
  } catch (e: any) {
    res.json(error(e.message || '挂起流程实例失败'));
  }
});

router.post('/:id/resume', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const instance = resumeInstance(id);
    if (!instance) {
      res.json(error('流程实例不存在或状态不允许恢复', 404));
      return;
    }
    res.json(success(instance, '恢复成功'));
  } catch (e: any) {
    res.json(error(e.message || '恢复流程实例失败'));
  }
});

router.post('/:id/terminate', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { userId } = req.body;
    const instance = terminateInstance(id, userId);
    if (!instance) {
      res.json(error('流程实例不存在或状态不允许终止', 404));
      return;
    }
    res.json(success(instance, '终止成功'));
  } catch (e: any) {
    res.json(error(e.message || '终止流程实例失败'));
  }
});

export default router;
