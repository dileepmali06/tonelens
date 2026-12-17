"use client";

import { motion, useReducedMotion } from "motion/react";

import { Assemble, AssembleItem, Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { MODEL_SCORES } from "@/lib/site";
import { cn } from "@/lib/utils";

type Family = "classic" | "deep" | "transformer";

const FAMILY: Record<string, Family> = {
  MuRIL: "transformer",
  mBERT: "transformer",
  BiLSTM: "deep",
  "Linear SVM": "classic",
  "Logistic Regression": "classic",
  "Naive Bayes": "classic",
};

const FAMILY_META: Record<Family, { label: string; dot: string }> = {
  classic: { label: "Classic ML", dot: "bg-ink/35" },
  deep: { label: "Deep Learning", dot: "bg-mint-700" },
  transformer: { label: "Transformer", dot: "bg-brand-600" },
};

const MIN = 65.5;
const MAX = 71.5;
const TICKS = [66, 67, 68, 69, 70, 71];
const pct = (v: number) => ((v - MIN) / (MAX - MIN)) * 100;

const MODELS = [...MODEL_SCORES].sort((a, b) => a.score - b.score);

const STATS = [
  {
    value: "70.37%",
    label: "Accuracy",
    text: "on 3,000 tweets it had never seen",
  },
  {
    value: "+2.1",
    label: "Points Over mBERT",
    text: "MuRIL also learned Indian languages typed in English letters",
  },
  {
    value: "~2.5 s",
    label: "Per Analysis",
    text: "with word explanations, on a normal cloud CPU",
  },
];

const EASE = [0.2, 0.8, 0.2, 1] as const;

export function Results() {
  return (
    <Section id="results">
      <SectionHeading
        eyebrow="Why MuRIL"
        title="We Tested Six Models. MuRIL Won."
        description="All six learned from the same 14,000 tweets and were tested on the same 3,000. The scores are close, so here they are up close."
      />

      <Reveal>
        <div className="rounded-(--radius-card) border border-line bg-white p-5 shadow-glass sm:p-7">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="font-semibold text-ink">Macro-F1 Score</h3>
              <p className="text-sm text-muted">
                Higher is better. SentiMix test set, SemEval-2020 Task 9.
              </p>
            </div>
            <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
              {(Object.keys(FAMILY_META) as Family[]).map((f) => (
                <li key={f} className="flex items-center gap-1.5">
                  <span
                    className={cn("size-2.5 rounded-full", FAMILY_META[f].dot)}
                    aria-hidden="true"
                  />
                  {FAMILY_META[f].label}
                </li>
              ))}
            </ul>
          </div>

          <ZoomedScale />
          <VerticalScale />
        </div>
      </Reveal>

      <Assemble className="mt-4 grid overflow-hidden rounded-(--radius-card) border border-line bg-white md:grid-cols-3">
        {STATS.map((stat, i) => (
          <AssembleItem
            key={stat.label}
            index={i}
            className={cn(
              "px-6 py-5",
              i > 0 && "border-t border-line md:border-t-0 md:border-l",
            )}
          >
            <p className="text-3xl font-semibold tracking-tight text-ink">
              {stat.value}
            </p>
            <p className="mt-1 font-medium text-ink-soft">{stat.label}</p>
            <p className="text-[0.95rem] text-muted">{stat.text}</p>
          </AssembleItem>
        ))}
      </Assemble>
    </Section>
  );
}

function LensTop() {
  const reduce = useReducedMotion();
  return (
    <div aria-hidden="true">
      <div className="relative">
        <div className="h-2 rounded-full bg-gray-100" />
        <div
          className="absolute -top-1 h-4 rounded-md border-2 border-brand-500 bg-brand-100"
          style={{ left: `${MIN}%`, width: `${MAX - MIN}%` }}
        />
        <div className="mt-1.5 flex justify-between text-xs text-muted">
          <span>0</span>
          <span>50</span>
          <span>100</span>
        </div>
      </div>

      <svg
        className="-mt-4 h-20 w-full"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        <motion.path
          d={`M ${MIN} 0 L ${MAX} 0 C ${MAX} 60, 100 40, 100 100 L 0 100 C 0 40, ${MIN} 60, ${MIN} 0 Z`}
          fill="var(--color-brand-50)"
          initial={reduce ? false : { opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: false }}
          transition={{ duration: 0.6, delay: 0.6 }}
        />
        {[
          `M ${MIN} 0 C ${MIN} 60, 0 40, 0 100`,
          `M ${MAX} 0 C ${MAX} 60, 100 40, 100 100`,
        ].map((d) => (
          <motion.path
            key={d}
            d={d}
            fill="none"
            stroke="var(--color-brand-400)"
            strokeWidth={1.5}
            vectorEffect="non-scaling-stroke"
            initial={reduce ? false : { pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: false }}
            transition={{ duration: 0.8, ease: "easeInOut" }}
          />
        ))}
      </svg>
    </div>
  );
}

function ZoomedScale() {
  const reduce = useReducedMotion();
  return (
    <div className="mt-8 hidden md:block" aria-hidden="true">
      <LensTop />

      <div className="relative rounded-(--radius-control) border border-brand-200 bg-brand-50/60 px-6 pt-16 pb-24 lg:px-10">
        <div className="relative">
          <div className="h-0.5 rounded-full bg-brand-200" />
          {TICKS.map((t) => (
            <span
              key={t}
              className="absolute top-[-0.25rem] h-2.5 w-px bg-brand-300"
              style={{ left: `${pct(t)}%` }}
            >
              <span className="absolute top-[5.25rem] -translate-x-1/2 text-xs text-muted tabular-nums">
                {t}
              </span>
            </span>
          ))}
          {MODELS.map((model, i) => {
            const family = FAMILY[model.name] ?? "classic";
            const above = i % 2 === 1;
            return (
              <motion.div
                key={model.name}
                className="absolute top-0 flex -translate-x-1/2 flex-col items-center"
                style={{ left: `${pct(model.score)}%` }}
                initial={reduce ? false : { opacity: 0, y: above ? -14 : 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false }}
                transition={{
                  delay: 0.9 + i * 0.12,
                  duration: 0.5,
                  ease: EASE,
                }}
              >
                <span
                  className={cn(
                    "absolute -translate-y-1/2 rounded-full border-[3px] border-white shadow-glass",
                    model.best
                      ? "size-5 bg-brand-600"
                      : cn("size-3.5", FAMILY_META[family].dot),
                  )}
                />
                {model.best && !reduce && (
                  <motion.span
                    className="absolute size-5 -translate-y-1/2 rounded-full bg-brand-500/40"
                    initial={{ scale: 1, opacity: 0.8 }}
                    whileInView={{ scale: 2.6, opacity: 0 }}
                    viewport={{ once: false }}
                    transition={{ delay: 1.8, duration: 1.2, repeat: 2 }}
                  />
                )}
                <span
                  className={cn(
                    "absolute flex flex-col items-center whitespace-nowrap",
                    above ? "bottom-3 mb-1" : "top-3 mt-5",
                  )}
                >
                  <span
                    className={cn(
                      "text-sm",
                      model.best
                        ? "font-semibold text-brand-800"
                        : "text-ink-soft",
                    )}
                  >
                    {model.name}
                  </span>
                  <span
                    className={cn(
                      "text-sm tabular-nums",
                      model.best
                        ? "font-semibold text-brand-800"
                        : "text-muted",
                    )}
                  >
                    {model.score.toFixed(2)}
                  </span>
                </span>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function VerticalScale() {
  const reduce = useReducedMotion();
  return (
    <div className="mt-6 md:hidden">
      <LensTop />
      <div className="rounded-(--radius-control) border border-brand-200 bg-brand-50/60 px-4 py-8">
        <div className="relative ml-12 h-[22rem] border-l-2 border-brand-200">
          {[71, 69, 67].map((t) => (
            <span
              key={t}
              className="absolute -left-10 -translate-y-1/2 text-xs text-muted tabular-nums"
              style={{ top: `${100 - pct(t)}%` }}
              aria-hidden="true"
            >
              {t}
            </span>
          ))}
          <ul>
            {MODELS.map((model, i) => {
              const family = FAMILY[model.name] ?? "classic";
              return (
                <motion.li
                  key={model.name}
                  className="absolute left-0 flex -translate-y-1/2 items-center gap-3"
                  style={{ top: `${100 - pct(model.score)}%` }}
                  initial={reduce ? false : { opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: false }}
                  transition={{
                    delay: 0.2 + i * 0.1,
                    duration: 0.4,
                    ease: EASE,
                  }}
                >
                  <span
                    className={cn(
                      "-ml-[0.5625rem] rounded-full border-[3px] border-white shadow-glass",
                      model.best
                        ? "size-5 -ml-[0.6875rem] bg-brand-600"
                        : cn("size-4", FAMILY_META[family].dot),
                    )}
                  />
                  <span
                    className={cn(
                      "text-[0.95rem]",
                      model.best
                        ? "font-semibold text-brand-800"
                        : "text-ink-soft",
                    )}
                  >
                    {model.name}
                  </span>
                  <span
                    className={cn(
                      "text-[0.95rem] tabular-nums",
                      model.best
                        ? "font-semibold text-brand-800"
                        : "text-muted",
                    )}
                  >
                    {model.score.toFixed(2)}
                  </span>
                </motion.li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
