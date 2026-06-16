import { Router, Request, Response } from 'express';
import { getUsers } from '../services/workflow';

const router = Router();

function success(data: any, message = 'success') {
  return { code: 0, data, message };
}

function error(message: string, code = -1) {
  return { code, data: null, message };
}

router.get('/', (req: Request, res: Response) => {
  try {
    const users = getUsers();
    res.json(success(users));
  } catch (e: any) {
    res.json(error(e.message || '获取用户列表失败'));
  }
});

export default router;
