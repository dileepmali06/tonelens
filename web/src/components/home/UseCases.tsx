"use client";

import {
  Headset,
  type LucideIcon,
  Megaphone,
  Newspaper,
  ShoppingBag,
  Smartphone,
  UtensilsCrossed,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import { Logo } from "@/components/ui/Logo";
import { Assemble, AssembleItem, Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { USE_CASES } from "@/lib/site";
import { cn } from "@/lib/utils";

type Mood = (typeof USE_CASES)[number]["mood"];

const ICONS: Record<string, LucideIcon> = {
  "E-commerce": ShoppingBag,
  "Customer Support": Headset,
  "Social Media": Megaphone,
  Apps: Smartphone,
  "Food and Delivery": UtensilsCrossed,
  Research: Newspaper,
};

const BUCKETS: {
  mood: Mood;
  label: string;
  action: string;
  pill: string;
  stroke: string;
}[] = [
  {
    mood: "positive",
    label: "Positive",
    action: "Share the praise",
    pill: "bg-positive-soft text-positive",
    stroke: "var(--color-positive)",
  },
  {
    mood: "neutral",
    label: "Neutral",
    action: "Keep for reports",
    pill: "bg-neutral-soft text-neutral",
    stroke: "var(--color-neutral)",
  },
  {
    mood: "negative",
    label: "Negative",
    action: "Fix these first",
    pill: "bg-negative-soft text-negative",
    stroke: "var(--color-negative)",
  },
];

const SOURCE_EDGE = 27;
const HUB_IN = 50;
const HUB_OUT = 50;
const BUCKET_EDGE = 72;
const sourceY = (i: number) => ((i + 0.5) / USE_CASES.length) * 100;
const bucketY = (i: number) => ((i + 0.5) / BUCKETS.length) * 100;

export function UseCases() {
  const reduce = useReducedMotion();
  return (
    <Section id="use-cases">
      <SectionHeading
        eyebrow="Use Cases"
        title="Every Message, Sorted by Mood"
        description="Reviews, tickets, tweets and chats arrive all mixed up. ToneLens sorts them by mood, so your team knows what to fix first."
      />

      <Reveal className="relative hidden h-136 lg:block">
        <svg
          className="absolute inset-0 size-full"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {USE_CASES.map((item, i) => {
            const y = sourceY(i);
            return (
              <FlowLine
                key={item.title}
                d={`M ${SOURCE_EDGE} ${y} C ${SOURCE_EDGE + 10} ${y}, ${HUB_IN - 12} 50, ${HUB_IN} 50`}
                stroke="var(--color-ink)"
                opacity={0.18}
                delay={i * 0.08}
                reduce={reduce}
              />
            );
          })}
          {BUCKETS.map((bucket, i) => {
            const y = bucketY(i);
            return (
              <FlowLine
                key={bucket.mood}
                d={`M ${HUB_OUT} 50 C ${HUB_OUT + 12} 50, ${BUCKET_EDGE - 10} ${y}, ${BUCKET_EDGE} ${y}`}
                stroke={bucket.stroke}
                opacity={0.7}
                delay={0.7 + i * 0.1}
                reduce={reduce}
              />
            );
          })}
        </svg>

        <ul
          className="absolute inset-y-0 left-0 grid"
          style={{
            width: `${SOURCE_EDGE}%`,
            gridTemplateRows: `repeat(${USE_CASES.length}, 1fr)`,
          }}
        >
          {USE_CASES.map((item) => (
            <li key={item.title} className="flex min-w-0 items-center">
              <SourceCard item={item} />
            </li>
          ))}
        </ul>

        <Hub
          reduce={reduce}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
        />

        <ul
          className="absolute inset-y-0 right-0 grid"
          style={{
            width: `${100 - BUCKET_EDGE}%`,
            gridTemplateRows: `repeat(${BUCKETS.length}, 1fr)`,
          }}
        >
          {BUCKETS.map((bucket) => (
            <li key={bucket.mood} className="flex min-w-0 items-center py-2">
              <BucketCard bucket={bucket} />
            </li>
          ))}
        </ul>
      </Reveal>

      <div className="lg:hidden">
        <Assemble className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {USE_CASES.map((item, i) => (
            <AssembleItem key={item.title} index={i} className="min-w-0">
              <SourceChip item={item} />
            </AssembleItem>
          ))}
        </Assemble>

        <FanSvg
          className="sm:hidden"
          reduce={reduce}
          from={[25, 75]}
          to={[50]}
          grey
        />
        <FanSvg
          className="hidden sm:block"
          reduce={reduce}
          from={[16.7, 50, 83.3]}
          to={[50]}
          grey
        />
        <Hub reduce={reduce} className="mx-auto" />
        <FanSvg reduce={reduce} from={[50]} to={[16.7, 50, 83.3]} />

        <Assemble className="grid grid-cols-3 gap-2.5 sm:gap-3">
          {BUCKETS.map((bucket, i) => (
            <AssembleItem key={bucket.mood} index={i} className="min-w-0">
              <BucketMini bucket={bucket} />
            </AssembleItem>
          ))}
        </Assemble>
      </div>
    </Section>
  );
}

function FanSvg({
  from,
  to,
  grey,
  reduce,
  className,
}: {
  from: number[];
  to: number[];
  grey?: boolean;
  reduce: boolean | null;
  className?: string;
}) {
  const pairs = from.flatMap((a) => to.map((b) => [a, b] as const));
  return (
    <svg
      className={cn("h-14 w-full", className)}
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {pairs.map(([a, b], i) => (
        <FlowLine
          key={`${a}-${b}`}
          d={`M ${a} 0 C ${a} 50, ${b} 50, ${b} 100`}
          stroke={
            grey
              ? "var(--color-ink)"
              : (BUCKETS[i]?.stroke ?? "var(--color-ink)")
          }
          opacity={grey ? 0.2 : 0.7}
          delay={i * 0.08}
          reduce={reduce}
        />
      ))}
    </svg>
  );
}

function SourceChip({ item }: { item: (typeof USE_CASES)[number] }) {
  const Icon = ICONS[item.tag] ?? ShoppingBag;
  return (
    <div className="flex h-full min-w-0 items-center gap-2.5 rounded-control border border-line bg-white px-2.5 py-2.5 shadow-glass">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <p className="min-w-0 text-sm leading-snug font-medium text-ink">
        {item.title}
      </p>
    </div>
  );
}

function BucketMini({ bucket }: { bucket: (typeof BUCKETS)[number] }) {
  const count = USE_CASES.filter((u) => u.mood === bucket.mood).length;
  return (
    <div className="flex h-full flex-col items-center rounded-control border border-line bg-white px-2 py-3 text-center shadow-glass">
      <span
        className={cn(
          "rounded-full px-2.5 py-0.5 text-sm font-semibold",
          bucket.pill,
        )}
      >
        {bucket.label}
      </span>
      <p className="mt-2 text-sm leading-snug font-medium text-ink-soft">
        {bucket.action}
      </p>
      <p className="mt-1 text-xs text-muted">
        {count} {count === 1 ? "message" : "messages"}
      </p>
    </div>
  );
}

function FlowLine({
  d,
  stroke,
  opacity,
  delay,
  reduce,
}: {
  d: string;
  stroke: string;
  opacity: number;
  delay: number;
  reduce: boolean | null;
}) {
  return (
    <>
      <motion.path
        d={d}
        fill="none"
        stroke={stroke}
        strokeOpacity={opacity}
        strokeWidth={1.5}
        vectorEffect="non-scaling-stroke"
        initial={reduce ? false : { pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: false, amount: 0.3 }}
        transition={{ duration: 0.8, delay, ease: "easeInOut" }}
      />

      {!reduce && (
        <motion.path
          d={d}
          fill="none"
          stroke={stroke}
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeDasharray="2 22"
          vectorEffect="non-scaling-stroke"
          initial={{ strokeDashoffset: 0, opacity: 0 }}
          whileInView={{ opacity: 0.9 }}
          animate={{ strokeDashoffset: -48 }}
          viewport={{ once: false }}
          transition={{
            strokeDashoffset: {
              duration: 1.6,
              repeat: Infinity,
              ease: "linear",
            },
            opacity: { delay: delay + 0.8, duration: 0.4 },
          }}
        />
      )}
    </>
  );
}

function SourceCard({ item }: { item: (typeof USE_CASES)[number] }) {
  const Icon = ICONS[item.tag] ?? ShoppingBag;
  return (
    <div className="flex w-full min-w-0 items-center gap-3 rounded-control border border-line bg-white px-3 py-2.5 shadow-glass transition-colors hover:border-brand-200">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
        <Icon className="size-[1.1rem]" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="truncate text-[0.95rem] font-medium text-ink">
          {item.title}
        </p>
        <p className="truncate text-sm text-muted">“{item.example}”</p>
      </div>
    </div>
  );
}

function Hub({
  reduce,
  className,
}: {
  reduce: boolean | null;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center", className)}>
      <div
        role="img"
        aria-label="ToneLens"
        className="relative flex size-24 items-center justify-center rounded-full border border-line bg-white shadow-float"
      >
        {!reduce && (
          <motion.span
            className="absolute inset-0 rounded-full border-2 border-brand-400"
            animate={{ scale: [1, 1.35], opacity: [0.6, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: "easeOut" }}
            aria-hidden="true"
          />
        )}
        <Logo withText={false} bare className="[&_svg]:size-14" />
      </div>
    </div>
  );
}

function BucketCard({ bucket }: { bucket: (typeof BUCKETS)[number] }) {
  const items = USE_CASES.filter((u) => u.mood === bucket.mood);
  return (
    <div className="w-full min-w-0 rounded-card border border-line bg-white p-4 shadow-glass">
      <div className="flex items-center justify-between gap-2">
        <span
          className={cn(
            "rounded-full px-2.5 py-0.5 text-sm font-semibold",
            bucket.pill,
          )}
        >
          {bucket.label}
        </span>
        <span className="text-sm font-medium text-ink-soft">
          {bucket.action}
        </span>
      </div>
      <ul className="mt-2.5 grid gap-1">
        {items.slice(0, 2).map((u) => (
          <li key={u.title} className="truncate text-sm text-muted">
            “{u.example}”
          </li>
        ))}
        {items.length > 2 && (
          <li className="text-sm text-muted">+{items.length - 2} more</li>
        )}
      </ul>
    </div>
  );
}
