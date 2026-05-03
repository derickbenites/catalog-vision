import express from 'express';
import multer from 'multer';
import type { Collection, MongoClient } from 'mongodb';
import type { ProductDoc } from './settings.js';
import type { MatchSettings } from './settings.js';
import { parseAndValidateMatchSettings } from './matchSettingsValidation.js';
import { runMatchPipeline } from './orchestrator.js';
import { pingMongo } from './mongo.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 12 * 1024 * 1024 },
});

const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);

function readGoogleAiApiKey(req: express.Request): string | undefined {
  return (
    req.header('x-google-api-key')?.trim() ||
    req.header('x-gemini-api-key')?.trim()
  );
}

export function createApiRouter(deps: {
  mongoClient: MongoClient;
  collection: Collection<ProductDoc>;
}) {
  const router = express.Router();

  router.get('/health', async (_req, res) => {
    const mongoOk = await pingMongo(deps.mongoClient);
    res.json({ ok: true, mongo: mongoOk ? 'up' : 'down' });
  });

  router.post('/match', upload.single('image'), async (req, res) => {
    try {
      const apiKey = readGoogleAiApiKey(req);
      if (!apiKey) {
        res.status(401).json({
          error: {
            code: 'missing_api_key',
            message: 'Send X-Google-Api-Key or X-Gemini-Api-Key (Google AI Studio key).',
          },
        });
        return;
      }

      const file = req.file;
      if (!file || !file.buffer?.length) {
        res.status(400).json({ error: { code: 'missing_image', message: 'Multipart field `image` is required.' } });
        return;
      }

      const mimeType = file.mimetype || 'application/octet-stream';
      if (!ALLOWED_MIME.has(mimeType)) {
        res.status(400).json({
          error: { code: 'unsupported_mime', message: `Allowed types: ${[...ALLOWED_MIME].join(', ')}` },
        });
        return;
      }

      let partial: Partial<MatchSettings> = {};
      const rawSettings = req.body?.settings;
      if (typeof rawSettings === 'string' && rawSettings.trim()) {
        try {
          partial = JSON.parse(rawSettings) as Partial<MatchSettings>;
        } catch {
          res.status(400).json({ error: { code: 'invalid_settings', message: '`settings` must be JSON string.' } });
          return;
        }
      }

      const validated = parseAndValidateMatchSettings(partial);
      if (!validated.ok) {
        res.status(400).json({
          error: {
            code: 'invalid_settings',
            message: validated.message,
            issues: validated.issues,
          },
        });
        return;
      }
      const settings = validated.settings;

      const prompt =
        typeof req.body?.prompt === 'string' && req.body.prompt.trim().length ? req.body.prompt : undefined;

      const body = await runMatchPipeline({
        apiKey,
        mongoCollection: deps.collection,
        imageBuffer: file.buffer,
        mimeType,
        userPrompt: prompt,
        settings,
      });

      res.json(body);
    } catch (err) {
      console.error('[match]', err instanceof Error ? err.message : String(err));
      const msg = err instanceof Error ? err.message : 'Unexpected error';
      const lower = msg.toLowerCase();
      const isModelNotFound =
        lower.includes('not found') &&
        lower.includes('models/') &&
        (lower.includes('generatecontent') || lower.includes('[404') || lower.includes('404'));

      const http =
        lower.includes('401') ||
        lower.includes('incorrect api key') ||
        lower.includes('invalid api key') ||
        lower.includes('api_key_invalid') ||
        lower.includes('permission_denied') ||
        lower.includes('request had invalid authentication credentials')
          ? 401
        : lower.includes('429') ||
            lower.includes('resource exhausted') ||
            lower.includes('too many requests')
          ? 429
        : isModelNotFound
          ? 400
          : 502;

      let code = 'match_failed';
      let clientMessage = msg;
      if (http === 429) {
        code = 'gemini_rate_limit';
        if (lower.includes('quota') || lower.includes('free_tier') || lower.includes('billing')) {
          clientMessage =
            'Gemini quota or rate limit (often free-tier limits per model). Retry after the suggested delay, enable billing in Google AI Studio if needed, or under /admin try another model id such as gemini-2.5-flash-lite.';
        }
      } else if (http === 400 && isModelNotFound) {
        code = 'gemini_model_not_found';
        clientMessage =
          'Gemini model id is unknown or not supported for generateContent (older names like gemini-1.5-flash often return 404). In /admin set visionModel and rerankModel to a current stable id such as gemini-2.5-flash or gemini-2.5-flash-lite — see https://ai.google.dev/gemini-api/docs/models';
      }

      res.status(http).json({
        error: {
          code,
          message: clientMessage,
        },
      });
    }
  });

  return router;
}
