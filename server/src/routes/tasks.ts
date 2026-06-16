import { Router, Request, Response } from 'express';
import {
  getTasks,
  completeTask,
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
    const { assignee, status } = req.query;
    const filter: { assignee?: string; status?: string } = {};
    if (assignee) {
      filter.assignee = assignee as string;
    }
    if (status) {
      filter.status = status as string;
    }
    const tasks = getTasks(filter);
    res.json(success(tasks));
  } catch (e: any) {
    res.json(error(e.message || '获取任务列表失败'));
  }
});

router.post('/:id/approve', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { userId, comment } = req.body;
    if (!userId) {
      res.json(error('缺少必要参数: userId'));
      return;
    }
    const task = completeTask(id, userId, 'approve', comment);
    res.json(success(task, '审批通过'));
  } catch (e: any) {
    res.json(error(e.message || '审批失败'));
  }
});

router.post('/:id/reject', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { userId, comment } = req.body;
    if (!userId) {
      res.json(error('缺少必要参数: userId'));
      return;
    }
    const task = completeTask(id, userId, 'reject', comment);
    res.json(success(task, '审批驳回'));
  } catch (e: any) {
    res.json(error(e.message || '驳回失败'));
  }
});

export default router;
