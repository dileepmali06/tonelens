"use client";

import { ArrowRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { LINKS } from "@/lib/site";

const RINGS = [
  { size: 64, tint: 0.08 },
  { size: 52, tint: 0.14 },
  { size: 41, tint: 0.24 },
  { size: 31, tint: 0.42 },
  { size: 22, tint: 0.65 },
  { size: 13.5, tint: 1 },
];

export function Cta() {
  const reduce = useReducedMotion();

  return (
    <section className="pb-[var(--section-y)]">
      <div className="container-site">
        <Reveal>
          <div className="relative isolate overflow-hidden rounded-[1.75rem] bg-brand-700 shadow-(--shadow-float)">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 left-1/2 -z-10 size-0 scale-[0.6] lg:top-1/2 lg:right-[10%] lg:bottom-auto lg:left-auto lg:scale-[0.85]"
            >
              {RINGS.map((ring, i) => (
                <motion.span
                  key={ring.size}
                  className="absolute top-0 left-0 rounded-full"
                  style={{
                    width: `${ring.size}rem`,
                    height: `${ring.size}rem`,
                    marginLeft: `${-ring.size / 2}rem`,
                    marginTop: `${-ring.size / 2}rem`,
                    backgroundColor: `rgb(255 255 255 / ${ring.tint})`,
                    boxShadow:
                      i < RINGS.length - 1
                        ? "inset 0 0 0 1px rgb(255 255 255 / 0.12)"
                        : undefined,
                  }}
                  initial={reduce ? false : { scale: 0.6, opacity: 0 }}
                  whileInView={{ scale: 1, opacity: 1 }}
                  viewport={{ once: false }}
                  transition={{
                    delay: 0.15 + (RINGS.length - 1 - i) * 0.08,
                    duration: 0.8,
                    ease: [0.2, 0.8, 0.2, 1],
                  }}
                />
              ))}

              {!reduce && (
                <motion.span
                  className="absolute top-0 left-0 rounded-full border-2 border-white/50"
                  style={{
                    width: "13.5rem",
                    height: "13.5rem",
                    marginLeft: "-6.75rem",
                    marginTop: "-6.75rem",
                  }}
                  animate={{ scale: [1, 4.6], opacity: [0.7, 0] }}
                  transition={{
                    duration: 4,
                    repeat: Infinity,
                    ease: "easeOut",
                    delay: 1.2,
                  }}
                />
              )}
            </div>

            <div className="px-6 pt-12 pb-[17rem] sm:px-12 lg:max-w-[48%] lg:py-20">
              <h2 className="text-heading font-semibold text-white">
                Try It on Your Own Words
              </h2>
              <p className="mt-3 max-w-lg text-white/90">
                Paste a review, a tweet or a chat message. It is free, needs no
                sign-up and answers in about two seconds.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <ButtonLink href="/analyze" variant="white">
                  Start Analyzing
                  <ArrowRight className="size-4" aria-hidden="true" />
                </ButtonLink>
                <ButtonLink href={LINKS.model} external variant="outline-light">
                  View the Model
                </ButtonLink>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
