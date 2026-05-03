import cors from 'cors';
import express from 'express';
import multer from 'multer';
import type { Collection, MongoClient } from 'mongodb';
import type { ProductDoc } from './settings.js';
import { createApiRouter } from './routes.js';

export function createApp(deps: { mongoClient: MongoClient; collection: Collection<ProductDoc> }) {
  const app = express();
  const corsOrigin = process.env.CORS_ORIGIN;
  app.use(
    cors({
      origin: corsOrigin === '*' ? true : (corsOrigin ?? ['http://localhost:5173', 'http://127.0.0.1:5173']),
    }),
  );

  app.use('/api', createApiRouter(deps));

  app.use((err: unknown, _req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        res.status(400).json({
          error: {
            code: 'file_too_large',
            message: 'Image exceeds maximum upload size (12 MB).',
          },
        });
        return;
      }
      res.status(400).json({
        error: { code: 'upload_error', message: 'Multipart upload rejected.' },
      });
      return;
    }
    next(err);
  });

  app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error('[api]', err instanceof Error ? err.message : err);
    if (res.headersSent) return;
    res.status(500).json({ error: { code: 'internal_error', message: 'Unexpected server error.' } });
  });

  return app;
}
