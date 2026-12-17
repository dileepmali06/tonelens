"use client";

import {
  ArrowUp,
  Check,
  Code2,
  FileSpreadsheet,
  Mic,
  Paperclip,
} from "lucide-react";
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
} from "motion/react";
import { useEffect, useRef, useState } from "react";

import { THINKING_STEPS } from "@/components/analyze/ThinkingSteps";
import { Logo } from "@/components/ui/Logo";
import { type Sentiment, SENTIMENT_META, SENTIMENT_ORDER } from "@/lib/api";
import { tint } from "@/lib/color";
import { cn } from "@/lib/utils";

interface TextDemo {
  kind: "text";
  id: string;

  input: "typed" | "spoken";
  text: string;
  label: Sentiment;
  probs: Record<Sentiment, number>;

  words: [string, number][];
  ms: number;
}

interface FileDemo {
  kind: "file";
  id: string;
  file: string;
  counts: Record<Sentiment, number>;
  rows: [string, Sentiment][];
}

type Demo = TextDemo | FileDemo;

const DEMOS: Demo[] = [
  {
    kind: "text",
    id: "bakwas",
    input: "typed",
    text: "Bakwas service, paisa waste, kabhi mat lena",
    label: "negative",
    probs: { negative: 0.8617, neutral: 0.1043, positive: 0.0339 },
    words: [
      ["bakwas", 1],
      ["service", 0],
      ["paisa", 0.03],
      ["waste", 0],
      ["kabhi", 0],
      ["mat", 0.03],
      ["lena", 0],
    ],
    ms: 2387,
  },
  {
    kind: "text",
    id: "movie",
    input: "spoken",
    text: "Yaar ye movie ekdum mast thi, maza aa gaya 😍",
    label: "positive",
    probs: { positive: 0.806, neutral: 0.183, negative: 0.011 },
    words: [
      ["yaar", 0],
      ["ye", 0],
      ["movie", 0.35],
      ["ekdum", 0],
      ["mast", 0.7],
      ["thi", 0.35],
      ["maza", 0.45],
      ["aa", 0],
      ["gaya", 0],
      ["😍", 1],
    ],
    ms: 2410,
  },
  {
    kind: "file",
    id: "csv",
    file: "reviews.csv",
    counts: { positive: 3, neutral: 2, negative: 3 },
    rows: [
      ["Bakwas service, paisa waste", "negative"],
      ["Yaar ye movie ekdum mast thi", "positive"],
      ["Packing achhi thi, product original", "positive"],
      ["Kal meeting 10 baje hai office mein", "neutral"],
    ],
  },
];

const FILE_STEPS = [
  "Reading the CSV file",
  "Cleaning 8 reviews",
  "Running MuRIL in a batch",
  "Counting the results",
];
const WAVE = [0.35, 0.7, 0.5, 1, 0.6, 0.85, 0.4, 0.75, 0.55, 0.9, 0.45, 0.65];

type Phase = "input" | "thinking" | "result";
const EASE = [0.2, 0.8, 0.2, 1] as const;
const TICK_MS = 38;
const UPLOAD_TICKS = 34;
const STEP_MS = 420;
const HOLD_MS = 4200;

export function HeroPreview() {
  const reduce = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef, { amount: 0.25 });
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>(reduce ? "result" : "input");
  const [tick, setTick] = useState(reduce ? 999 : 0);
  const [step, setStep] = useState(0);

  const demo = DEMOS[index];
  const chars = demo.kind === "text" ? Array.from(demo.text) : [];
  const inputTicks = demo.kind === "text" ? chars.length : UPLOAD_TICKS;
  const steps =
    demo.kind === "text" ? THINKING_STEPS.map((s) => s.title) : FILE_STEPS;
  const sent = phase !== "input";
  const inputDone = tick >= inputTicks;
  const listening = demo.kind === "text" && demo.input === "spoken" && !sent;

  useEffect(() => {
    if (reduce || !inView) return;
    let timer: ReturnType<typeof setTimeout>;
    if (phase === "input") {
      timer = !inputDone
        ? setTimeout(() => setTick((t) => t + 1), TICK_MS)
        : setTimeout(() => setPhase("thinking"), 550);
    } else if (phase === "thinking") {
      timer =
        step < steps.length
          ? setTimeout(() => setStep((s) => s + 1), STEP_MS)
          : setTimeout(() => setPhase("result"), 250);
    } else {
      timer = setTimeout(() => {
        setIndex((i) => (i + 1) % DEMOS.length);
        setTick(0);
        setStep(0);
        setPhase("input");
      }, HOLD_MS);
    }
    return () => clearTimeout(timer);
  }, [phase, tick, inputDone, step, steps.length, reduce, inView]);

  const total =
    demo.kind === "file"
      ? demo.counts.positive + demo.counts.neutral + demo.counts.negative
      : 1;

  return (
    <div
      ref={rootRef}
      className="rounded-[1.35rem] border border-line bg-white/60 p-1.5 shadow-[0_30px_80px_-20px_rgb(29_29_31/0.18)] sm:p-2"
    >
      <div className="overflow-hidden rounded-2xl border border-line bg-white text-left">
        <div className="flex h-12 items-center justify-between gap-3 border-b border-line px-3 sm:px-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <Logo withText={false} className="[&_svg]:size-6" />
            <span className="truncate text-sm font-medium text-ink">
              ToneLens Playground
            </span>
          </div>
          <div
            className="hidden items-center gap-1 rounded-lg border border-line bg-gray-100/70 p-0.5 text-xs md:flex"
            aria-hidden="true"
          >
            {(["Type", "Voice", "File"] as const).map((mode, i) => (
              <span
                key={mode}
                className={cn(
                  "rounded-md px-2.5 py-1 transition-colors duration-300",
                  i === index
                    ? "bg-white font-medium text-ink shadow-sm"
                    : "text-muted",
                )}
              >
                {mode}
              </span>
            ))}
          </div>
          <span className="inline-flex items-center gap-1 rounded-lg border border-line px-2 py-1 font-mono text-xs text-ink-soft">
            <Code2 className="size-3.5" aria-hidden="true" /> API
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_16rem] lg:grid-cols-[minmax(0,1fr)_17.5rem]">
          <div className="relative flex h-112 flex-col bg-gray-100/40 sm:h-118">
            <div className="flex flex-1 flex-col justify-end gap-4 overflow-hidden px-4 pb-4 pt-6 sm:px-8">
              <p className="mx-auto mb-auto hidden items-center gap-2 rounded-full border border-line bg-white px-3 py-1 text-xs text-muted sm:inline-flex">
                <i className="size-1.5 rounded-full bg-positive" />
                MuRIL fine-tuned on 14,000 Hinglish tweets · negative, neutral,
                positive
              </p>

              <AnimatePresence initial={false}>
                {sent && (
                  <motion.div
                    key={`msg-${demo.id}`}
                    className="ml-auto max-w-[85%]"
                    initial={
                      reduce ? false : { opacity: 0, y: 16, scale: 0.98 }
                    }
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.35, ease: EASE }}
                  >
                    <p className="mb-1 flex items-center justify-end gap-1.5 text-xs text-muted">
                      {demo.kind === "file" ? (
                        <FileSpreadsheet
                          className="size-3"
                          aria-hidden="true"
                        />
                      ) : demo.input === "spoken" ? (
                        <Mic className="size-3" aria-hidden="true" />
                      ) : null}
                      You · {demo.kind === "file" ? "uploaded" : demo.input}
                    </p>
                    {demo.kind === "file" ? (
                      <div className="flex items-center gap-3 rounded-2xl rounded-tr-md bg-ink px-4 py-3 text-white">
                        <span className="grid size-9 place-items-center rounded-lg bg-white/10">
                          <FileSpreadsheet
                            className="size-5"
                            aria-hidden="true"
                          />
                        </span>
                        <span>
                          <span className="block text-[0.95rem] font-medium">
                            {demo.file}
                          </span>
                          <span className="block text-xs text-white/60">
                            8 rows · text column
                          </span>
                        </span>
                      </div>
                    ) : (
                      <div className="rounded-2xl rounded-tr-md bg-ink px-4 py-2.5 text-[0.95rem] text-white">
                        {demo.input === "spoken" && (
                          <span
                            className="mb-1.5 flex h-4 items-center gap-0.5"
                            aria-hidden="true"
                          >
                            {WAVE.map((h, i) => (
                              <i
                                key={i}
                                className="w-0.5 rounded-full bg-white/50"
                                style={{ height: `${h * 100}%` }}
                              />
                            ))}
                            <span className="ml-2 font-mono text-[0.7rem] text-white/60">
                              0:04
                            </span>
                          </span>
                        )}
                        {demo.text}
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              <AnimatePresence mode="wait" initial={false}>
                {sent && (
                  <motion.div
                    key={`ans-${demo.id}`}
                    className="max-w-[92%]"
                    initial={reduce ? false : { opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.35, delay: 0.15, ease: EASE }}
                  >
                    <p className="mb-1.5 flex items-center gap-2 text-xs text-muted">
                      <Logo withText={false} className="[&_svg]:size-4" />
                      ToneLens
                      {phase === "result" && demo.kind === "text" && (
                        <span className="font-mono">
                          · {(demo.ms / 1000).toFixed(1)} s
                        </span>
                      )}
                      {phase === "result" && demo.kind === "file" && (
                        <span>· Example output</span>
                      )}
                    </p>
                    <div className="rounded-2xl rounded-tl-md border border-line bg-white p-4 shadow-[0_8px_30px_-14px_rgb(29_29_31/0.18)]">
                      <AnimatePresence mode="wait" initial={false}>
                        {phase === "thinking" ? (
                          <motion.ul
                            key="thinking"
                            className="grid gap-2"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0, filter: "blur(4px)" }}
                          >
                            {steps.map((title, i) => (
                              <li
                                key={title}
                                className="flex items-center gap-2.5 text-[0.88rem]"
                              >
                                <span
                                  className={cn(
                                    "grid size-4 shrink-0 place-items-center rounded-full transition-colors",
                                    i < step
                                      ? "bg-positive text-white"
                                      : "border border-ink/15",
                                  )}
                                >
                                  {i < step ? (
                                    <Check
                                      className="size-2.5"
                                      strokeWidth={3}
                                      aria-hidden="true"
                                    />
                                  ) : i === step ? (
                                    <span className="size-1.5 animate-ping rounded-full bg-brand-500" />
                                  ) : null}
                                </span>
                                <span
                                  className={
                                    i === step
                                      ? "shimmer-text font-medium"
                                      : i < step
                                        ? "text-ink"
                                        : "text-muted"
                                  }
                                >
                                  {title}
                                </span>
                              </li>
                            ))}
                          </motion.ul>
                        ) : demo.kind === "text" ? (
                          <motion.div
                            key="result"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.3 }}
                          >
                            <div className="flex items-center gap-4">
                              <ConfidenceRing
                                value={demo.probs[demo.label]}
                                color={`var(--color-${demo.label})`}
                              />
                              <div>
                                <p
                                  className="text-xl font-semibold"
                                  style={{
                                    color: `var(--color-${demo.label})`,
                                  }}
                                >
                                  {SENTIMENT_META[demo.label].title}
                                </p>
                                <p className="text-sm text-muted">
                                  {SENTIMENT_META[demo.label].hint}
                                </p>
                              </div>
                            </div>
                            <div className="mt-4 flex flex-wrap gap-1.5">
                              {demo.words.map(([word, weight], i) => (
                                <motion.span
                                  key={`${demo.id}-${word}-${i}`}
                                  className="rounded-md border border-line px-2 py-0.5 text-[0.85rem]"
                                  initial={
                                    reduce
                                      ? false
                                      : {
                                          backgroundColor: "rgb(255, 255, 255)",
                                          color: "#1d1d1f",
                                          opacity: 0,
                                          y: 6,
                                        }
                                  }
                                  animate={{
                                    opacity: 1,
                                    y: 0,
                                    backgroundColor:
                                      weight > 0.15
                                        ? tint(demo.label, 0.15 + weight * 0.75)
                                        : "rgb(255, 255, 255)",
                                    color:
                                      weight > 0.55 ? "#ffffff" : "#1d1d1f",
                                  }}
                                  transition={{
                                    delay: 0.25 + i * 0.05,
                                    duration: 0.35,
                                  }}
                                >
                                  {word}
                                </motion.span>
                              ))}
                            </div>
                          </motion.div>
                        ) : (
                          <motion.div
                            key="file-result"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.3 }}
                          >
                            <p className="text-[0.95rem] font-medium text-ink">
                              8 reviews analyzed
                            </p>
                            <div className="mt-3 flex h-2.5 gap-0.5 overflow-hidden rounded-full">
                              {SENTIMENT_ORDER.map((s, i) => (
                                <motion.span
                                  key={s}
                                  className="h-full origin-left rounded-full"
                                  style={{
                                    background: `var(--color-${s})`,
                                    width: `${(demo.counts[s] / total) * 100}%`,
                                  }}
                                  initial={reduce ? false : { scaleX: 0 }}
                                  animate={{ scaleX: 1 }}
                                  transition={{
                                    duration: 0.6,
                                    delay: 0.15 + i * 0.15,
                                    ease: EASE,
                                  }}
                                />
                              ))}
                            </div>
                            <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-soft">
                              {SENTIMENT_ORDER.map((s) => (
                                <span
                                  key={s}
                                  className="flex items-center gap-1.5"
                                >
                                  <i
                                    className="size-2 rounded-full"
                                    style={{ background: `var(--color-${s})` }}
                                  />
                                  {SENTIMENT_META[s].title} {demo.counts[s]}
                                </span>
                              ))}
                            </div>
                            <ul className="mt-3 grid gap-1 border-t border-line pt-3 text-[0.82rem]">
                              {demo.rows.map(([text, label], i) => (
                                <motion.li
                                  key={text}
                                  className="flex items-center justify-between gap-3"
                                  initial={
                                    reduce ? false : { opacity: 0, x: -8 }
                                  }
                                  animate={{ opacity: 1, x: 0 }}
                                  transition={{ delay: 0.5 + i * 0.1 }}
                                >
                                  <span className="truncate text-ink-soft">
                                    {text}
                                  </span>
                                  <span
                                    className="shrink-0 font-medium"
                                    style={{ color: `var(--color-${label})` }}
                                  >
                                    {SENTIMENT_META[label].title}
                                  </span>
                                </motion.li>
                              ))}
                            </ul>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="px-3 pb-3 sm:px-6 sm:pb-5">
              <div
                className={cn(
                  "flex items-center gap-2 rounded-2xl border bg-white py-2 pl-3 pr-2 shadow-[0_6px_24px_-12px_rgb(29_29_31/0.2)] transition-colors",
                  listening ? "border-brand-500/60" : "border-line",
                )}
              >
                {listening ? (
                  <span className="flex shrink-0 items-center gap-1.5 font-mono text-xs text-brand-700">
                    <i className="size-2 animate-pulse rounded-full bg-brand-500" />
                    0:0{Math.min(9, Math.floor((tick * TICK_MS) / 1000) + 1)}
                  </span>
                ) : (
                  <Paperclip
                    className={cn(
                      "size-4 shrink-0",
                      demo.kind === "file" && !sent
                        ? "text-brand-600"
                        : "text-muted",
                    )}
                    aria-hidden="true"
                  />
                )}

                <div className="min-w-0 flex-1">
                  {demo.kind === "file" && !sent ? (
                    <div className="flex items-center gap-2.5">
                      <span className="flex shrink-0 items-center gap-1.5 rounded-lg border border-line bg-gray-100/70 px-2 py-1 text-xs text-ink">
                        <FileSpreadsheet
                          className="size-3.5 text-positive"
                          aria-hidden="true"
                        />
                        {demo.file}
                      </span>
                      <span className="h-1 flex-1 overflow-hidden rounded-full bg-gray-100">
                        <span
                          className="block h-full origin-left rounded-full bg-brand-500 transition-transform duration-100"
                          style={{
                            transform: `scaleX(${Math.min(1, tick / UPLOAD_TICKS)})`,
                          }}
                        />
                      </span>
                      <span className="shrink-0 font-mono text-xs text-muted">
                        {inputDone
                          ? "8 rows"
                          : `${Math.round((tick / UPLOAD_TICKS) * 100)}%`}
                      </span>
                    </div>
                  ) : (
                    <p className="flex items-center gap-2 truncate text-[0.92rem]">
                      {listening && (
                        <span
                          className="flex h-4 shrink-0 items-center gap-0.5"
                          aria-hidden="true"
                        >
                          {WAVE.slice(0, 7).map((h, i) => (
                            <motion.i
                              key={i}
                              className="w-0.5 rounded-full bg-brand-500"
                              style={{ height: `${h * 100}%` }}
                              animate={
                                reduce
                                  ? undefined
                                  : { scaleY: [0.4, 1, 0.55, 0.9, 0.4] }
                              }
                              transition={{
                                duration: 1.1,
                                repeat: Infinity,
                                delay: i * 0.08,
                              }}
                            />
                          ))}
                        </span>
                      )}
                      {demo.kind === "text" && !sent && tick > 0 ? (
                        <span className="truncate text-ink">
                          {chars.slice(0, tick).join("")}
                          <span className="ml-0.5 inline-block h-4 w-px translate-y-0.5 animate-blink bg-ink" />
                        </span>
                      ) : (
                        <span className="truncate text-muted">
                          {listening
                            ? "Listening… speak in Hinglish"
                            : "Type, speak or attach a CSV…"}
                        </span>
                      )}
                    </p>
                  )}
                </div>

                <span
                  className={cn(
                    "relative grid size-8 shrink-0 place-items-center rounded-xl transition-colors",
                    listening ? "bg-brand-600 text-white" : "text-muted",
                  )}
                >
                  {listening && !reduce && (
                    <span className="absolute inset-0 animate-ping rounded-xl bg-brand-500/25" />
                  )}
                  <Mic className="relative size-4" aria-hidden="true" />
                </span>
                <span
                  className={cn(
                    "grid size-8 shrink-0 place-items-center rounded-xl text-white transition-colors",
                    !sent && inputDone ? "bg-brand-600" : "bg-ink/80",
                  )}
                >
                  <ArrowUp className="size-4" aria-hidden="true" />
                </span>
              </div>
            </div>
          </div>

          <aside className="hidden flex-col border-l border-line md:flex">
            <InspectorSection
              title={demo.kind === "file" ? "Split · 8 rows" : "Probabilities"}
            >
              <ul className="grid gap-2.5">
                {SENTIMENT_ORDER.map((s) => {
                  const value =
                    demo.kind === "file"
                      ? demo.counts[s] / total
                      : demo.probs[s];
                  const shown =
                    demo.kind === "file"
                      ? String(demo.counts[s])
                      : (demo.probs[s] * 100).toFixed(1);
                  return (
                    <li
                      key={s}
                      className="grid grid-cols-[4.2rem_1fr_2.6rem] items-center gap-2 text-[0.8rem]"
                    >
                      <span className="text-ink-soft">
                        {SENTIMENT_META[s].title}
                      </span>
                      <span className="h-1.5 overflow-hidden rounded-full bg-gray-100">
                        <motion.span
                          className="block h-full origin-left rounded-full"
                          style={{ background: `var(--color-${s})` }}
                          initial={false}
                          animate={{ scaleX: phase === "result" ? value : 0 }}
                          transition={{ duration: 0.9, ease: EASE }}
                        />
                      </span>
                      <span className="text-right font-mono tabular-nums text-ink">
                        {phase === "result" ? shown : "–"}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </InspectorSection>
            <InspectorSection
              title={demo.kind === "file" ? "Batch" : "Key Words"}
            >
              {demo.kind === "file" ? (
                <dl className="grid gap-1.5 text-[0.8rem]">
                  {[
                    ["file", demo.file],
                    ["column", "text"],
                    ["limit", "200 rows"],
                  ].map(([k, v]) => (
                    <div key={k} className="flex justify-between">
                      <dt className="text-muted">{k}</dt>
                      <dd className="font-mono text-ink">{v}</dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <ul className="grid gap-2">
                  {[...demo.words]
                    .filter(([, w]) => w > 0.02)
                    .sort((a, b) => b[1] - a[1])
                    .slice(0, 4)
                    .map(([word, weight], i) => (
                      <li
                        key={`${demo.id}-${word}`}
                        className="grid grid-cols-[4.2rem_1fr] items-center gap-2 text-[0.8rem]"
                      >
                        <span className="truncate text-ink">{word}</span>
                        <span className="h-1.5 overflow-hidden rounded-full bg-gray-100">
                          <motion.span
                            className="block h-full origin-left rounded-full"
                            style={{ background: `var(--color-${demo.label})` }}
                            initial={false}
                            animate={{
                              scaleX: phase === "result" ? weight : 0,
                            }}
                            transition={{
                              duration: 0.8,
                              delay: 0.1 + i * 0.08,
                              ease: EASE,
                            }}
                          />
                        </span>
                      </li>
                    ))}
                </ul>
              )}
            </InspectorSection>
            <div className="mt-auto p-3">
              <pre className="overflow-hidden rounded-xl bg-gray-100 p-3 font-mono text-[0.72rem] leading-relaxed text-ink-soft">
                <span className="text-muted">
                  POST /analyze{demo.kind === "file" ? "/batch" : ""} →{" "}
                  {phase === "result" ? "200" : "…"}
                </span>
                {demo.kind === "file" ? (
                  <>
                    {`\n{\n  "counts": {\n    "positive": `}
                    <span className="text-brand-700">
                      {phase === "result" ? demo.counts.positive : "…"}
                    </span>
                    {`,\n    "negative": `}
                    <span className="text-brand-700">
                      {phase === "result" ? demo.counts.negative : "…"}
                    </span>
                    {`\n  }\n}`}
                  </>
                ) : (
                  <>
                    {`\n{\n  "label": `}
                    <span className="text-brand-700">
                      {phase === "result" ? `"${demo.label}"` : "…"}
                    </span>
                    {`,\n  "confidence": `}
                    <span className="text-brand-700">
                      {phase === "result"
                        ? demo.probs[demo.label].toFixed(2)
                        : "…"}
                    </span>
                    {`\n}`}
                  </>
                )}
              </pre>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

function ConfidenceRing({ value, color }: { value: number; color: string }) {
  const r = 26;
  const length = 2 * Math.PI * r;
  return (
    <div className="relative grid size-16 shrink-0 place-items-center">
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
          stroke={color}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={length}
          initial={{ strokeDashoffset: length }}
          animate={{ strokeDashoffset: length * (1 - value) }}
          transition={{ duration: 1.1, ease: EASE }}
        />
      </svg>
      <span className="font-mono text-sm font-medium tabular-nums text-ink">
        {Math.round(value * 100)}%
      </span>
    </div>
  );
}

function InspectorSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="border-b border-line px-4 py-4">
      <p className="mb-3 text-xs text-muted">{title}</p>
      {children}
    </div>
  );
}
