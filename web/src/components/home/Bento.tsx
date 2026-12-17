"use client";

import {
  Code2,
  FileSpreadsheet,
  Languages,
  type LucideIcon,
  Mic,
  ScanSearch,
  SplitSquareHorizontal,
  TriangleAlert,
} from "lucide-react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { type ReactNode, useEffect, useRef, useState } from "react";

import { Assemble, AssembleItem } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { tint } from "@/lib/color";
import { cn } from "@/lib/utils";

const EASE = [0.2, 0.8, 0.2, 1] as const;
const ONCE = { once: false, amount: 0.5 } as const;

export function Bento() {
  return (
    <Section id="features">
      <SectionHeading
        eyebrow="Features"
        title="Not Just Positive or Negative"
        description="Paste a review, say it out loud or upload a whole sheet. ToneLens tells you the mood, what each part of the review is about and which words gave it away."
      />

      <Assemble className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-5">
        <FeatureCard
          index={0}
          className="md:col-span-2"
          icon={ScanSearch}
          title="Shows Why"
          text="Every word gets a shade of green. The darker it is, the more that word mattered."
        >
          <ExplainVisual />
        </FeatureCard>
        <FeatureCard
          index={1}
          icon={SplitSquareHorizontal}
          title="Reads Part by Part"
          text="One review can praise the product and slam the delivery. Each part gets its own mood and topic."
        >
          <PartsVisual />
        </FeatureCard>
        <FeatureCard
          index={2}
          icon={Languages}
          title="Hindi or English, Word by Word"
          text="Every word is tagged Hindi or English, with a score for how mixed the sentence is."
        >
          <LanguageVisual />
        </FeatureCard>
        <FeatureCard
          index={3}
          icon={Mic}
          title="Speak or Type"
          text="Tap the mic and talk the way you text. It writes it down for you."
        >
          <VoiceVisual />
        </FeatureCard>
        <FeatureCard
          index={4}
          icon={FileSpreadsheet}
          title="Whole Files at Once"
          text="Drop in a CSV of up to 200 reviews and see the mood of all of them together."
        >
          <CsvVisual />
        </FeatureCard>
        <FeatureCard
          index={5}
          icon={TriangleAlert}
          title="Tells You When It's Unsure"
          text="Sarcasm is hard. If it is less than 50% sure, it asks a person to take a look."
        >
          <UnsureVisual />
        </FeatureCard>
        <FeatureCard
          index={6}
          className="lg:col-span-2"
          icon={Code2}
          title="Use It in Your App"
          text="Everything you see here is one POST request away, so any app can use it."
        >
          <ApiVisual />
        </FeatureCard>
      </Assemble>
    </Section>
  );
}

interface FeatureCardProps {
  index: number;
  icon: LucideIcon;
  title: string;
  text: string;
  className?: string;
  children: ReactNode;
}

function FeatureCard({
  index,
  icon: Icon,
  title,
  text,
  className,
  children,
}: FeatureCardProps) {
  return (
    <AssembleItem
      index={index}
      className={cn(
        "flex min-w-0 flex-col rounded-(--radius-card) border border-line bg-white p-2 shadow-glass transition-colors hover:border-brand-200",
        className,
      )}
    >
      <div className="flex h-44 items-center overflow-hidden sm:h-48 rounded-[calc(var(--radius-card)-0.5rem)] bg-page px-5">
        <div className="w-full min-w-0">{children}</div>
      </div>
      <div className="flex gap-3.5 px-4 pt-5 pb-4">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
          <Icon className="size-[1.1rem]" aria-hidden="true" />
        </span>
        <div>
          <h3 className="text-lg font-semibold text-ink">{title}</h3>
          <p className="mt-1 text-muted">{text}</p>
        </div>
      </div>
    </AssembleItem>
  );
}

const WORDS: [string, number][] = [
  ["Yaar", 0],
  ["ye", 0],
  ["movie", 0.35],
  ["ekdum", 0.1],
  ["mast", 0.75],
  ["thi,", 0.3],
  ["maza", 0.5],
  ["aa", 0],
  ["gaya", 0.05],
  ["😍", 1],
];

const PROBS = [
  { label: "Positive", value: 80.6, color: "var(--color-positive)" },
  { label: "Neutral", value: 18.3, color: "var(--color-neutral)" },
  { label: "Negative", value: 1.1, color: "var(--color-negative)" },
];

function ExplainVisual() {
  return (
    <div className="grid gap-4 sm:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] sm:items-center sm:gap-6">
      <div className="flex flex-wrap gap-1.5">
        {WORDS.map(([word, weight], i) => (
          <motion.span
            key={word}
            className="rounded-(--radius-chip) border border-line px-2.5 py-1 text-[0.95rem]"
            initial={{
              backgroundColor: "rgb(255, 255, 255)",
              color: "#1d1d1f",
            }}
            whileInView={{
              backgroundColor:
                weight > 0.15
                  ? tint("positive", 0.12 + weight * 0.75)
                  : "rgb(255, 255, 255)",
              color: weight > 0.55 ? "#ffffff" : "#1d1d1f",
            }}
            viewport={ONCE}
            transition={{ delay: 0.3 + i * 0.08, duration: 0.4 }}
          >
            {word}
          </motion.span>
        ))}
      </div>
      <ProbBars rows={PROBS} className="hidden sm:grid" />
    </div>
  );
}

function ProbBars({
  rows,
  className,
}: {
  rows: { label: string; value: number; color: string }[];
  className?: string;
}) {
  return (
    <div className={cn("grid gap-2.5", className)}>
      {rows.map((row, i) => (
        <div
          key={row.label}
          className="grid grid-cols-[4.25rem_minmax(0,1fr)_2.75rem] items-center gap-2.5 text-sm"
        >
          <span className="text-ink-soft">{row.label}</span>
          <span className="h-1.5 overflow-hidden rounded-full bg-gray-100">
            <motion.span
              className="block h-full rounded-full"
              style={{ background: row.color }}
              initial={{ width: 0 }}
              whileInView={{ width: `${row.value}%` }}
              viewport={ONCE}
              transition={{ duration: 0.9, delay: 0.4 + i * 0.1, ease: EASE }}
            />
          </span>
          <span className="text-right text-muted tabular-nums">
            {Math.round(row.value)}%
          </span>
        </div>
      ))}
    </div>
  );
}

const SPOKEN = "Yaar ye movie ekdum mast thi";
const WAVE = [0.4, 0.75, 0.5, 1, 0.65, 0.85, 0.45, 0.7, 0.35, 0.6, 0.9, 0.5];

function VoiceVisual() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, ONCE);
  const [chars, setChars] = useState(0);
  const shown = reduce ? SPOKEN.length : chars;

  useEffect(() => {
    if (reduce || !inView || chars >= SPOKEN.length) return;
    const timer = setTimeout(
      () => setChars((n) => n + 1),
      chars === 0 ? 500 : 55,
    );
    return () => clearTimeout(timer);
  }, [chars, inView, reduce]);

  return (
    <div ref={ref} className="grid gap-4">
      <div className="flex items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white">
          <Mic className="size-[1.1rem]" aria-hidden="true" />
        </span>
        <div
          className="flex h-8 flex-1 items-center justify-between"
          aria-hidden="true"
        >
          {WAVE.map((h, i) => (
            <motion.span
              key={i}
              className="w-1 rounded-full bg-brand-400"
              style={{ height: `${h * 100}%` }}
              animate={
                reduce ? undefined : { scaleY: [0.4, 1, 0.55, 0.9, 0.4] }
              }
              transition={{
                duration: 1.6,
                repeat: Infinity,
                delay: i * 0.08,
                ease: "easeInOut",
              }}
            />
          ))}
        </div>
      </div>
      <p className="min-h-12 rounded-(--radius-control) border border-line bg-white px-3.5 py-2.5 text-ink">
        {SPOKEN.slice(0, shown)}
        {shown < SPOKEN.length && (
          <span className="ml-0.5 inline-block h-4 w-0.5 translate-y-0.5 animate-blink bg-brand-600" />
        )}
      </p>
    </div>
  );
}

const ROWS: [string, "Positive" | "Neutral" | "Negative"][] = [
  ["Packing achhi thi", "Positive"],
  ["Refund nahi aaya", "Negative"],
  ["Kal deliver hoga", "Neutral"],
];

const MOOD_TEXT = {
  Positive: "text-positive",
  Neutral: "text-neutral",
  Negative: "text-negative",
};

function CsvVisual() {
  return (
    <ul className="grid gap-2">
      {ROWS.map(([text, mood], i) => (
        <motion.li
          key={text}
          className="flex items-center justify-between gap-3 rounded-lg border border-line bg-white px-3 py-2 text-[0.95rem]"
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={ONCE}
          transition={{ delay: 0.3 + i * 0.12, duration: 0.4, ease: EASE }}
        >
          <span className="truncate text-ink">{text}</span>
          <span className={cn("shrink-0 text-sm font-medium", MOOD_TEXT[mood])}>
            {mood}
          </span>
        </motion.li>
      ))}
    </ul>
  );
}

const PARTS: {
  topic: string;
  text: string;
  cue: string;
  mood: "Positive" | "Negative";
}[] = [
  {
    topic: "Product",
    text: "Product accha hai",
    cue: "accha",
    mood: "Positive",
  },
  {
    topic: "Delivery",
    text: "delivery bahut late thi",
    cue: "bahut late",
    mood: "Negative",
  },
];

const MOOD_PILL = {
  Positive: "bg-positive/10 text-positive",
  Negative: "bg-negative/10 text-negative",
};

function PartsVisual() {
  return (
    <ul className="grid gap-2">
      {PARTS.map((part, i) => (
        <motion.li
          key={part.topic}
          className="flex items-center justify-between gap-3 rounded-lg border border-line bg-white px-3 py-2"
          initial={{ opacity: 0, x: i === 0 ? -14 : 14 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={ONCE}
          transition={{ delay: 0.3 + i * 0.15, duration: 0.45, ease: EASE }}
        >
          <span className="min-w-0">
            <span className="block text-xs text-muted">{part.topic}</span>
            <span className="block truncate text-[0.95rem] text-ink">
              {part.text}
            </span>
          </span>
          <span
            className={cn(
              "shrink-0 rounded-full px-2 py-0.5 text-xs font-medium",
              MOOD_PILL[part.mood],
            )}
          >
            {part.mood}
          </span>
        </motion.li>
      ))}
    </ul>
  );
}

const TAGGED: [string, "HI" | "EN"][] = [
  ["Product", "EN"],
  ["accha", "HI"],
  ["hai", "HI"],
  ["but", "EN"],
  ["delivery", "EN"],
  ["bahut", "HI"],
  ["late", "EN"],
  ["thi", "HI"],
];

function LanguageVisual() {
  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap gap-1.5">
        {TAGGED.map(([word, lang], i) => (
          <motion.span
            key={word}
            className={cn(
              "inline-flex items-center gap-1 rounded-(--radius-chip) border px-2 py-0.5 text-[0.95rem]",
              lang === "HI"
                ? "border-brand-200 bg-brand-50 text-brand-800"
                : "border-mint-400/40 bg-mint-50 text-mint-700",
            )}
            initial={{ opacity: 0, y: 6 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={ONCE}
            transition={{ delay: 0.25 + i * 0.07, duration: 0.35 }}
          >
            {word}
            <span className="font-mono text-[0.65rem] opacity-70">{lang}</span>
          </motion.span>
        ))}
      </div>
      <p className="text-sm text-muted">
        Code-Mixing Index{" "}
        <span className="font-semibold text-ink tabular-nums">50</span> · 5
        switches
      </p>
    </div>
  );
}

function UnsureVisual() {
  return (
    <div className="grid gap-3">
      <p className="truncate text-ink">
        “Wah kya service hai, 2 ghante wait 🙂”
      </p>
      <ProbBars
        rows={[
          { label: "Positive", value: 41, color: "var(--color-positive)" },
          { label: "Negative", value: 38, color: "var(--color-negative)" },
        ]}
      />
      <motion.p
        initial={{ opacity: 0, y: 6 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={ONCE}
        transition={{ delay: 1.1, duration: 0.4 }}
        className="flex items-center gap-2 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900"
      >
        <TriangleAlert className="size-4 shrink-0" aria-hidden="true" />
        Low confidence, please check
      </motion.p>
    </div>
  );
}

function ApiVisual() {
  return (
    <div className="grid gap-2 font-mono text-[0.85rem] leading-relaxed">
      <p className="text-ink">
        <span className="font-medium text-brand-700">POST</span> /analyze
      </p>
      <motion.pre
        initial={{ opacity: 0, y: 8 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={ONCE}
        transition={{ delay: 0.3, duration: 0.4, ease: EASE }}
        className="overflow-x-auto rounded-lg border border-line bg-white px-3.5 py-2.5 text-ink-soft"
      >
        {`{
  "label": "neutral",  "mixed": true,  "cmi": 50,
  "clauses": [
    { "aspect": "Product",  "label": `}
        <span className="text-positive">&quot;positive&quot;</span>
        {` },
    { "aspect": "Delivery", "label": `}
        <span className="text-negative">&quot;negative&quot;</span>
        {` }
  ]
}`}
      </motion.pre>
    </div>
  );
}
