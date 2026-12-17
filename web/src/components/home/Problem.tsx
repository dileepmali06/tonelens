"use client";

import {
  Check,
  Languages,
  type LucideIcon,
  Smile,
  SpellCheck,
  X,
} from "lucide-react";
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
} from "motion/react";
import { useEffect, useRef, useState } from "react";

import { Assemble, AssembleItem } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { cn } from "@/lib/utils";

type Mood = "Positive" | "Negative";

const REVIEWS: {
  parts: { text: string; hindi?: boolean }[];
  mood: Mood;
  missed: string;
}[] = [
  {
    parts: [
      { text: "Khana bilkul " },
      { text: "bekaar", hindi: true },
      { text: " tha, never again" },
    ],
    mood: "Negative",
    missed: "bekaar",
  },
  {
    parts: [
      { text: "Movie ekdum " },
      { text: "mast", hindi: true },
      { text: " thi, full " },
      { text: "paisa vasool", hindi: true },
    ],
    mood: "Positive",
    missed: "mast, paisa vasool",
  },
  {
    parts: [
      { text: "Bakwas", hindi: true },
      { text: " service 😡 paisa " },
      { text: "barbaad", hindi: true },
    ],
    mood: "Negative",
    missed: "bakwas, barbaad",
  },
];

const REASONS: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: Languages,
    title: "Two Languages, One Sentence",
    text: "Hindi typed in English letters is unknown to English tools.",
  },
  {
    icon: SpellCheck,
    title: "No Fixed Spelling",
    text: "nahi, nhi and nai mean the same, so word lists miss them.",
  },
  {
    icon: Smile,
    title: "Emojis Carry Feeling",
    text: "A 😂 or 😡 often says more than the words around it.",
  },
];

const CYCLE_MS = 4800;
const EASE = [0.2, 0.8, 0.2, 1] as const;

export function Problem() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.5 });
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (reduce || !inView) return;
    const timer = setTimeout(
      () => setActive((n) => (n + 1) % REVIEWS.length),
      CYCLE_MS,
    );
    return () => clearTimeout(timer);
  }, [active, reduce, inView]);

  const review = REVIEWS[active];

  return (
    <Section id="why">
      <SectionHeading
        eyebrow="The Problem"
        title="English Tools Get Hinglish Wrong"
        description="Write “service bakwas thi” and most sentiment tools call it neutral. They skip the Hindi words, and that is where the feeling is."
      />

      <div
        ref={ref}
        className="grid items-center gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,9rem)_minmax(0,1fr)] lg:gap-0"
      >
        <div className="rounded-(--radius-card) border border-line bg-white p-5 shadow-glass sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-muted">A real Hinglish review</p>
            <div
              className="flex gap-1.5"
              role="tablist"
              aria-label="Example reviews"
            >
              {REVIEWS.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  role="tab"
                  aria-selected={i === active}
                  aria-label={`Review ${i + 1}`}
                  onClick={() => setActive(i)}
                  className={cn(
                    "h-2 rounded-full transition-all",
                    i === active
                      ? "w-6 bg-brand-600"
                      : "w-2 bg-ink/15 hover:bg-ink/30",
                  )}
                />
              ))}
            </div>
          </div>
          <div className="mt-3 min-h-16">
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={active}
                className="text-xl leading-snug text-ink sm:text-2xl"
                initial={reduce ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.3, ease: EASE }}
              >
                “
                {review.parts.map((part, i) =>
                  part.hindi ? (
                    <mark
                      key={i}
                      className="rounded bg-brand-50 px-1 text-brand-800"
                    >
                      {part.text}
                    </mark>
                  ) : (
                    <span key={i}>{part.text}</span>
                  ),
                )}
                ”
              </motion.p>
            </AnimatePresence>
          </div>
          <p className="mt-4 flex items-center gap-2 text-sm text-muted">
            <mark className="rounded bg-brand-50 px-1.5 text-brand-800">
              Hindi
            </mark>
            words carry the feeling
          </p>
        </div>

        <Fork reduce={reduce} />

        <div className="relative grid gap-4 pl-8 sm:grid-cols-2 sm:pl-0 lg:grid-cols-1">
          <PhoneBranch reduce={reduce} />
          <Outcome
            tone="wrong"
            label="English sentiment tool"
            verdict="Neutral"
            note={`Skips ${review.missed}, so it finds nothing to go on.`}
            animKey={active}
          />
          <Outcome
            tone="right"
            label="What it really means"
            verdict={review.mood}
            note="Read with the Hindi words, the feeling is clear."
            animKey={active}
          />
        </div>
      </div>

      <Assemble className="mt-10 grid gap-6 border-t border-line pt-8 lg:grid-cols-3">
        {REASONS.map(({ icon: Icon, title, text }, i) => (
          <AssembleItem key={title} index={i} className="flex gap-3.5">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
              <Icon className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="font-semibold text-ink">{title}</h3>
              <p className="mt-0.5 text-muted">{text}</p>
            </div>
          </AssembleItem>
        ))}
      </Assemble>
      <p className="mt-6 text-sm text-muted">
        Tested with VADER, a popular open-source English sentiment tool. It
        scored all three reviews 0.00.
      </p>
    </Section>
  );
}

function Fork({ reduce }: { reduce: boolean | null }) {
  const draw = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { pathLength: 0 },
          whileInView: { pathLength: 1 },
          viewport: { once: false, amount: 0.6 },
          transition: { duration: 1, delay, ease: "easeInOut" as const },
        };
  return (
    <>
      <svg
        className="hidden h-56 w-full lg:block"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <motion.path
          d="M 0 50 C 50 50, 50 20, 100 20"
          fill="none"
          stroke="var(--color-neutral)"
          strokeOpacity={0.45}
          strokeWidth={2}
          strokeDasharray="5 5"
          vectorEffect="non-scaling-stroke"
          {...draw(0.2)}
        />
        <motion.path
          d="M 0 50 C 50 50, 50 80, 100 80"
          fill="none"
          stroke="var(--color-brand-500)"
          strokeWidth={2.5}
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          {...draw(0.5)}
        />
      </svg>
      <svg
        className="mx-auto hidden h-14 w-1/2 sm:block lg:hidden"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <motion.path
          d="M 50 0 C 50 50, 0 50, 0 100"
          fill="none"
          stroke="var(--color-neutral)"
          strokeOpacity={0.45}
          strokeWidth={2}
          strokeDasharray="5 5"
          vectorEffect="non-scaling-stroke"
          {...draw(0.2)}
        />
        <motion.path
          d="M 50 0 C 50 50, 100 50, 100 100"
          fill="none"
          stroke="var(--color-brand-500)"
          strokeWidth={2.5}
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          {...draw(0.5)}
        />
      </svg>
    </>
  );
}

function PhoneBranch({ reduce }: { reduce: boolean | null }) {
  const draw = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { pathLength: 0 },
          whileInView: { pathLength: 1 },
          viewport: { once: false, amount: 0.5 },
          transition: { duration: 0.9, delay, ease: "easeInOut" as const },
        };
  return (
    <div
      className="absolute -top-4 bottom-0 left-0 w-8 sm:hidden"
      aria-hidden="true"
    >
      <svg
        className="size-full"
        viewBox="0 0 32 100"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <motion.path
          d="M 10 0 V 20 C 10 27, 14 27, 32 27"
          fill="none"
          stroke="var(--color-neutral)"
          strokeOpacity={0.45}
          strokeWidth={2}
          strokeDasharray="5 5"
          vectorEffect="non-scaling-stroke"
          {...draw(0.1)}
        />
        <motion.path
          d="M 10 0 V 70 C 10 77, 14 77, 32 77"
          fill="none"
          stroke="var(--color-brand-500)"
          strokeWidth={2.5}
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          {...draw(0.35)}
        />
      </svg>
    </div>
  );
}

function Outcome({
  tone,
  label,
  verdict,
  note,
  animKey,
}: {
  tone: "wrong" | "right";
  label: string;
  verdict: string;
  note: string;
  animKey: number;
}) {
  const right = tone === "right";
  const pill = right
    ? verdict === "Positive"
      ? "bg-positive-soft text-positive"
      : "bg-negative-soft text-negative"
    : "bg-neutral-soft text-neutral";
  return (
    <div
      className={cn(
        "rounded-(--radius-card) border bg-white p-5 shadow-glass",
        right ? "border-brand-300" : "border-dashed border-ink/20",
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted">{label}</p>
        <span
          className={cn(
            "inline-flex items-center gap-1 text-sm font-medium",
            right ? "text-positive" : "text-negative",
          )}
        >
          {right ? (
            <Check className="size-4" aria-hidden="true" />
          ) : (
            <X className="size-4" aria-hidden="true" />
          )}
          {right ? "Right" : "Wrong"}
        </span>
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={animKey}
          initial={{ opacity: 0, x: 8 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -8 }}
          transition={{ duration: 0.3, delay: right ? 0.1 : 0, ease: EASE }}
        >
          <span
            className={cn(
              "mt-2 inline-block rounded-full px-3 py-1 text-lg font-semibold",
              pill,
            )}
          >
            {verdict}
          </span>
          <p className="mt-2 text-[0.95rem] text-muted">{note}</p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
