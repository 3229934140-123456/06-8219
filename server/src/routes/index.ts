import { Router } from 'express';
import usersRouter from './users';
import definitionsRouter from './definitions';
import instancesRouter from './instances';
import tasksRouter from './tasks';

const router = Router();

router.use('/users', usersRouter);
router.use('/definitions', definitionsRouter);
router.use('/instances', instancesRouter);
router.use('/tasks', tasksRouter);

export default router;
