import express from 'express';
import cors from 'cors';
import shipRoutes from './routes/shipRoutes.js';
import mediaRoutes from './routes/mediaRoutes.js';

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', message: 'AzureLaneWiki backend is running' });
});

app.use('/api/ships', shipRoutes);
app.use('/api/media', mediaRoutes);

app.use((err, _req, res, _next) => {
  console.error('[Backend Error]', err);
  const status = err.statusCode || 500;
  res.status(status).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

export default app;
