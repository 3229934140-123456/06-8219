import { Router, Request, Response } from 'express';
import {
  getDefinitions,
  getDefinitionById,
  createDefinition,
  updateDefinition,
  publishDefinition,
  deleteDefinition,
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
    const definitions = getDefinitions();
    res.json(success(definitions));
  } catch (e: any) {
    res.json(error(e.message || '获取流程定义列表失败'));
  }
});

router.get('/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const definition = getDefinitionById(id);
    if (!definition) {
      res.json(error('流程定义不存在', 404));
      return;
    }
    res.json(success(definition));
  } catch (e: any) {
    res.json(error(e.message || '获取流程定义详情失败'));
  }
});

router.post('/', (req: Request, res: Response) => {
  try {
    const { name, description, nodes, edges, createdBy } = req.body;
    if (!name || !nodes || !edges || !createdBy) {
      res.json(error('缺少必要参数'));
      return;
    }
    const definition = createDefinition({
      name,
      description: description || '',
      nodes,
      edges,
      createdBy,
    });
    res.json(success(definition, '创建成功'));
  } catch (e: any) {
    res.json(error(e.message || '创建流程定义失败'));
  }
});

router.put('/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const definition = updateDefinition(id, req.body);
    if (!definition) {
      res.json(error('流程定义不存在', 404));
      return;
    }
    res.json(success(definition, '更新成功'));
  } catch (e: any) {
    res.json(error(e.message || '更新流程定义失败'));
  }
});

router.post('/:id/publish', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const definition = publishDefinition(id);
    if (!definition) {
      res.json(error('流程定义不存在', 404));
      return;
    }
    res.json(success(definition, '发布成功'));
  } catch (e: any) {
    res.json(error(e.message || '发布流程定义失败'));
  }
});

router.delete('/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const deleted = deleteDefinition(id);
    if (!deleted) {
      res.json(error('流程定义不存在', 404));
      return;
    }
    res.json(success(null, '删除成功'));
  } catch (e: any) {
    res.json(error(e.message || '删除流程定义失败'));
  }
});

export default router;
