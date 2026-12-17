function withoutTrailingSlash(url: string): string {
  let end = url.length;
  while (end > 0 && url[end - 1] === "/") end -= 1;
  return url.slice(0, end);
}

export const API_URL = withoutTrailingSlash(
  process.env.NEXT_PUBLIC_API_URL ??
    "https://tonelens-api-dileep.azurewebsites.net",
);

export const MAX_TEXT_CHARS = 1000;
export const MAX_BATCH_TEXTS = 200;

export type Sentiment = "negative" | "neutral" | "positive";

export interface WordScore {
  word: string;
  score: number;
}

export type Language = "hi" | "en" | "other";

export interface WordLanguage {
  word: string;
  lang: Language;
}

export interface Cue {
  word: string;
  effect: "positive" | "negative";
}

export interface ClauseSentiment {
  text: string;

  aspect: string;
  label: Sentiment;

  score: number;

  model_polarity: number;
  cues: Cue[];
}

export interface AnalyzeResult {
  label: Sentiment;

  model_label?: Sentiment;

  overall_source?: "model" | "parts" | "words";

  overall_cues?: Cue[];

  confidence: number;
  probabilities: Record<Sentiment, number>;
  low_confidence: boolean;
  cleaned_text: string;
  words: WordScore[];

  languages?: WordLanguage[];

  cmi?: number;
  switches?: number;

  clauses?: ClauseSentiment[];

  mixed?: boolean;
  time_ms: number;
}

export interface BatchItem {
  text: string;
  label: Sentiment | null;
  confidence: number | null;
}

export interface BatchResult {
  items: BatchItem[];
  counts: Record<Sentiment, number>;
  time_ms: number;
}

export class ApiError extends Error {}

async function post<T>(
  path: string,
  body: unknown,
  signal?: AbortSignal,
): Promise<T> {
  const timeout = AbortSignal.timeout(60_000);
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError")
      throw error;
    if (error instanceof DOMException && error.name === "TimeoutError") {
      throw new ApiError(
        "The server took too long to answer. Please try again.",
      );
    }
    throw new ApiError(
      "Could not reach the ToneLens server. Check your connection and try again.",
    );
  }
  if (!response.ok) {
    const detail = await readDetail(response);
    throw new ApiError(
      detail ?? `The server returned an error (${response.status}).`,
    );
  }
  return (await response.json()) as T;
}

async function readDetail(response: Response): Promise<string | null> {
  try {
    const data: unknown = await response.json();
    if (data && typeof data === "object" && "detail" in data) {
      const detail = (data as { detail: unknown }).detail;
      if (typeof detail === "string") return detail;
      if (Array.isArray(detail))
        return "The text could not be accepted. Keep it under 1,000 characters.";
    }
  } catch {}
  return null;
}

export function analyzeText(
  text: string,
  signal?: AbortSignal,
): Promise<AnalyzeResult> {
  return post<AnalyzeResult>(
    "/analyze",
    { text: text.slice(0, MAX_TEXT_CHARS), explain: true },
    signal,
  );
}

export function analyzeBatch(
  texts: string[],
  signal?: AbortSignal,
): Promise<BatchResult> {
  const clean = texts
    .slice(0, MAX_BATCH_TEXTS)
    .map((t) => t.slice(0, MAX_TEXT_CHARS));
  return post<BatchResult>("/analyze/batch", { texts: clean }, signal);
}

export const SENTIMENT_META: Record<
  Sentiment,
  { title: string; hint: string }
> = {
  negative: {
    title: "Negative",
    hint: "The text expresses a complaint or dissatisfaction.",
  },
  neutral: {
    title: "Neutral",
    hint: "The text is factual or has no clear opinion.",
  },
  positive: {
    title: "Positive",
    hint: "The text expresses praise or satisfaction.",
  },
};

export const SENTIMENT_ORDER: Sentiment[] = ["positive", "neutral", "negative"];

export const LANGUAGE_META: Record<Language, { title: string; short: string }> =
  {
    hi: { title: "Hindi", short: "HI" },
    en: { title: "English", short: "EN" },
    other: { title: "Other", short: "··" },
  };
