import { GoogleGenerativeAI } from '@google/generative-ai';
import type { MatchSettings, ProductDoc, Understanding } from './settings.js';

function parseJsonContent(raw: string): unknown {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)```$/i);
  const inner = fenced ? fenced[1].trim() : trimmed;
  return JSON.parse(inner);
}

function visionModel(genAI: GoogleGenerativeAI, settings: MatchSettings) {
  return genAI.getGenerativeModel({
    model: settings.visionModel,
    generationConfig: {
      temperature: settings.visionTemperature,
      responseMimeType: 'application/json',
    },
  });
}

function rerankModelFn(genAI: GoogleGenerativeAI, settings: MatchSettings) {
  return genAI.getGenerativeModel({
    model: settings.rerankModel,
    generationConfig: {
      temperature: settings.rerankTemperature,
      responseMimeType: 'application/json',
    },
  });
}

function responseText(result: Awaited<ReturnType<ReturnType<GoogleGenerativeAI['getGenerativeModel']>['generateContent']>>): string {
  const text = result.response.text();
  if (!text?.trim()) {
    throw new Error('Gemini returned an empty response (check safety filters or prompts).');
  }
  return text;
}

export async function extractUnderstanding(args: {
  apiKey: string;
  base64Image: string;
  mimeType: string;
  userPrompt?: string;
  settings: MatchSettings;
}): Promise<Understanding> {
  const { apiKey, base64Image, mimeType, userPrompt, settings } = args;

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = visionModel(genAI, settings);

  const instruction =
    'You analyze furniture photos for catalog search. Respond ONLY with compact JSON matching keys: summary (string), categoryGuess (string), typeGuess (string), keywords (array of short lowercase tokens).';

  const textHint =
    userPrompt?.trim().length ?
      `User steering text (may be empty otherwise):\n${userPrompt.trim()}`
    : 'No extra user steering text.';

  const promptText = `${instruction}\n\n${textHint}\nDescribe the visible furniture.`;

  const result = await model.generateContent([
    { text: promptText },
    {
      inlineData: {
        mimeType,
        data: base64Image,
      },
    },
  ]);

  const parsed = parseJsonContent(responseText(result)) as Record<string, unknown>;
  const keywordsRaw = parsed.keywords;
  const keywords = Array.isArray(keywordsRaw) ? keywordsRaw.map((k) => String(k)) : [];

  return {
    summary: String(parsed.summary ?? ''),
    categoryGuess: String(parsed.categoryGuess ?? ''),
    typeGuess: String(parsed.typeGuess ?? ''),
    keywords,
  };
}

export async function rerankProducts(args: {
  apiKey: string;
  understanding: Understanding;
  userPrompt?: string;
  candidates: ProductDoc[];
  settings: MatchSettings;
}): Promise<{ orderedIds: string[]; reasons: Record<string, string> }> {
  const { apiKey, understanding, userPrompt, candidates, settings } = args;

  if (candidates.length === 0) return { orderedIds: [], reasons: {} };

  const lines = candidates.map((p, idx) => {
    const desc = (p.description ?? '').slice(0, 280).replace(/\s+/g, ' ');
    return `${idx + 1}. id=${p._id.toString()} | ${p.title}\n   ${desc}`;
  });

  const steer = userPrompt?.trim() ? `User steering:\n${userPrompt.trim()}\n\n` : '';

  const prompt =
    `You rerank catalog furniture candidates by relevance to an image-derived summary and optional user steering.\n` +
    `Return ONLY JSON with orderedIds (array of Mongo ids as strings, best-first, deduped) length <= requested topK, ` +
    `and reasons object mapping id -> short rationale.\n\n` +
    `${steer}Image-derived summary:\n${understanding.summary}\nKeywords: ${understanding.keywords.join(', ')}\n\n` +
    `Candidates:\n${lines.join('\n')}\n\nReturn at most ${settings.outputTopK} ids.`;

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = rerankModelFn(genAI, settings);
  const result = await model.generateContent(prompt);

  const parsed = parseJsonContent(responseText(result)) as {
    orderedIds?: unknown;
    reasons?: unknown;
  };

  const orderedIds = Array.isArray(parsed.orderedIds) ? parsed.orderedIds.map((id) => String(id)) : [];
  const reasonsRaw =
    parsed.reasons && typeof parsed.reasons === 'object' ? (parsed.reasons as Record<string, unknown>) : {};
  const reasons: Record<string, string> = {};
  for (const [k, v] of Object.entries(reasonsRaw)) {
    reasons[k] = String(v ?? '');
  }

  return { orderedIds, reasons };
}
