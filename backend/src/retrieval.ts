import type { Collection, Filter } from 'mongodb';
import type { MatchSettings, ProductDoc, Understanding } from './settings.js';

export function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalizeKeywords(u: Understanding, settings: MatchSettings): string[] {
  const raw = u.keywords.map((k) => String(k).trim().toLowerCase()).filter((k) => k.length > 1);
  const uniq = [...new Set(raw)];
  return uniq.slice(0, settings.keywordCountForOr);
}

function buildTierA(u: Understanding, settings: MatchSettings): Filter<ProductDoc> | null {
  const kw = normalizeKeywords(u, settings);
  const guesses: Filter<ProductDoc>[] = [];
  if (u.categoryGuess?.trim()) {
    guesses.push({ category: { $regex: escapeRegex(u.categoryGuess.trim()), $options: 'i' } });
  }
  if (u.typeGuess?.trim()) {
    guesses.push({ type: { $regex: escapeRegex(u.typeGuess.trim()), $options: 'i' } });
  }
  if (guesses.length === 0 || kw.length === 0) return null;
  const orKw = kw.flatMap((k) => [
    { title: { $regex: escapeRegex(k), $options: 'i' } },
    { description: { $regex: escapeRegex(k), $options: 'i' } },
  ]);
  return {
    $and: [{ $or: guesses }, { $or: orKw }],
  } as Filter<ProductDoc>;
}

function buildTierBKeywords(keywords: string[]): Filter<ProductDoc> | null {
  if (keywords.length === 0) return null;
  const orFields = keywords.flatMap((k) => [
    { title: { $regex: escapeRegex(k), $options: 'i' } },
    { description: { $regex: escapeRegex(k), $options: 'i' } },
    { category: { $regex: escapeRegex(k), $options: 'i' } },
    { type: { $regex: escapeRegex(k), $options: 'i' } },
  ]);
  return { $or: orFields } as Filter<ProductDoc>;
}

export async function retrieveCandidates(
  collection: Collection<ProductDoc>,
  u: Understanding,
  settings: MatchSettings,
): Promise<{ docs: ProductDoc[]; tier: 'A' | 'B' | 'C' | 'D' }> {
  const limit = Math.max(1, Math.min(settings.candidateLimit, 500));
  const minNeed = Math.max(0, settings.minCandidatesBeforeFallback);

  async function load(filter: Filter<ProductDoc> | null): Promise<ProductDoc[]> {
    if (!filter) return [];
    return collection.find(filter).limit(limit).toArray();
  }

  const tierA = buildTierA(u, settings);
  const docsA = await load(tierA);
  if (tierA && docsA.length >= minNeed) return { docs: docsA, tier: 'A' };

  const kwB = normalizeKeywords(u, settings);
  const filterB = buildTierBKeywords(kwB);
  const docsB = await load(filterB);
  if (docsB.length >= minNeed) return { docs: docsB, tier: 'B' };

  const kwC = kwB.length > 1 ? kwB.slice(1) : kwB.slice(0, 1);
  const filterC = buildTierBKeywords(kwC);
  const docsC = await load(filterC);
  if (docsC.length >= minNeed) return { docs: docsC, tier: 'C' };

  const best =
    docsC.length > 0
      ? ({ docs: docsC, tier: 'C' as const })
      : docsB.length > 0
        ? ({ docs: docsB, tier: 'B' as const })
        : docsA.length > 0
          ? ({ docs: docsA, tier: 'A' as const })
          : ({ docs: [] as ProductDoc[], tier: 'B' as const });

  if (settings.enableSparseCatalogFallback && best.docs.length < minNeed) {
    const fallback = await collection.find({}).limit(limit).toArray();
    return { docs: fallback, tier: 'D' };
  }

  return best;
}
