import { MongoClient, type Collection } from 'mongodb';
import type { ProductDoc } from './settings.js';

let client: MongoClient | null = null;

export async function connectMongo(uri: string): Promise<{ client: MongoClient; collection: Collection<ProductDoc> }> {
  if (!client) {
    client = new MongoClient(uri);
    await client.connect();
  }
  const db = client.db();
  const collection = db.collection<ProductDoc>('products');
  return { client, collection };
}

export async function pingMongo(client: MongoClient): Promise<boolean> {
  try {
    await client.db().command({ ping: 1 });
    return true;
  } catch {
    return false;
  }
}

export async function logProductIndexes(collection: Collection<ProductDoc>): Promise<void> {
  const indexes = await collection.indexes();
  const names = indexes.map((i) => i.name).filter(Boolean);
  console.info('[mongo] products indexes:', names.join(', ') || '(none)');
}
