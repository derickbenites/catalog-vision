import type { Collection } from 'mongodb';
import { extractUnderstanding, rerankProducts } from './llm.js';
import { retrieveCandidates } from './retrieval.js';
import type { MatchResponseBody, MatchSettings, ProductDoc } from './settings.js';

export async function runMatchPipeline(args: {
  apiKey: string;
  mongoCollection: Collection<ProductDoc>;
  imageBuffer: Buffer;
  mimeType: string;
  userPrompt?: string;
  settings: MatchSettings;
}): Promise<MatchResponseBody> {
  const { apiKey, mongoCollection, imageBuffer, mimeType, userPrompt, settings } = args;

  const base64Image = imageBuffer.toString('base64');

  const understanding = await extractUnderstanding({
    apiKey,
    base64Image,
    mimeType,
    userPrompt,
    settings,
  });

  const { docs: candidates, tier } = await retrieveCandidates(mongoCollection, understanding, settings);

  const reranked =
    candidates.length === 0 ?
      { orderedIds: [] as string[], reasons: {} as Record<string, string> }
    : await rerankProducts({
        apiKey,
        understanding,
        userPrompt,
        candidates,
        settings,
      });

  const byId = new Map(candidates.map((p) => [p._id.toString(), p]));
  const orderedUnique = [...new Set(reranked.orderedIds)].filter((id) => byId.has(id));

  const fallbackIds = candidates.map((p) => p._id.toString());
  const finalIds =
    orderedUnique.length > 0 ? orderedUnique.slice(0, settings.outputTopK) : fallbackIds.slice(0, settings.outputTopK);

  const matches = finalIds.map((id) => {
    const p = byId.get(id)!;
    return {
      _id: id,
      title: p.title,
      description: p.description,
      category: p.category,
      type: p.type,
      price: p.price,
      width: p.width,
      height: p.height,
      depth: p.depth,
      rationale: reranked.reasons[id],
    };
  });

  return {
    understanding,
    matches,
    meta: {
      retrievalTier: tier,
      candidateCount: candidates.length,
      settings,
    },
  };
}
