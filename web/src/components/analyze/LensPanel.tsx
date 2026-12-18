"use client";

import { Check, Copy, Sparkles } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";

import type { Turn } from "@/components/analyze/model";
import {
  displayWord,
  EASE,
  LanguageBar,
  PILL,
  ProbBars,
  SplitBar,
} from "@/components/analyze/parts";
import {
  type AnalyzeResult,
  type BatchResult,
  type WordLanguage,
  SENTIMENT_META,
} from "@/lib/api";
import { EXAMPLES } from "@/lib/site";
import { cn } from "@/lib/utils";

export function LensPanel({
  turn,
  isLatest = true,
  onTry,
  busy,
}: {
  turn?: Turn;
  isLatest?: boolean;
  onTry: (text: string) => void;
  busy: boolean;
}) {
  const showing = turn?.status === "done" && turn.result ? turn : undefined;
  return (
    <aside
      aria-label="Details of the answer in view"
      className="hidden self-start lg:sticky lg:top-24 lg:block"
    >
      <div className="overflow-hidden rounded-[1.5rem] border border-line bg-white shadow-glass">
        <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
          <p className="font-semibold text-ink">The Lens</p>
          <span
            className={cn(
              "rounded-full px-2.5 py-0.5 text-xs font-medium",
              showing ? "bg-positive/10 text-positive" : "bg-page text-muted",
            )}
          >
            {showing
              ? isLatest
                ? "Latest answer"
                : "Answer in view"
              : "Example"}
          </span>
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={showing ? showing.id : "preview"}
            initial={{ opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.3, ease: EASE }}
          >
            {!showing ? (
              <LensPreview onTry={onTry} busy={busy} />
            ) : showing.kind === "text" && showing.result ? (
              <TextDetails result={showing.result} />
            ) : showing.kind === "file" && showing.result ? (
              <FileDetails result={showing.result} />
            ) : null}
          </motion.div>
        </AnimatePresence>
      </div>
    </aside>
  );
}

const SAMPLE_TEXT = EXAMPLES[0];
const SAMPLE_PROBS = { positive: 0.231, neutral: 0.724, negative: 0.045 };
const SAMPLE_PARTS = [
  { aspect: "Product", text: "Product accha hai", label: "positive" as const },
  {
    aspect: "Delivery",
    text: "delivery bahut late thi",
    label: "negative" as const,
  },
];
const SAMPLE_LANGS: WordLanguage[] = [
  ["Product", "en"],
  ["accha", "hi"],
  ["hai", "hi"],
  ["but", "en"],
  ["delivery", "en"],
  ["bahut", "hi"],
  ["late", "en"],
  ["thi", "hi"],
].map(([word, lang]) => ({ word, lang }) as WordLanguage);

function LensPreview({
  onTry,
  busy,
}: {
  onTry: (text: string) => void;
  busy: boolean;
}) {
  return (
    <div className="divide-y divide-line">
      <section className="p-4">
        <p className="text-sm text-muted">
          Here is what a review looks like through the lens
        </p>
        <p className="mt-2 rounded-xl bg-page px-3 py-2 text-[0.95rem] text-ink">
          {SAMPLE_TEXT}
        </p>
      </section>
      <section className="p-4">
        <div className="flex items-baseline justify-between gap-3">
          <InspectorTitle>Mood</InspectorTitle>
          <span
            className={cn(
              "rounded-full px-2 py-0.5 text-xs font-medium",
              PILL.neutral,
            )}
          >
            Mixed, so Neutral
          </span>
        </div>
        <div className="mt-3">
          <ProbBars probabilities={SAMPLE_PROBS} />
        </div>
      </section>
      <section className="p-4">
        <InspectorTitle>Part by Part</InspectorTitle>
        <ul className="mt-2.5 grid gap-2">
          {SAMPLE_PARTS.map((part) => (
            <li
              key={part.aspect}
              className="flex items-center justify-between gap-3 text-sm"
            >
              <span className="min-w-0 truncate text-ink-soft">
                <span className="text-muted">{part.aspect}:</span> {part.text}
              </span>
              <span
                className={cn(
                  "shrink-0 rounded-full px-2 py-0.5 text-xs font-medium",
                  PILL[part.label],
                )}
              >
                {SENTIMENT_META[part.label].title}
              </span>
            </li>
          ))}
        </ul>
      </section>
      <section className="p-4">
        <div className="flex items-baseline justify-between gap-3">
          <InspectorTitle>Language Mix</InspectorTitle>
          <p className="text-xs text-muted tabular-nums">
            CMI <span className="font-semibold text-ink">50</span> ·{" "}
            <span className="font-semibold text-ink">5</span> switches
          </p>
        </div>
        <div className="mt-3">
          <LanguageBar languages={SAMPLE_LANGS} />
        </div>
      </section>
      <section className="bg-page/60 p-4">
        <button
          type="button"
          disabled={busy}
          onClick={() => onTry(SAMPLE_TEXT)}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-700 disabled:opacity-50"
        >
          <Sparkles className="size-4" aria-hidden="true" />
          Try This Example
        </button>
      </section>
    </div>
  );
}

function InspectorTitle({ children }: { children: React.ReactNode }) {
  return <p className="text-sm font-medium text-ink">{children}</p>;
}

export function TextDetails({ result }: { result: AnalyzeResult }) {
  const top = [
    ...new Map(
      result.words.map((w) => [w.word.replace(/[!?.,]+$/u, ""), w]),
    ).entries(),
  ]
    .map(([word, w]) => ({ word, score: w.score }))
    .filter((w) => w.score !== 0)
    .sort((a, b) => Math.abs(b.score) - Math.abs(a.score))
    .slice(0, 5);
  const peak = Math.abs(top[0]?.score ?? 0) || 1;
  const json = JSON.stringify(
    {
      label: result.label,
      confidence: Number(result.confidence.toFixed(4)),
      probabilities: result.probabilities,
      low_confidence: result.low_confidence,
      ...(result.cmi === undefined
        ? {}
        : { cmi: result.cmi, switches: result.switches }),
      cleaned_text: result.cleaned_text,
      time_ms: result.time_ms,
    },
    null,
    2,
  );
  return (
    <div className="flex flex-1 flex-col divide-y divide-line">
      <section className="p-4">
        <div className="flex items-baseline justify-between gap-3">
          <InspectorTitle>Probabilities</InspectorTitle>
          <p className="text-xs text-muted">MuRIL, whole text</p>
        </div>
        <div className="mt-3">
          <ProbBars probabilities={result.probabilities} />
        </div>
      </section>
      {result.languages && result.languages.length > 0 && (
        <section className="p-4">
          <div className="flex items-baseline justify-between gap-3">
            <InspectorTitle>Language Mix</InspectorTitle>
            <p className="text-xs text-muted tabular-nums">
              CMI{" "}
              <span className="font-semibold text-ink">{result.cmi ?? 0}</span>
              {" · "}
              <span className="font-semibold text-ink">
                {result.switches ?? 0}
              </span>{" "}
              switches
            </p>
          </div>
          <div className="mt-3">
            <LanguageBar languages={result.languages} />
          </div>
        </section>
      )}
      {top.length > 0 && (
        <section className="p-4">
          <InspectorTitle>Key Words</InspectorTitle>
          <ul className="mt-2.5 grid gap-1.5">
            {top.map((w, i) => (
              <li
                key={`${w.word}-${i}`}
                className="grid grid-cols-[minmax(0,5.5rem)_1fr_2.75rem] items-center gap-2.5 text-sm"
              >
                <span className="truncate text-ink-soft">
                  {displayWord(w.word)}
                </span>
                <span className="h-1.5 overflow-hidden rounded-full bg-gray-100">
                  <motion.span
                    className="block h-full rounded-full"
                    style={{
                      background:
                        w.score >= 0
                          ? `var(--color-${result.label})`
                          : "var(--color-neutral)",
                    }}
                    initial={{ width: 0 }}
                    animate={{ width: `${(Math.abs(w.score) / peak) * 100}%` }}
                    transition={{
                      duration: 0.8,
                      delay: 0.2 + i * 0.06,
                      ease: EASE,
                    }}
                  />
                </span>
                <span className="text-right text-xs text-muted tabular-nums">
                  {w.score > 0 ? "+" : ""}
                  {(w.score * 100).toFixed(1)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section className="flex-1 p-4">
        <InspectorTitle>Cleaned Text</InspectorTitle>
        <p
          className="mt-1.5 line-clamp-2 font-mono text-sm [overflow-wrap:anywhere] text-ink-soft"
          title={result.cleaned_text}
        >
          {result.cleaned_text}
        </p>
      </section>
      <ApiFooter path="/analyze" timeMs={result.time_ms} json={json} />
    </div>
  );
}

function ApiFooter({
  path,
  timeMs,
  json,
}: {
  path: string;
  timeMs: number;
  json: string;
}) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const id = window.setTimeout(() => setCopied(false), 1600);
    return () => window.clearTimeout(id);
  }, [copied]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(json);
      setCopied(true);
    } catch {}
  }

  return (
    <section className="flex items-center justify-between gap-3 bg-page/60 p-4">
      <p className="flex min-w-0 items-center gap-1.5 text-xs whitespace-nowrap text-muted">
        <span className="font-mono">
          <span className="text-brand-700">POST</span> {path}
        </span>
        <span aria-hidden="true">·</span>
        <span className="tabular-nums">{(timeMs / 1000).toFixed(1)} s</span>
      </p>
      <button
        type="button"
        onClick={() => void copy()}
        className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-xs font-medium text-ink-soft transition-colors hover:border-brand-200 hover:text-brand-700"
      >
        {copied ? (
          <Check className="size-3.5" aria-hidden="true" />
        ) : (
          <Copy className="size-3.5" aria-hidden="true" />
        )}
        {copied ? "Copied" : "Copy JSON"}
      </button>
    </section>
  );
}

export function FileDetails({ result }: { result: BatchResult }) {
  const json = JSON.stringify(
    {
      counts: result.counts,
      rows: result.items.length,
      time_ms: result.time_ms,
    },
    null,
    2,
  );
  return (
    <div className="flex flex-1 flex-col divide-y divide-line">
      <section className="flex-1 p-4">
        <InspectorTitle>Split</InspectorTitle>
        <div className="mt-3">
          <SplitBar counts={result.counts} />
        </div>
      </section>
      <ApiFooter path="/analyze/batch" timeMs={result.time_ms} json={json} />
    </div>
  );
}
