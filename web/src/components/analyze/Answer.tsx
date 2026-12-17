"use client";

import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Download,
  FileSpreadsheet,
  Mic,
  RotateCcw,
  TriangleAlert,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";

import { toCsv } from "@/components/analyze/csv";
import { FileDetails, TextDetails } from "@/components/analyze/LensPanel";
import {
  downloadCsv,
  fileSteps,
  TEXT_STEPS,
  type Turn,
} from "@/components/analyze/model";
import {
  ClauseList,
  ConfidenceRing,
  EASE,
  LanguageChips,
  mixedSummary,
  mixLabel,
  PILL,
  SplitBar,
  WordChips,
} from "@/components/analyze/parts";
import { Logo } from "@/components/ui/Logo";
import {
  type AnalyzeResult,
  type BatchResult,
  SENTIMENT_META,
} from "@/lib/api";
import { EXAMPLES } from "@/lib/site";
import { cn } from "@/lib/utils";

function Bot({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <span className="grid size-9 shrink-0 place-items-center rounded-full border border-line bg-white">
        <Logo withText={false} bare className="[&_svg]:size-6" />
      </span>
      <div className="min-w-0 flex-1 pt-1.5">{children}</div>
    </div>
  );
}

export function Welcome({
  onPick,
  onFile,
  disabled,
}: {
  onPick: (example: string) => void;
  onFile: () => void;
  disabled: boolean;
}) {
  const reduce = useReducedMotion();
  return (
    <div>
      <div className="flex items-center gap-3.5">
        <span className="relative grid size-12 shrink-0 place-items-center">
          {!reduce && (
            <motion.span
              className="absolute inset-0 rounded-2xl border-2 border-brand-300"
              animate={{ scale: [1, 1.35], opacity: [0.6, 0] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: "easeOut" }}
            />
          )}
          <Logo withText={false} className="[&_svg]:size-12" />
        </span>
        <div className="min-w-0">
          <p className="text-xl font-semibold text-ink sm:text-2xl">
            What Should ToneLens Read?
          </p>
          <p className="mt-0.5 text-[0.95rem] text-muted">
            A review, a comment or a whole CSV. Hinglish, Hindi or English.
          </p>
        </div>
      </div>
      <p className="mt-6 mb-2.5 text-sm text-muted">Start with one of these</p>
      <div className="grid gap-2.5 sm:grid-cols-2">
        {EXAMPLES.map((example, i) => (
          <motion.button
            key={example}
            type="button"
            disabled={disabled}
            onClick={() => onPick(example)}
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.05 * i, ease: EASE }}
            className="group flex items-center justify-between gap-3 rounded-2xl border border-line bg-white px-4 py-3 text-left text-[0.95rem] text-ink-soft transition-colors hover:border-brand-300 hover:bg-brand-50 hover:text-ink disabled:opacity-50"
          >
            <span className="min-w-0">{example}</span>
            <ArrowUpRight
              className="size-4 shrink-0 text-muted transition-colors group-hover:text-brand-700"
              aria-hidden="true"
            />
          </motion.button>
        ))}
        <motion.button
          type="button"
          disabled={disabled}
          onClick={onFile}
          initial={reduce ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.35,
            delay: 0.05 * EXAMPLES.length,
            ease: EASE,
          }}
          className="group flex items-center justify-between gap-3 rounded-2xl border border-dashed border-mint-400/60 bg-mint-50/60 px-4 py-3 text-left text-[0.95rem] text-mint-700 transition-colors hover:border-mint-700 disabled:opacity-50"
        >
          <span className="flex min-w-0 items-center gap-2">
            <FileSpreadsheet className="size-4 shrink-0" aria-hidden="true" />
            Or sort a whole CSV file
          </span>
          <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
        </motion.button>
      </div>
    </div>
  );
}

function LensSpinner() {
  const reduce = useReducedMotion();
  return (
    <motion.svg
      viewBox="0 0 24 24"
      className="size-5 shrink-0"
      aria-hidden="true"
      animate={reduce ? undefined : { rotate: 360 }}
      transition={{ duration: 1.1, repeat: Infinity, ease: "linear" }}
    >
      <circle
        cx="12"
        cy="12"
        r="9"
        fill="none"
        stroke="var(--color-brand-100)"
        strokeWidth="3"
      />
      <path
        d="M12 3a9 9 0 0 1 9 9"
        fill="none"
        stroke="var(--color-brand-600)"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </motion.svg>
  );
}

function Thought({
  steps,
  active,
  thinking,
  ms,
}: {
  steps: { title: string; detail: string }[];
  active: number;
  thinking: boolean;
  ms?: number;
}) {
  const [open, setOpen] = useState(false);
  const current = steps[Math.min(active, steps.length - 1)];
  return (
    <div className="mb-3">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="group inline-flex max-w-full items-center gap-2 rounded-full py-1 text-left text-[0.95rem]"
      >
        {thinking ? (
          <>
            <LensSpinner />
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={current.title}
                className="shimmer-text truncate font-medium"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22 }}
              >
                {current.title}…
              </motion.span>
            </AnimatePresence>
          </>
        ) : (
          <span className="text-muted transition-colors group-hover:text-ink">
            Thought for {((ms ?? 0) / 1000).toFixed(1)} s
          </span>
        )}
        <ChevronDown
          className={cn(
            "size-4 shrink-0 text-muted transition-transform",
            open && "rotate-180",
          )}
          aria-hidden="true"
        />
      </button>
      {thinking && !open && (
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={current.detail}
            className="ml-7 text-sm text-muted"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {current.detail}
          </motion.p>
        </AnimatePresence>
      )}
      <AnimatePresence initial={false}>
        {open && (
          <motion.ol
            className="ml-2.5 overflow-hidden border-l-2 border-line pl-4"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: EASE }}
          >
            {steps.map((step, i) => {
              const done = !thinking || i < active;
              const now = thinking && i === active;
              return (
                <li key={step.title} className="flex gap-2.5 py-1.5">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center">
                    {done ? (
                      <span className="grid size-5 place-items-center rounded-full bg-positive text-white">
                        <Check
                          className="size-3"
                          strokeWidth={3}
                          aria-hidden="true"
                        />
                      </span>
                    ) : now ? (
                      <LensSpinner />
                    ) : (
                      <span className="size-2 rounded-full bg-ink/15" />
                    )}
                  </span>
                  <span className="min-w-0">
                    <span
                      className={cn(
                        "block text-[0.95rem]",
                        done || now ? "text-ink" : "text-muted",
                      )}
                    >
                      {step.title}
                    </span>
                    <span className="block text-sm text-muted">
                      {step.detail}
                    </span>
                  </span>
                </li>
              );
            })}
          </motion.ol>
        )}
      </AnimatePresence>
    </div>
  );
}

function MobileDetails({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3.5 py-1.5 text-sm font-medium text-ink-soft transition-colors active:bg-brand-50"
      >
        {open ? "Hide Details" : "Show Details"}
        <ChevronDown
          className={cn("size-4 transition-transform", open && "rotate-180")}
          aria-hidden="true"
        />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            className="mt-3 overflow-hidden rounded-2xl border border-line bg-white"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: EASE }}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function TurnView({
  turn,
  onRetry,
}: {
  turn: Turn;
  onRetry: () => void;
}) {
  const reduce = useReducedMotion();
  const enter = reduce ? false : { opacity: 0, y: 12 };
  const steps =
    turn.kind === "text" ? TEXT_STEPS : fileSteps(turn.texts.length);
  const thoughtMs = turn.thoughtMs ?? turn.result?.time_ms;
  return (
    <div className="space-y-4">
      <motion.div
        initial={enter}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: EASE }}
        className="flex justify-end"
      >
        {turn.kind === "text" ? (
          <div className="max-w-[85%] rounded-3xl rounded-br-lg bg-brand-600 px-4 py-2.5 text-white sm:max-w-[32rem]">
            {turn.spoken && (
              <span className="mb-1 flex items-center gap-1 text-xs text-white/80">
                <Mic className="size-3" aria-hidden="true" /> Spoken
              </span>
            )}
            <p className="[overflow-wrap:anywhere]">{turn.text}</p>
          </div>
        ) : (
          <div className="flex items-center gap-3 rounded-3xl rounded-br-lg bg-brand-600 px-4 py-3 text-white">
            <FileSpreadsheet className="size-5 shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <p className="truncate font-medium">{turn.fileName}</p>
              {turn.texts.length > 0 && (
                <p className="text-xs text-white/80">
                  {turn.texts.length} rows
                </p>
              )}
            </div>
          </div>
        )}
      </motion.div>

      <motion.div
        initial={enter}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.12, ease: EASE }}
      >
        <Bot>
          {turn.status !== "error" && (
            <Thought
              steps={steps}
              active={turn.step}
              thinking={turn.status === "thinking"}
              ms={thoughtMs}
            />
          )}
          <AnimatePresence mode="wait" initial={false}>
            {turn.status === "error" && (
              <motion.div
                key="error"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <p className="font-medium text-negative">
                  Could not finish that one
                </p>
                <p className="mt-1 text-[0.95rem] text-muted">{turn.error}</p>
                {turn.kind === "text" && (
                  <button
                    type="button"
                    onClick={onRetry}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-sm text-ink transition-colors hover:border-brand-300 hover:text-brand-700"
                  >
                    <RotateCcw className="size-3.5" aria-hidden="true" /> Try
                    Again
                  </button>
                )}
              </motion.div>
            )}
            {turn.status === "done" && turn.kind === "text" && turn.result && (
              <motion.div
                key="done"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: EASE }}
              >
                <TextAnswer result={turn.result} />
              </motion.div>
            )}
            {turn.status === "done" && turn.kind === "file" && turn.result && (
              <motion.div
                key="done"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: EASE }}
              >
                <FileAnswer
                  result={turn.result}
                  fileName={turn.fileName}
                  note={turn.note}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </Bot>
      </motion.div>
    </div>
  );
}

function TextAnswer({ result }: { result: AnalyzeResult }) {
  const modelLabel = result.model_label ?? result.label;
  const fromParts = result.overall_source === "parts";
  const fromWords = result.overall_source === "words";
  const parts = result.clauses ?? [];
  const agreeing = parts.filter((c) => c.label === result.label).length;
  const cues = result.overall_cues ?? [];
  const cuesAgreeing = cues.filter((c) => c.effect === result.label).length;

  const ringValue =
    fromParts && parts.length > 0
      ? agreeing / parts.length
      : fromWords && cues.length > 0
        ? cuesAgreeing / cues.length
        : result.confidence;
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <div className="flex items-center gap-4">
        <ConfidenceRing value={ringValue} label={result.label} />
        <div className="min-w-0">
          <motion.span
            className={cn(
              "inline-block rounded-full px-3 py-1 text-lg font-semibold",
              PILL[result.label],
            )}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{
              type: "spring",
              stiffness: 360,
              damping: 22,
              delay: 0.1,
            }}
          >
            {SENTIMENT_META[result.label].title}
          </motion.span>
          <p className="mt-1 text-[0.95rem] text-muted">
            {fromParts
              ? `${agreeing} of ${parts.length} parts are ${SENTIMENT_META[result.label].title.toLowerCase()}, so the answer follows the parts.`
              : fromWords
                ? "Strong review phrases decided this one."
                : result.mixed && result.label === "neutral"
                  ? "Overall it reads as balanced, because it praises one thing and complains about another."
                  : SENTIMENT_META[result.label].hint}
          </p>
        </div>
      </div>
      {fromParts && (
        <motion.p
          className="rounded-xl bg-page px-3.5 py-2.5 text-[0.95rem] text-ink-soft"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          <span className="font-semibold text-ink">Read in parts.</span>{" "}
          {`On the whole text MuRIL said ${SENTIMENT_META[modelLabel].title} (${Math.round(result.confidence * 100)}%). Each part was also checked on its own, and they clearly point one way.`}
        </motion.p>
      )}
      {fromWords && (
        <motion.div
          className="rounded-xl bg-page px-3.5 py-2.5 text-[0.95rem] text-ink-soft"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          <p>
            <span className="font-semibold text-ink">Read with phrases.</span>{" "}
            {`MuRIL said ${SENTIMENT_META[modelLabel].title} (${Math.round(result.confidence * 100)}%), but these review phrases clearly point the other way:`}
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {cues.map((cue) => (
              <span
                key={cue.word}
                className={cn(
                  "rounded-(--radius-chip) px-2 py-0.5 text-sm",
                  PILL[cue.effect],
                )}
              >
                {cue.word}
              </span>
            ))}
          </div>
        </motion.div>
      )}
      {result.clauses && result.clauses.length > 1 && (
        <div>
          {result.mixed && mixedSummary(result.clauses) && (
            <motion.p
              className="mb-2.5 rounded-xl bg-brand-50 px-3.5 py-2.5 text-[0.95rem] text-brand-900"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
            >
              <span className="font-semibold">Mixed review.</span>{" "}
              {mixedSummary(result.clauses)}
            </motion.p>
          )}
          <p className="mb-2 text-sm text-muted">Part by part</p>
          <ClauseList clauses={result.clauses} />
          <p className="mt-1.5 text-xs text-muted">
            Part moods mix the model with a Hinglish review word list. The
            highlighted words are the clues it found.
          </p>
        </div>
      )}
      {result.words.length > 0 && (
        <div>
          <p className="mb-2 text-sm text-muted">Words behind the answer</p>
          <WordChips words={result.words} label={modelLabel} />
        </div>
      )}
      {result.languages && result.languages.length > 0 && (
        <div>
          <p className="mb-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-sm text-muted">
            <span>Language of each word</span>
            <span className="font-medium text-ink-soft">
              CMI {result.cmi ?? 0} · {mixLabel(result.cmi ?? 0)} ·{" "}
              {result.switches ?? 0}{" "}
              {result.switches === 1 ? "switch" : "switches"}
            </span>
          </p>
          <LanguageChips languages={result.languages} />
        </div>
      )}
      {result.low_confidence && !fromParts && !fromWords && (
        <motion.p
          className="flex gap-2 rounded-xl bg-amber-50 px-3.5 py-2.5 text-[0.95rem] text-amber-900"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <TriangleAlert
            className="mt-0.5 size-4 shrink-0"
            aria-hidden="true"
          />
          Low confidence. It may be mixed, sarcastic or neutral, so a person
          should check it.
        </motion.p>
      )}
      <MobileDetails>
        <TextDetails result={result} />
      </MobileDetails>
    </div>
  );
}

function FileAnswer({
  result,
  fileName,
  note,
}: {
  result: BatchResult;
  fileName: string;
  note?: string;
}) {
  const save = () =>
    downloadCsv(
      fileName.replace(/\.csv$/i, "") + "_tonelens.csv",
      toCsv([
        ["text", "sentiment", "confidence"],
        ...result.items.map((item) => [
          item.text,
          item.label ? SENTIMENT_META[item.label].title : "",
          item.confidence === null ? "" : item.confidence.toFixed(4),
        ]),
      ]),
    );
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <p className="font-medium text-ink">
        Sorted {result.items.length}{" "}
        {result.items.length === 1 ? "row" : "rows"} by mood
      </p>
      <SplitBar counts={result.counts} />
      <ul className="grid grid-cols-[minmax(0,1fr)] gap-1.5">
        {result.items.slice(0, 5).map((item, i) => (
          <motion.li
            key={i}
            className="flex items-center justify-between gap-3 rounded-lg border border-line px-3 py-2 text-[0.95rem]"
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 + i * 0.07 }}
          >
            <span className="truncate text-ink">{item.text}</span>
            {item.label && (
              <span
                className={cn(
                  "shrink-0 rounded-full px-2 py-0.5 text-xs font-medium",
                  PILL[item.label],
                )}
              >
                {SENTIMENT_META[item.label].title}
              </span>
            )}
          </motion.li>
        ))}
      </ul>
      {result.items.length > 5 && (
        <p className="-mt-2 text-sm text-muted">
          +{result.items.length - 5} more in the download
        </p>
      )}
      {note && <p className="text-sm text-amber-900">{note}</p>}
      <button
        type="button"
        onClick={save}
        className="inline-flex w-fit items-center gap-2 rounded-full bg-brand-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-700"
      >
        <Download className="size-4" aria-hidden="true" /> Download Results
      </button>
      <MobileDetails>
        <FileDetails result={result} />
      </MobileDetails>
    </div>
  );
}
