"use client";

import { ArrowRight, ChevronRight, Mic } from "lucide-react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type Variants,
} from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { HeroPreview } from "@/components/home/HeroPreview";
import { ButtonLink } from "@/components/ui/Button";

const EASE = [0.2, 0.8, 0.2, 1] as const;
const TAGS = [
  "sentiment / positive",
  "language / hi + en",
  "confidence / 80.6%",
];

const lineVariants: Variants = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
};
const partVariants: Variants = {
  hidden: { opacity: 0, y: 22, filter: "blur(8px)" },
  shown: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.7, ease: EASE },
  },
};

export function Hero() {
  const reduce = useReducedMotion();
  const studioRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: studioRef,
    offset: ["start end", "start 40%"],
  });
  const rotateX = useTransform(scrollYProgress, [0, 1], [8, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.97, 1]);

  return (
    <section className="relative overflow-hidden pb-12 pt-32 sm:pt-40 lg:pb-16">
      <GridBackground />

      <div className="container-site relative text-center">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE }}
        >
          <Link
            href="/analyze"
            className="group inline-flex items-center gap-2.5 rounded-full border border-line bg-white py-1 pl-1 pr-3 text-sm text-ink-soft shadow-sm transition-colors hover:text-ink"
          >
            <span className="rounded-full bg-brand-50 px-2 py-0.5 font-mono text-xs font-medium text-brand-700">
              New
            </span>
            New model, better at reviews that say “nahi”
            <ChevronRight
              className="size-4 text-muted transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </motion.div>

        <motion.h1
          className="mx-auto mt-10 max-w-4xl text-display font-semibold tracking-[-0.035em] text-ink"
          variants={lineVariants}
          initial={reduce ? false : "hidden"}
          animate="shown"
        >
          <motion.span variants={partVariants} className="block">
            Read the tone of <SelectedWord>Hinglish</SelectedWord>
          </motion.span>
          <motion.span variants={partVariants} className="block text-ink/45">
            the way people really write it.
          </motion.span>
        </motion.h1>

        <motion.p
          className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-muted"
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.35, ease: EASE }}
        >
          ToneLens reads Hindi-English reviews, comments and tweets, tells you
          if they are positive, negative or neutral, which part of a review is
          the problem, and the words behind every decision.
        </motion.p>

        <motion.div
          className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row"
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.5, ease: EASE }}
        >
          <ButtonLink href="/analyze" className="w-full sm:w-auto">
            Analyze Your Text
            <ArrowRight className="size-4" aria-hidden="true" />
          </ButtonLink>
          <ButtonLink
            href="/analyze#voice"
            variant="glass"
            className="w-full border border-line shadow-sm sm:w-auto"
          >
            <Mic className="size-4 text-brand-600" aria-hidden="true" />
            Try Voice Typing
          </ButtonLink>
        </motion.div>
        <motion.p
          className="mt-4 text-sm text-muted"
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.7, delay: 0.65 }}
        >
          Free to use · No sign-up · Understands emojis
        </motion.p>

        <motion.div
          ref={studioRef}
          className="relative mx-auto mt-14 max-w-6xl sm:mt-16"
          style={
            reduce
              ? undefined
              : {
                  rotateX,
                  scale,
                  transformPerspective: 1600,
                  transformOrigin: "50% 0%",
                }
          }
          initial={reduce ? false : { opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.7, ease: EASE }}
        >
          <HeroPreview />
        </motion.div>
      </div>
    </section>
  );
}

function SelectedWord({ children }: { children: string }) {
  const reduce = useReducedMotion();
  const [tag, setTag] = useState(0);

  useEffect(() => {
    if (reduce) return;
    const timer = setInterval(() => setTag((t) => (t + 1) % TAGS.length), 2800);
    return () => clearInterval(timer);
  }, [reduce]);

  return (
    <span className="relative inline-block px-[0.1em] text-brand-600">
      <motion.span
        aria-hidden="true"
        className="absolute inset-y-[0.04em] inset-x-0 rounded-[0.1em] border border-brand-500/70 bg-brand-500/[0.06]"
        initial={reduce ? false : { opacity: 0, scale: 1.06 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.7, type: "spring", stiffness: 220, damping: 22 }}
      >
        {[
          "-left-1 -top-1",
          "-right-1 -top-1",
          "-bottom-1 -left-1",
          "-bottom-1 -right-1",
        ].map((pos) => (
          <i
            key={pos}
            className={`absolute size-[7px] rounded-[1px] border border-brand-500 bg-white ${pos}`}
          />
        ))}
        <span className="absolute bottom-full right-0 mb-2.5 hidden h-6 overflow-hidden sm:block">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={TAGS[tag]}
              className="block whitespace-nowrap rounded-md bg-ink px-2 py-0.5 font-mono text-[0.78rem] font-normal tracking-normal text-white"
              initial={{ y: 16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -16, opacity: 0 }}
              transition={{ duration: 0.35, ease: EASE }}
            >
              {TAGS[tag]}
            </motion.span>
          </AnimatePresence>
        </span>
      </motion.span>
      <span className="relative">{children}</span>
    </span>
  );
}

function GridBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-0"
      style={{
        backgroundImage:
          "linear-gradient(to right, rgb(29 29 31 / 0.05) 1px, transparent 1px), linear-gradient(to bottom, rgb(29 29 31 / 0.05) 1px, transparent 1px)",
        backgroundSize: "56px 56px",
        maskImage:
          "radial-gradient(ellipse 70% 55% at 50% 30%, black 30%, transparent 75%)",
        WebkitMaskImage:
          "radial-gradient(ellipse 70% 55% at 50% 30%, black 30%, transparent 75%)",
      }}
    />
  );
}
