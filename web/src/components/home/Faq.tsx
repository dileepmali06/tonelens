"use client";

import { ArrowRight, Plus } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useId, useState } from "react";

import { ButtonLink } from "@/components/ui/Button";
import { Assemble, AssembleItem, Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { FAQS, LINKS } from "@/lib/site";
import { cn } from "@/lib/utils";

const EASE = [0.2, 0.8, 0.2, 1] as const;

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <Section id="faq">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHeading
            eyebrow="FAQ"
            title="Got a Question? Just Ask."
            description="The things people ask us most, answered in plain words."
            className="mb-6 md:mb-6"
          />
          <Reveal className="hidden lg:block">
            <StillNotSure />
          </Reveal>
        </div>

        <Assemble className="border-t border-line">
          {FAQS.map((item, i) => (
            <AssembleItem key={item.q} index={i}>
              <FaqRow
                question={item.q}
                answer={item.a}
                isOpen={open === i}
                onToggle={() => setOpen(open === i ? null : i)}
              />
            </AssembleItem>
          ))}
        </Assemble>
        <Reveal className="lg:hidden">
          <StillNotSure />
        </Reveal>
      </div>
    </Section>
  );
}

function StillNotSure() {
  return (
    <div className="rounded-(--radius-card) border border-line bg-white p-6 shadow-glass">
      <p className="font-semibold text-ink">Still Not Sure?</p>
      <p className="mt-1 text-muted">
        Type one sentence of your own. It is the quickest way to see what
        ToneLens does.
      </p>
      <div className="mt-5 flex flex-wrap gap-2.5">
        <ButtonLink href="/analyze" size="sm">
          Try It Now <ArrowRight className="size-4" aria-hidden="true" />
        </ButtonLink>
        <ButtonLink href={LINKS.apiDocs} external variant="glass" size="sm">
          API Docs
        </ButtonLink>
      </div>
    </div>
  );
}

function FaqRow({
  question,
  answer,
  isOpen,
  onToggle,
}: {
  question: string;
  answer: string;
  isOpen: boolean;
  onToggle: () => void;
}) {
  const reduce = useReducedMotion();
  const panelId = useId();
  return (
    <div className="group border-b border-line">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={onToggle}
        className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-5 text-left sm:gap-4"
      >
        <span
          className={cn(
            "font-semibold transition-colors sm:text-lg",
            isOpen ? "text-ink" : "text-ink-soft group-hover:text-ink",
          )}
        >
          {question}
        </span>
        <span
          className={cn(
            "flex size-9 items-center justify-center rounded-full border transition-colors duration-300",
            isOpen
              ? "border-brand-600 bg-brand-600 text-white"
              : "border-line bg-white text-ink-soft group-hover:border-brand-300 group-hover:text-brand-700",
          )}
          aria-hidden="true"
        >
          <Plus
            className={cn(
              "size-4 transition-transform duration-300",
              isOpen && "rotate-45",
            )}
          />
        </span>
      </button>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            id={panelId}
            initial={reduce ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={reduce ? undefined : { height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: EASE }}
            className="overflow-hidden"
          >
            <p className="pr-12 pb-6 text-muted">{answer}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
