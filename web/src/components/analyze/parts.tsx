"use client";

import { motion } from "motion/react";

import {
  type ClauseSentiment,
  type Language,
  LANGUAGE_META,
  type Sentiment,
  SENTIMENT_META,
  SENTIMENT_ORDER,
  type WordLanguage,
  type WordScore,
} from "@/lib/api";
import { tint } from "@/lib/color";
import { cn } from "@/lib/utils";

export const EASE = [0.2, 0.8, 0.2, 1] as const;

export const PILL: Record<Sentiment, string> = {
  positive: "bg-positive-soft text-positive",
  neutral: "bg-neutral-soft text-neutral",
  negative: "bg-negative-soft text-negative",
};

export function displayWord(word: string): string {
  return word.startsWith("emo_")
    ? `[${word.slice(4).replaceAll("_", " ")}]`
    : word;
}

export function ConfidenceRing({
  value,
  label,
  size = "md",
}: {
  value: number;
  label: Sentiment;
  size?: "md" | "lg";
}) {
  const r = 26;
  const length = 2 * Math.PI * r;
  return (
    <div
      className={cn(
        "relative grid shrink-0 place-items-center",
        size === "lg" ? "size-20" : "size-16",
      )}
    >
      <svg
        viewBox="0 0 64 64"
        className="absolute inset-0 -rotate-90"
        aria-hidden="true"
      >
        <circle
          cx="32"
          cy="32"
          r={r}
          fill="none"
          stroke="var(--color-gray-100)"
          strokeWidth="6"
        />
        <motion.circle
          cx="32"
          cy="32"
          r={r}
          fill="none"
          stroke={`var(--color-${label})`}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={length}
          initial={{ strokeDashoffset: length }}
          animate={{ strokeDashoffset: length * (1 - value) }}
          transition={{ duration: 1.1, ease: EASE }}
        />
      </svg>
      <span className="font-mono text-sm font-medium text-ink tabular-nums">
        {Math.round(value * 100)}%
      </span>
    </div>
  );
}

const STRONG = 0.15;

export function WordChips({
  words,
  label,
}: {
  words: WordScore[];
  label: Sentiment;
}) {
  const peak = Math.max(...words.map((w) => Math.abs(w.score)), 0) || 1;
  return (
    <div className="flex flex-wrap gap-1.5">
      {words.map((w, i) => {
        const strength = Math.min(Math.abs(w.score) / peak, 1);
        const pushes = w.score > 0 && strength > STRONG;
        const against = w.score < 0 && strength > STRONG;
        return (
          <motion.span
            key={`${w.word}-${i}`}
            title={`Effect: ${w.score > 0 ? "+" : ""}${(w.score * 100).toFixed(1)} points`}
            className="rounded-(--radius-chip) border px-2.5 py-1 text-[0.95rem]"
            initial={{
              opacity: 0,
              y: 8,
              backgroundColor: "rgb(255, 255, 255)",
              borderColor: "rgba(29, 29, 31, 0.1)",
            }}
            animate={{
              opacity: 1,
              y: 0,
              backgroundColor: pushes
                ? tint(label, 0.14 + strength * 0.72)
                : "rgb(255, 255, 255)",
              borderColor: pushes
                ? "rgba(29, 29, 31, 0)"
                : "rgba(29, 29, 31, 0.1)",
              color:
                pushes && strength > 0.6
                  ? "#ffffff"
                  : against
                    ? "#8a8a92"
                    : "#1d1d1f",
            }}
            style={{ textDecoration: against ? "line-through" : "none" }}
            transition={{ delay: 0.2 + i * 0.05, duration: 0.4 }}
          >
            {displayWord(w.word)}
          </motion.span>
        );
      })}
    </div>
  );
}

export function ProbBars({
  probabilities,
}: {
  probabilities: Record<Sentiment, number>;
}) {
  return (
    <div>
      <div className="flex h-2 gap-0.5 overflow-hidden rounded-full">
        {SENTIMENT_ORDER.map((s, i) => (
          <motion.span
            key={s}
            style={{ background: `var(--color-${s})` }}
            initial={{ flexGrow: 0.001 }}
            animate={{ flexGrow: probabilities[s] || 0.001 }}
            transition={{ duration: 0.8, delay: 0.15 + i * 0.08, ease: EASE }}
          />
        ))}
      </div>
      <ul className="mt-3 grid grid-cols-3 gap-2">
        {SENTIMENT_ORDER.map((s) => (
          <li key={s} className="min-w-0">
            <p className="flex items-center gap-1.5 text-xs text-muted">
              <i
                className="size-2 shrink-0 rounded-full"
                style={{ background: `var(--color-${s})` }}
              />
              {SENTIMENT_META[s].title}
            </p>
            <p className="mt-0.5 text-base font-semibold text-ink tabular-nums">
              {(probabilities[s] * 100).toFixed(1)}%
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SplitBar({ counts }: { counts: Record<Sentiment, number> }) {
  const total = SENTIMENT_ORDER.reduce((sum, s) => sum + counts[s], 0) || 1;
  return (
    <div>
      <div className="flex h-2.5 gap-0.5 overflow-hidden rounded-full">
        {SENTIMENT_ORDER.map((s, i) => (
          <motion.span
            key={s}
            style={{ background: `var(--color-${s})` }}
            initial={{ flexGrow: 0.001 }}
            animate={{ flexGrow: counts[s] || 0.001 }}
            transition={{ duration: 0.8, delay: 0.15 + i * 0.08, ease: EASE }}
          />
        ))}
      </div>
      <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
        {SENTIMENT_ORDER.map((s) => (
          <span key={s} className="inline-flex items-center gap-1.5">
            <i
              className="size-2 rounded-full"
              style={{ background: `var(--color-${s})` }}
            />
            {SENTIMENT_META[s].title} {counts[s]} (
            {Math.round((counts[s] / total) * 100)}%)
          </span>
        ))}
      </p>
    </div>
  );
}

const LANG_CHIP: Record<Language, string> = {
  hi: "bg-brand-50 text-brand-800 border-brand-200",
  en: "bg-mint-50 text-mint-700 border-mint-400/40",
  other: "bg-gray-100 text-muted border-line",
};

const LANG_BAR: Record<Language, string> = {
  hi: "bg-brand-500",
  en: "bg-mint-700",
  other: "bg-ink/20",
};
const LANG_ORDER: Language[] = ["hi", "en", "other"];

export function mixLabel(cmi: number): string {
  if (cmi === 0) return "One language";
  if (cmi < 20) return "Lightly mixed";
  if (cmi < 35) return "Mixed";
  return "Highly mixed";
}

const WORD_CHAR = /[\p{L}\p{M}\p{N}]/u;

function chipWord(word: string): string {
  const chars = Array.from(word);
  let start = 0;
  let end = chars.length;
  while (start < end && !WORD_CHAR.test(chars[start])) start += 1;
  while (end > start && !WORD_CHAR.test(chars[end - 1])) end -= 1;
  return chars.slice(start, end).join("") || word;
}

export function LanguageChips({ languages }: { languages: WordLanguage[] }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {languages.map((item, i) => (
        <motion.span
          key={`${item.word}-${i}`}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-(--radius-chip) border px-2 py-0.5 text-[0.95rem]",
            LANG_CHIP[item.lang],
          )}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 + i * 0.04, duration: 0.3 }}
          title={LANGUAGE_META[item.lang].title}
        >
          {chipWord(item.word)}
          <span className="font-mono text-[0.65rem] font-semibold opacity-70">
            {LANGUAGE_META[item.lang].short}
          </span>
        </motion.span>
      ))}
    </div>
  );
}

export function LanguageBar({ languages }: { languages: WordLanguage[] }) {
  const counts = LANG_ORDER.map(
    (lang) => languages.filter((l) => l.lang === lang).length,
  );
  const total = languages.length || 1;
  return (
    <div>
      <div className="flex h-2.5 gap-0.5 overflow-hidden rounded-full">
        {LANG_ORDER.map((lang, i) => (
          <motion.span
            key={lang}
            className={LANG_BAR[lang]}
            initial={{ flexGrow: 0.001 }}
            animate={{ flexGrow: counts[i] || 0.001 }}
            transition={{ duration: 0.8, delay: 0.15 + i * 0.08, ease: EASE }}
          />
        ))}
      </div>
      <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
        {LANG_ORDER.map((lang, i) =>
          counts[i] === 0 ? null : (
            <span key={lang} className="inline-flex items-center gap-1.5">
              <i className={cn("size-2 rounded-full", LANG_BAR[lang])} />
              {LANGUAGE_META[lang].title} {counts[i]} (
              {Math.round((counts[i] / total) * 100)}%)
            </span>
          ),
        )}
      </p>
    </div>
  );
}

function joinNames(names: string[]): string {
  const unique = [
    ...new Set(names.map((n) => (n === "General" ? "other things" : n))),
  ];
  if (unique.length <= 1) return unique[0] ?? "";
  return `${unique.slice(0, -1).join(", ")} and ${unique[unique.length - 1]}`;
}

export function mixedSummary(clauses: ClauseSentiment[]): string | null {
  const praise = clauses
    .filter((c) => c.label === "positive")
    .map((c) => c.aspect);
  const complaint = clauses
    .filter((c) => c.label === "negative")
    .map((c) => c.aspect);
  if (praise.length === 0 || complaint.length === 0) return null;
  return `Praise for ${joinNames(praise)}, complaint about ${joinNames(complaint)}.`;
}

export function ClauseList({ clauses }: { clauses: ClauseSentiment[] }) {
  return (
    <ul className="grid grid-cols-[minmax(0,1fr)] gap-1.5">
      {clauses.map((clause, i) => (
        <motion.li
          key={`${clause.text}-${i}`}
          className="flex items-start gap-3 rounded-xl border border-line bg-white px-3 py-2.5"
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 + i * 0.1, duration: 0.35, ease: EASE }}
        >
          <span
            className={cn(
              "mt-1.5 size-2.5 shrink-0 rounded-full",
              clause.from_context && "opacity-40",
            )}
            style={{ background: `var(--color-${clause.label})` }}
            aria-hidden="true"
          />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-muted">{clause.aspect}</p>
            <p className="text-[0.95rem] [overflow-wrap:anywhere] text-ink">
              {clause.text}
            </p>
            {clause.cues.length > 0 && (
              <p className="mt-1.5 flex flex-wrap gap-1">
                {clause.cues.map((cue, j) => (
                  <span
                    key={`${cue.word}-${j}`}
                    className={cn(
                      "rounded-md px-1.5 py-0.5 text-xs font-medium",
                      cue.effect === "positive" ? PILL.positive : PILL.negative,
                    )}
                  >
                    {cue.word}
                  </span>
                ))}
              </p>
            )}
            {clause.from_context && (
              <p className="mt-1 text-xs text-muted">
                No clue words here, so it follows the rest of the review.
              </p>
            )}
          </div>
          {clause.from_context && clause.label !== "neutral" ? (
            <span
              className="shrink-0 rounded-full border border-dashed border-current/40 bg-white px-2.5 py-0.5 text-sm font-medium"
              style={{ color: `var(--color-${clause.label})` }}
            >
              Leans {SENTIMENT_META[clause.label].title.toLowerCase()}
            </span>
          ) : (
            <span
              className={cn(
                "shrink-0 rounded-full px-2.5 py-0.5 text-sm font-medium",
                PILL[clause.label],
              )}
            >
              {SENTIMENT_META[clause.label].title}
            </span>
          )}
        </motion.li>
      ))}
    </ul>
  );
}
