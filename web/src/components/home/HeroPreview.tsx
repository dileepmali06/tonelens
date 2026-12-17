"use client";

import { Code2 } from "lucide-react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

import { TurnView } from "@/components/analyze/Answer";
import { Composer } from "@/components/analyze/Composer";
import { LensPanel } from "@/components/analyze/LensPanel";
import {
  fileSteps,
  type Mode,
  TEXT_STEPS,
  type Turn,
} from "@/components/analyze/model";
import { Logo } from "@/components/ui/Logo";
import type { AnalyzeResult, BatchResult, Language } from "@/lib/api";

type Voice = Parameters<typeof Composer>[0]["voice"];

type TextDemo = {
  kind: "text";
  mode: "type" | "voice";
  text: string;
  result: AnalyzeResult;
};

type FileDemo = {
  kind: "file";
  fileName: string;
  result: BatchResult;
};

type Demo = TextDemo | FileDemo;

const langs = (pairs: [string, Language][]) =>
  pairs.map(([word, lang]) => ({ word, lang }));

const words = (pairs: [string, number][]) =>
  pairs.map(([word, score]) => ({ word, score }));

const DEMOS: Demo[] = [
  {
    kind: "text",
    mode: "type",
    text: "Product accha hai but delivery bahut late thi",
    result: {
      label: "neutral",
      model_label: "neutral",
      overall_source: "model",
      overall_cues: [],
      confidence: 0.724,
      probabilities: { positive: 0.231, neutral: 0.724, negative: 0.045 },
      low_confidence: false,
      cleaned_text: "product accha hai but delivery bahut late thi",
      words: words([
        ["product", 0.012],
        ["accha", 0.032],
        ["hai", 0.004],
        ["but", 0.091],
        ["delivery", 0.021],
        ["bahut", 0.008],
        ["late", 0.047],
        ["thi", 0.003],
      ]),
      languages: langs([
        ["Product", "en"],
        ["accha", "hi"],
        ["hai", "hi"],
        ["but", "en"],
        ["delivery", "en"],
        ["bahut", "hi"],
        ["late", "en"],
        ["thi", "hi"],
      ]),
      cmi: 50,
      switches: 5,
      clauses: [
        {
          text: "Product accha hai",
          aspect: "Product",
          label: "positive",
          score: 0.717,
          model_polarity: 0.65,
          cues: [{ word: "accha", effect: "positive" }],
        },
        {
          text: "delivery bahut late thi",
          aspect: "Delivery",
          label: "negative",
          score: -0.725,
          model_polarity: -0.54,
          cues: [{ word: "bahut late", effect: "negative" }],
        },
      ],
      mixed: true,
      time_ms: 3420,
    },
  },
  {
    kind: "text",
    mode: "voice",
    text: "Yaar ye movie ekdum mast thi, maza aa gaya",
    result: {
      label: "positive",
      model_label: "positive",
      overall_source: "model",
      overall_cues: [],
      confidence: 0.912,
      probabilities: { positive: 0.912, neutral: 0.071, negative: 0.017 },
      low_confidence: false,
      cleaned_text: "yaar ye movie ekdum mast thi maza aa gaya",
      words: words([
        ["yaar", 0.011],
        ["ye", 0.002],
        ["movie", 0.018],
        ["ekdum", 0.043],
        ["mast", 0.186],
        ["thi", 0.004],
        ["maza", 0.121],
        ["aa", 0.009],
        ["gaya", 0.016],
      ]),
      languages: langs([
        ["Yaar", "hi"],
        ["ye", "hi"],
        ["movie", "en"],
        ["ekdum", "hi"],
        ["mast", "hi"],
        ["thi", "hi"],
        ["maza", "hi"],
        ["aa", "hi"],
        ["gaya", "hi"],
      ]),
      cmi: 11.1,
      switches: 2,
      clauses: [],
      mixed: false,
      time_ms: 2860,
    },
  },
  {
    kind: "file",
    fileName: "reviews.csv",
    result: {
      items: [
        {
          text: "Product accha hai but delivery bahut late thi",
          label: "neutral",
          confidence: 0.724,
        },
        {
          text: "Yaar ye movie ekdum mast thi, maza aa gaya 😍",
          label: "positive",
          confidence: 0.931,
        },
        {
          text: "Bakwas service, paisa waste, kabhi mat lena",
          label: "negative",
          confidence: 0.957,
        },
        {
          text: "Kal meeting 10 baje hai office mein",
          label: "neutral",
          confidence: 0.884,
        },
        {
          text: "Customer care wale phone hi nahi uthate 😡",
          label: "negative",
          confidence: 0.902,
        },
        {
          text: "Packing achhi thi aur product bhi original nikla",
          label: "positive",
          confidence: 0.938,
        },
        {
          text: "Order cancel kar diya, refund abhi tak nahi aaya",
          label: "negative",
          confidence: 0.911,
        },
        {
          text: "Price thoda zyada hai lekin quality theek hai",
          label: "neutral",
          confidence: 0.612,
        },
      ],
      counts: { positive: 2, neutral: 3, negative: 3 },
      time_ms: 6120,
    },
  },
];

type Phase = "input" | "thinking" | "done";

const TYPE_MS = 40;
const FILE_TICKS = 14;
const STEP_MS = 650;
const HOLD_MS = 5200;

const SCROLL_DELAY_MS = 1600;

const noop = () => {};

function useOverflow(
  viewportRef: React.RefObject<HTMLDivElement | null>,
  contentRef: React.RefObject<HTMLDivElement | null>,
) {
  const [overflow, setOverflow] = useState(0);
  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    const content = contentRef.current;
    if (!viewport || !content) return;
    const measure = () =>
      setOverflow(Math.max(0, content.offsetHeight - viewport.clientHeight));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    observer.observe(content);
    return () => observer.disconnect();
  }, [viewportRef, contentRef]);
  return overflow;
}

export function HeroPreview() {
  const reduce = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const overflow = useOverflow(viewportRef, contentRef);
  const [scrolled, setScrolled] = useState(false);
  const inView = useInView(rootRef, { amount: 0.2 });
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>(reduce ? "done" : "input");
  const [tick, setTick] = useState(0);
  const [step, setStep] = useState(0);
  const [round, setRound] = useState(0);

  const demo = DEMOS[index];
  const chars = demo.kind === "text" ? Array.from(demo.text) : [];
  const inputTicks = demo.kind === "text" ? chars.length : FILE_TICKS;
  const steps =
    demo.kind === "text" ? TEXT_STEPS : fileSteps(demo.result.items.length);

  useEffect(() => {
    if (reduce || !inView) return;
    let timer: ReturnType<typeof setTimeout>;
    if (phase === "input") {
      timer =
        tick < inputTicks
          ? setTimeout(() => setTick((t) => t + 1), TYPE_MS * 2.2)
          : setTimeout(() => setPhase("thinking"), 600);
    } else if (phase === "thinking") {
      timer =
        step < steps.length - 1
          ? setTimeout(() => setStep((s) => s + 1), STEP_MS)
          : setTimeout(() => setPhase("done"), STEP_MS);
    } else {
      timer = setTimeout(() => {
        setIndex((i) => (i + 1) % DEMOS.length);
        setTick(0);
        setStep(0);
        setRound((r) => r + 1);
        setScrolled(false);
        setPhase("input");
      }, HOLD_MS);
    }
    return () => clearTimeout(timer);
  }, [phase, tick, inputTicks, step, steps.length, reduce, inView]);

  useEffect(() => {
    if (phase !== "done" || reduce || !inView) return;
    const timer = setTimeout(() => setScrolled(true), SCROLL_DELAY_MS);
    return () => clearTimeout(timer);
  }, [phase, reduce, inView]);

  const offset = phase === "done" && !scrolled ? 0 : -overflow;

  const sent = phase !== "input";
  const mode: Mode = demo.kind === "file" ? "file" : demo.mode;
  const typed =
    demo.kind === "text" && !sent ? chars.slice(0, tick).join("") : "";
  const speaking = demo.kind === "text" && demo.mode === "voice" && !sent;

  const voice: Voice = {
    supported: true,
    blocked: false,
    listening: speaking && tick < inputTicks,
    interim: "",
    error: null,
    start: noop,
    stop: noop,
    clearError: noop,
  };

  const status = phase === "done" ? "done" : "thinking";
  const turn: Turn | undefined = !sent
    ? undefined
    : demo.kind === "text"
      ? {
          id: round,
          kind: "text",
          text: demo.text,
          spoken: demo.mode === "voice",
          status,
          step,
          thoughtMs: demo.result.time_ms,
          result: phase === "done" ? demo.result : undefined,
        }
      : {
          id: round,
          kind: "file",
          fileName: demo.fileName,
          texts: demo.result.items.map((item) => item.text),
          status,
          step,
          thoughtMs: demo.result.time_ms,
          result: phase === "done" ? demo.result : undefined,
        };

  return (
    <div
      ref={rootRef}
      className="rounded-[1.6rem] border border-line bg-white/60 p-1.5 shadow-[0_30px_80px_-20px_rgb(29_29_31/0.18)] sm:p-2"
    >
      <p className="sr-only">
        A looping demo of the ToneLens analyze page: a review is typed, spoken
        or uploaded, ToneLens thinks through its steps and shows the mood, each
        part of the review and the language of every word.
      </p>
      <div
        inert
        className="overflow-hidden rounded-[1.25rem] border border-line bg-page text-left"
      >
        <div className="flex h-12 items-center justify-between gap-3 border-b border-line bg-white px-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <Logo withText={false} className="[&_svg]:size-6" />
            <span className="truncate text-sm font-medium text-ink">
              ToneLens Analyze
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-2.5 py-1 text-xs text-ink-soft">
              <span className="size-1.5 rounded-full bg-positive" />
              Model live
            </span>
            <span className="hidden items-center gap-1 rounded-full border border-line bg-white px-2.5 py-1 text-xs text-ink-soft sm:inline-flex">
              <Code2 className="size-3.5" aria-hidden="true" /> API
            </span>
          </div>
        </div>

        <div className="grid gap-6 p-3 sm:p-5 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-8 lg:p-6">
          <div className="flex h-[34rem] min-w-0 flex-col sm:h-[36rem]">
            <div
              ref={viewportRef}
              className="relative min-h-0 flex-1 overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_6%,black_94%,transparent)]"
            >
              <motion.div
                ref={contentRef}
                className="absolute inset-x-0 top-0 flex min-h-full flex-col justify-end px-1 pt-4 pb-5"
                initial={false}
                animate={{ y: offset }}
                transition={
                  phase === "done" && scrolled
                    ? { duration: 2.6, ease: [0.45, 0, 0.25, 1] }
                    : { duration: 0 }
                }
              >
                {turn && (
                  <TurnView
                    key={`${turn.kind}-${round}`}
                    turn={turn}
                    onRetry={noop}
                  />
                )}
              </motion.div>
            </div>
            <div className="shrink-0">
              <Composer
                mode={mode}
                onMode={noop}
                text={typed}
                setText={noop}
                busy={sent && phase !== "done"}
                voice={voice}
                textareaRef={textareaRef}
                onSend={noop}
                onFile={noop}
              />
            </div>
          </div>

          <LensPanel turn={turn} onTry={noop} busy={false} />
        </div>
      </div>
    </div>
  );
}
