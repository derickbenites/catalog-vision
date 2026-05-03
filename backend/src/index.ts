import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { createApp } from './app.js';
import { connectMongo, logProductIndexes } from './mongo.js';

const backendRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
dotenv.config({ path: path.join(backendRoot, '.env') });

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error('Missing MONGODB_URI');
  process.exit(1);
}

const port = Number(process.env.PORT ?? 3001);

const { client, collection } = await connectMongo(uri);
await logProductIndexes(collection);

const app = createApp({ mongoClient: client, collection });

app.listen(port, () => {
  console.info(`[server] listening on http://localhost:${port}`);
});
