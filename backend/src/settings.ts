export interface MatchSettings {
  candidateLimit: number;
  outputTopK: number;
  visionModel: string;
  rerankModel: string;
  visionTemperature: number;
  rerankTemperature: number;
  keywordCountForOr: number;
  minCandidatesBeforeFallback: number;
  enableSparseCatalogFallback: boolean;
}

export const defaultMatchSettings: MatchSettings = {
  candidateLimit: 60,
  outputTopK: 10,
  visionModel: 'gemini-2.5-flash',
  rerankModel: 'gemini-2.5-flash',
  visionTemperature: 0.2,
  rerankTemperature: 0.1,
  keywordCountForOr: 5,
  minCandidatesBeforeFallback: 8,
  enableSparseCatalogFallback: true,
};

export interface Understanding {
  summary: string;
  categoryGuess: string;
  typeGuess: string;
  keywords: string[];
}

export interface ProductDoc {
  _id: { toString(): string };
  title: string;
  description: string;
  category: string;
  type: string;
  price: number;
  width: number;
  height: number;
  depth: number;
}

export interface MatchResponseProduct extends Omit<ProductDoc, '_id'> {
  _id: string;
  rationale?: string;
}

export interface MatchResponseBody {
  understanding: Understanding;
  matches: MatchResponseProduct[];
  meta: {
    retrievalTier: 'A' | 'B' | 'C' | 'D';
    candidateCount: number;
    settings: MatchSettings;
  };
}
