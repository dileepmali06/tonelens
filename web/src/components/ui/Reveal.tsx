"use client";

import { motion, type Variants, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

const SETTLE = {
  type: "spring",
  stiffness: 110,
  damping: 20,
  mass: 0.8,
} as const;
const LEAVE = { duration: 0.45, ease: [0.4, 0, 0.6, 1] } as const;
const VIEWPORT = { once: false, amount: 0.15 } as const;

type From = "left" | "right" | "bottom";

const OFFSET: Record<From, { x: number; y: number; rotate: number }> = {
  left: { x: -90, y: 20, rotate: -2 },
  right: { x: 90, y: 20, rotate: 2 },
  bottom: { x: 0, y: 60, rotate: 0 },
};

const revealVariants: Variants = {
  hidden: ({ from }: { from: From; delay: number }) => ({
    opacity: 0,
    scale: 0.97,
    ...OFFSET[from],
    transition: LEAVE,
  }),
  shown: ({ delay }: { from: From; delay: number }) => ({
    opacity: 1,
    x: 0,
    y: 0,
    rotate: 0,
    scale: 1,
    transition: { ...SETTLE, delay },
  }),
};

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  from?: From;
}

export function Reveal({
  children,
  className,
  delay = 0,
  from = "bottom",
}: RevealProps) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      custom={{ from, delay }}
      variants={revealVariants}
      initial={reduce ? false : "hidden"}
      whileInView="shown"
      viewport={VIEWPORT}
    >
      {children}
    </motion.div>
  );
}

const SCATTER = [
  { x: -110, y: 50, rotate: -5 },
  { x: 110, y: 50, rotate: 5 },
  { x: -80, y: 80, rotate: 4 },
  { x: 80, y: 80, rotate: -4 },
  { x: -120, y: 30, rotate: 3 },
  { x: 120, y: 30, rotate: -3 },
];

const groupVariants: Variants = {
  hidden: { transition: { staggerChildren: 0.04, staggerDirection: -1 } },
  shown: { transition: { staggerChildren: 0.08 } },
};

const itemVariants: Variants = {
  hidden: (i: number) => ({
    opacity: 0,
    scale: 0.94,
    ...SCATTER[i % SCATTER.length],
    transition: LEAVE,
  }),
  shown: { opacity: 1, x: 0, y: 0, rotate: 0, scale: 1, transition: SETTLE },
};

export function Assemble({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      variants={groupVariants}
      initial={reduce ? false : "hidden"}
      whileInView="shown"
      viewport={VIEWPORT}
    >
      {children}
    </motion.div>
  );
}

export function AssembleItem({
  children,
  className,
  index,
}: {
  children: ReactNode;
  className?: string;
  index: number;
}) {
  return (
    <motion.div className={className} variants={itemVariants} custom={index}>
      {children}
    </motion.div>
  );
}
