"use client";

import { ArrowUp, Download, FileUp, Mic, Square, X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useRef, useState } from "react";

import {
  downloadCsv,
  type Mode,
  MODES,
  SAMPLE_CSV,
} from "@/components/analyze/model";
import type { useSpeechRecognition } from "@/components/analyze/useSpeechRecognition";
import { MAX_BATCH_TEXTS, MAX_TEXT_CHARS } from "@/lib/api";
import { cn } from "@/lib/utils";

type Voice = ReturnType<typeof useSpeechRecognition>;

const WAVE = [
  0.35, 0.7, 0.5, 1, 0.6, 0.85, 0.4, 0.75, 0.55, 0.9, 0.45, 0.65, 0.8, 0.5, 0.7,
  0.4, 0.6, 0.9, 0.5, 0.75,
];

export function Composer({
  mode,
  onMode,
  text,
  setText,
  busy,
  voice,
  textareaRef,
  onSend,
  onFile,
}: {
  mode: Mode;
  onMode: (mode: Mode) => void;
  text: string;
  setText: (value: string) => void;
  busy: boolean;
  voice: Voice;
  textareaRef: React.RefObject<HTMLTextAreaElement | null>;
  onSend: (spoken: boolean) => void;
  onFile: (file: File) => void;
}) {
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const canSend = !!text.trim() && !busy;

  return (
    <div>
      <div
        onDragOver={(e) => {
          if (mode !== "file") return;
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          if (mode !== "file") return;
          e.preventDefault();
          setDragging(false);
          const file = e.dataTransfer.files[0];
          if (file) onFile(file);
        }}
        className={cn(
          "rounded-[1.75rem] border bg-white shadow-float transition-colors",
          dragging
            ? "border-brand-500 ring-4 ring-brand-500/15"
            : "border-line focus-within:border-brand-400 focus-within:ring-4 focus-within:ring-brand-500/10",
        )}
      >
        {mode === "type" && (
          <>
            <label htmlFor="tl-text" className="sr-only">
              Your Hinglish text
            </label>
            <textarea
              id="tl-text"
              ref={textareaRef}
              value={text}
              rows={2}
              onChange={(e) => setText(e.target.value.slice(0, MAX_TEXT_CHARS))}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  if (canSend) onSend(false);
                }
              }}
              placeholder="Type in Hinglish, e.g. service achhi thi lekin price zyada hai"
              className="block max-h-44 min-h-16 w-full resize-none bg-transparent px-5 pt-4 text-[1.02rem] text-ink outline-none [field-sizing:content] placeholder:text-muted/70"
            />
          </>
        )}

        {mode === "voice" && (
          <VoiceBody voice={voice} text={text} busy={busy} />
        )}

        {mode === "file" && (
          <div className="flex flex-col items-center gap-3 px-5 pt-4 pb-1 text-center sm:flex-row sm:text-left">
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-mint-50 text-mint-700">
              <FileUp className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-medium text-ink">
                {dragging ? "Drop it here" : "Drop a CSV file here"}
              </p>
              <p className="text-sm text-muted">
                A column named <b className="font-medium text-ink-soft">text</b>
                , up to {MAX_BATCH_TEXTS} rows, under 1 MB.
              </p>
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={() => fileRef.current?.click()}
              className="shrink-0 rounded-full bg-brand-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-700 disabled:opacity-50"
            >
              Choose File
            </button>
            <input
              ref={fileRef}
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onFile(file);
                e.target.value = "";
              }}
            />
          </div>
        )}

        <div className="flex items-center justify-between gap-2 px-3 pt-2 pb-3">
          <ModeSwitch mode={mode} onMode={onMode} />

          {mode === "file" ? (
            <button
              type="button"
              onClick={() => downloadCsv("tonelens_sample.csv", SAMPLE_CSV)}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm text-ink-soft transition-colors hover:bg-brand-50 hover:text-brand-700"
            >
              <Download className="size-4" aria-hidden="true" />
              <span className="hidden sm:inline">Sample CSV</span>
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              {mode === "type" && (
                <span className="mr-1.5 hidden text-xs text-muted tabular-nums md:inline">
                  {text.length}/{MAX_TEXT_CHARS} · Enter to send
                </span>
              )}
              {text && (
                <button
                  type="button"
                  onClick={() => setText("")}
                  aria-label="Clear text"
                  className="grid size-9 place-items-center rounded-full text-ink-soft transition-colors hover:bg-brand-50 hover:text-brand-700"
                >
                  <X className="size-[1.1rem]" aria-hidden="true" />
                </button>
              )}
              {mode === "voice" && <MicButton voice={voice} busy={busy} />}
              <button
                type="button"
                onClick={() => onSend(mode === "voice")}
                disabled={!canSend}
                aria-label={
                  mode === "voice" ? "Analyze what I said" : "Analyze"
                }
                className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-600 text-white transition-colors hover:bg-brand-700 disabled:bg-ink/15"
              >
                <ArrowUp className="size-5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>

      {mode === "voice" && voice.error && (
        <p
          className="mt-2 rounded-xl bg-amber-50 px-3.5 py-2 text-sm text-amber-900"
          role="alert"
        >
          {voice.error}
        </p>
      )}
    </div>
  );
}

function ModeSwitch({
  mode,
  onMode,
}: {
  mode: Mode;
  onMode: (mode: Mode) => void;
}) {
  return (
    <div
      role="tablist"
      aria-label="Input mode"
      className="flex rounded-full bg-page p-1"
    >
      {MODES.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          type="button"
          role="tab"
          aria-selected={mode === id}
          aria-label={label}
          onClick={() => onMode(id)}
          className={cn(
            "relative inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-sm font-medium transition-colors sm:px-3",
            mode === id ? "text-brand-700" : "text-muted hover:text-ink",
          )}
        >
          {mode === id && (
            <motion.span
              layoutId="composer-mode"
              className="absolute inset-0 rounded-full bg-white shadow-glass"
              transition={{ type: "spring", stiffness: 420, damping: 34 }}
            />
          )}
          <Icon className="relative size-4" aria-hidden="true" />
          <span className="relative hidden sm:inline">{label}</span>
        </button>
      ))}
    </div>
  );
}

function MicButton({ voice, busy }: { voice: Voice; busy: boolean }) {
  const reduce = useReducedMotion();
  const live = voice.listening;
  return (
    <button
      type="button"
      onClick={() => (live ? voice.stop() : voice.start())}
      disabled={busy || voice.blocked}
      aria-pressed={live}
      aria-label={live ? "Stop listening" : "Start speaking"}
      className={cn(
        "relative grid size-10 shrink-0 place-items-center rounded-full transition-colors disabled:opacity-50",
        live
          ? "bg-brand-700 text-white"
          : "bg-brand-50 text-brand-700 hover:bg-brand-100",
      )}
    >
      {live && !reduce && (
        <motion.span
          className="absolute inset-0 rounded-full border-2 border-brand-400"
          animate={{ scale: [1, 1.6], opacity: [0.7, 0] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: "easeOut" }}
        />
      )}
      {live ? (
        <Square className="relative size-4" aria-hidden="true" />
      ) : (
        <Mic className="relative size-5" aria-hidden="true" />
      )}
    </button>
  );
}

function VoiceBody({
  voice,
  text,
  busy,
}: {
  voice: Voice;
  text: string;
  busy: boolean;
}) {
  const reduce = useReducedMotion();
  const live = voice.listening;
  return (
    <div className="min-h-16 px-5 pt-4">
      {live && (
        <div className="mb-2 flex h-6 items-center gap-1" aria-hidden="true">
          {WAVE.map((h, i) => (
            <motion.span
              key={i}
              className="w-1 rounded-full bg-brand-500"
              style={{ height: `${h * 100}%` }}
              animate={reduce ? undefined : { scaleY: [0.3, 1, 0.5, 0.9, 0.3] }}
              transition={{
                duration: 1.2,
                repeat: Infinity,
                delay: i * 0.05,
                ease: "easeInOut",
              }}
            />
          ))}
        </div>
      )}
      <p
        className={cn(
          "text-[1.02rem] [overflow-wrap:anywhere]",
          text || voice.interim ? "text-ink" : "text-muted/70",
        )}
        aria-live="polite"
      >
        {text}
        {voice.interim && (
          <span className="text-brand-700 italic"> {voice.interim}</span>
        )}
        {!text &&
          !voice.interim &&
          (live
            ? "Listening, speak now…"
            : voice.blocked
              ? "Voice typing is blocked in this browser. Open it in Chrome or Edge to speak."
              : voice.supported
                ? busy
                  ? "Wait for the answer, then speak again."
                  : "Tap the mic and talk the way you text. It keeps listening until you press stop."
                : "Voice typing works in Chrome and Edge.")}
      </p>
    </div>
  );
}
