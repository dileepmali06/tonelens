"use client";

import { ArrowRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import type { ReactNode } from "react";

import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { cn } from "@/lib/utils";

const EASE = [0.2, 0.8, 0.2, 1] as const;
const DRAW_S = 1.8;

const STEPS: {
  title: string;
  text: string;
  chip: ReactNode;
  x: number;
  y: number;
}[] = [
  {
    title: "Tidy the Text",
    text: "Short forms are spelled out and emojis become words.",
    chip: (
      <>
        bhut{" "}
        <ArrowRight className="inline size-3.5 text-muted" aria-hidden="true" />{" "}
        bahut
      </>
    ),
    x: 6,
    y: 64,
  },
  {
    title: "Tag Each Word",
    text: "Every word is marked Hindi or English to see how mixed the text is.",
    chip: (
      <>
        mast <span className="text-brand-700">HI</span> · movie{" "}
        <span className="text-mint-700">EN</span>
      </>
    ),
    x: 30,
    y: 52,
  },
  {
    title: "Read the Review",
    text: "MuRIL reads the whole review, then each part on its own, and picks a mood.",
    chip: <span className="text-positive">Positive ✓</span>,
    x: 54,
    y: 36,
  },
  {
    title: "Show the Reason",
    text: "The words that changed the answer most are highlighted.",
    chip: <span className="rounded bg-positive px-1 text-white">mast</span>,
    x: 78,
    y: 16,
  },
];

function curvePath() {
  const pts = STEPS.map((s) => [s.x * 10, s.y] as const);
  let d = `M 0 ${pts[0][1] + 10} C ${pts[0][0] * 0.5} ${pts[0][1] + 10}, ${pts[0][0] * 0.5} ${pts[0][1]}, ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x1, y1] = pts[i - 1];
    const [x2, y2] = pts[i];
    const h = (x2 - x1) * 0.5;
    d += ` C ${x1 + h} ${y1}, ${x2 - h} ${y2}, ${x2} ${y2}`;
  }
  const [lx, ly] = pts[pts.length - 1];
  d += ` C ${lx + 60} ${ly}, ${lx + 100} ${ly - 8}, 1000 ${ly - 8}`;
  return d;
}

const PATH = curvePath();

export function Pipeline() {
  const reduce = useReducedMotion();
  const heading = (
    <SectionHeading
      className="mb-0 md:mb-0"
      eyebrow="How It Works"
      title="From Your Words to a Mood, in Four Steps"
      description="This is what happens to your review the moment you press Analyze."
    />
  );
  const cta = (
    <Link
      href="/analyze"
      className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand-600 px-5 py-2.5 font-medium text-white shadow-button transition-colors hover:bg-brand-700"
    >
      Try It Yourself
      <ArrowRight className="size-4" aria-hidden="true" />
    </Link>
  );

  return (
    <Section id="how-it-works">
      <div className="relative hidden h-136 lg:block">
        <div className="absolute top-0 left-0 w-[40%]">
          {heading}
          {cta}
        </div>

        <svg
          className="absolute inset-0 size-full overflow-visible"
          viewBox="0 0 1000 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <motion.path
            d={PATH}
            fill="none"
            stroke="var(--color-brand-500)"
            strokeWidth={2.5}
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            initial={reduce ? false : { pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: false, amount: 0.4 }}
            transition={{ duration: DRAW_S, ease: "easeInOut" }}
          />
        </svg>

        {STEPS.map((step, i) => (
          <div
            key={step.title}
            className="absolute w-[21%] pr-2"
            style={{ left: `${step.x}%`, top: `${step.y}%` }}
          >
            <motion.span
              className="absolute -top-2.5 -left-2.5 size-5 rounded-full border-4 border-white bg-brand-600 shadow-glass"
              initial={reduce ? false : { scale: 0 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: false }}
              transition={{
                delay: 0.25 + i * (DRAW_S / STEPS.length),
                type: "spring",
                stiffness: 400,
                damping: 18,
              }}
            />
            <StepText
              step={step}
              index={i}
              delay={0.4 + i * (DRAW_S / STEPS.length)}
              className="pt-6"
            />
          </div>
        ))}
      </div>

      <div className="lg:hidden">
        {heading}
        <ol className="mt-8">
          {STEPS.map((step, i) => {
            const x = i % 2 === 0 ? 12 : 36;
            const next = i % 2 === 0 ? 36 : 12;
            const last = i === STEPS.length - 1;
            return (
              <li
                key={step.title}
                className={cn(
                  "relative grid grid-cols-[3rem_minmax(0,1fr)] gap-3",
                  !last && "pb-8",
                )}
              >
                {!last && (
                  <div
                    className="absolute top-3 -bottom-3 left-0 w-12"
                    aria-hidden="true"
                  >
                    <svg
                      className="size-full"
                      viewBox="0 0 48 100"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                    >
                      <motion.path
                        d={`M ${x} 0 C ${x} 55, ${next} 45, ${next} 100`}
                        fill="none"
                        stroke="var(--color-brand-500)"
                        strokeWidth={2.5}
                        strokeLinecap="round"
                        vectorEffect="non-scaling-stroke"
                        initial={reduce ? false : { pathLength: 0 }}
                        whileInView={{ pathLength: 1 }}
                        viewport={{ once: false, amount: 0.5 }}
                        transition={{ duration: 0.8, ease: "easeInOut" }}
                      />
                    </svg>
                  </div>
                )}
                <motion.span
                  className="absolute top-1 size-5 rounded-full border-4 border-white bg-brand-600 shadow-glass"
                  style={{ left: x - 10 }}
                  initial={reduce ? false : { scale: 0 }}
                  whileInView={{ scale: 1 }}
                  viewport={{ once: false }}
                  transition={{ type: "spring", stiffness: 400, damping: 18 }}
                  aria-hidden="true"
                />
                <StepText
                  step={step}
                  index={i}
                  delay={0.1}
                  className="col-start-2"
                />
              </li>
            );
          })}
        </ol>
        {cta}
      </div>
    </Section>
  );
}

function StepText({
  step,
  index,
  delay,
  className,
}: {
  step: (typeof STEPS)[number];
  index: number;
  delay: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: false }}
      transition={{ delay, duration: 0.5, ease: EASE }}
    >
      <div className="relative">
        <span
          className="pointer-events-none absolute -top-5 right-0 text-7xl leading-none font-semibold text-ink/[0.07] select-none"
          aria-hidden="true"
        >
          {index + 1}
        </span>
        <p className="text-sm font-medium text-brand-700">Step {index + 1}</p>
        <h3 className="mt-1 text-lg font-semibold text-ink">{step.title}</h3>
        <p className="mt-1 text-muted">{step.text}</p>
        <p className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-2.5 py-1 font-mono text-sm text-ink-soft">
          {step.chip}
        </p>
      </div>
    </motion.div>
  );
}
