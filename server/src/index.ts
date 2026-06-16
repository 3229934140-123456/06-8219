import express from 'express';
import cors from 'cors';
import { Router } from 'express';
import apiRoutes from './routes';

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

const apiRouter = Router();

apiRouter.get('/health', (req, res) => {
  res.json({ code: 0, data: { status: 'ok' }, message: 'Server is running' });
});

apiRouter.use('/', apiRoutes);

app.use('/api', apiRouter);

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

export default app;
