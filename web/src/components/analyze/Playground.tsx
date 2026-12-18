"use client";

import { Code2, Trash2 } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import { TurnView, Welcome } from "@/components/analyze/Answer";
import { Composer } from "@/components/analyze/Composer";
import { readTextColumn } from "@/components/analyze/csv";
import { LensPanel } from "@/components/analyze/LensPanel";
import {
  fileSteps,
  MAX_FILE_BYTES,
  type Mode,
  TEXT_STEPS,
  type Turn,
} from "@/components/analyze/model";
import { EASE } from "@/components/analyze/parts";
import { useSpeechRecognition } from "@/components/analyze/useSpeechRecognition";
import { Eyebrow } from "@/components/ui/Eyebrow";
import {
  analyzeBatch,
  analyzeText,
  ApiError,
  MAX_BATCH_TEXTS,
  MAX_TEXT_CHARS,
} from "@/lib/api";
import { LINKS } from "@/lib/site";

const STEP_MS = 600;
const MIN_THINKING_MS = 2200;
const MAX_TURNS = 30;
const STORAGE_KEY = "tonelens-chat-v1";

const clock = () => Date.now();

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function loadTurns(): Turn[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const data: unknown = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(data)) return [];
    return data.filter(
      (t): t is Turn =>
        !!t &&
        typeof t === "object" &&
        typeof (t as Turn).id === "number" &&
        ((t as Turn).kind === "text" || (t as Turn).kind === "file") &&
        ((t as Turn).status === "done" || (t as Turn).status === "error"),
    );
  } catch {
    return [];
  }
}

function saveTurns(turns: Turn[]) {
  try {
    const finished = turns
      .filter((t) => t.status !== "thinking")
      .slice(-MAX_TURNS);
    if (finished.length === 0) window.localStorage.removeItem(STORAGE_KEY);
    else window.localStorage.setItem(STORAGE_KEY, JSON.stringify(finished));
  } catch {}
}

function subscribeHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

export function Playground() {
  const reduce = useReducedMotion();
  const cameForVoice = useSyncExternalStore(
    subscribeHash,
    () => window.location.hash === "#voice",
    () => false,
  );
  const [chosenMode, setChosenMode] = useState<Mode | null>(null);
  const mode: Mode = chosenMode ?? (cameForVoice ? "voice" : "type");

  const [text, setText] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const nextId = useRef(1);
  const followRef = useRef(false);
  const loadedRef = useRef(false);
  const abortRef = useRef<AbortController | null>(null);
  const threadRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const appendSpeech = useCallback((spoken: string) => {
    if (!spoken) return;
    setText((current) =>
      (current.trim() ? `${current.trim()} ${spoken}` : spoken).slice(
        0,
        MAX_TEXT_CHARS,
      ),
    );
  }, []);
  const voice = useSpeechRecognition({ onFinal: appendSpeech });

  const busy = turns.some((t) => t.status === "thinking");
  const latest = [...turns].reverse().find((t) => t.status === "done");
  const [viewed, setViewed] = useState<{ id: number; latestId?: number }>();
  const viewedTurn =
    viewed && viewed.latestId === latest?.id
      ? turns.find((t) => t.id === viewed.id && t.status === "done")
      : undefined;
  const shown = viewedTurn ?? latest;
  const latestId = latest?.id;

  useEffect(() => {
    const thread = threadRef.current;
    if (!thread || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((e) => e.isIntersecting);
        const id = Number(hit?.target.getAttribute("data-turn-id"));
        if (hit && Number.isFinite(id)) {
          setViewed({ id, latestId });
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    thread
      .querySelectorAll("[data-turn-id]")
      .forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [turns, latestId]);

  useEffect(() => () => abortRef.current?.abort(), []);

  useEffect(() => {
    const timer = setTimeout(() => {
      const saved = loadTurns();
      if (saved.length > 0) {
        nextId.current = Math.max(...saved.map((t) => t.id)) + 1;
        setTurns(saved);
      }
      loadedRef.current = true;
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (loadedRef.current) saveTurns(turns);
  }, [turns]);

  useEffect(() => {
    const content = threadRef.current;
    if (!content) return;
    const observer = new ResizeObserver(() => {
      if (followRef.current)
        endRef.current?.scrollIntoView({
          block: "end",
          behavior: reduce ? "auto" : "smooth",
        });
    });
    observer.observe(content);
    const stopFollowing = (e: WheelEvent | TouchEvent) => {
      if (e instanceof WheelEvent && e.deltaY > 0) return;
      followRef.current = false;
    };
    window.addEventListener("wheel", stopFollowing, { passive: true });
    window.addEventListener("touchmove", stopFollowing, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("wheel", stopFollowing);
      window.removeEventListener("touchmove", stopFollowing);
    };
  }, [reduce]);

  const update = (id: number, patch: Partial<Turn>) =>
    setTurns((list) =>
      list.map((t) => (t.id === id ? ({ ...t, ...patch } as Turn) : t)),
    );

  async function think<T>(
    id: number,
    steps: number,
    request: (signal: AbortSignal) => Promise<T>,
  ): Promise<T | null> {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    let step = 0;
    const ticker = setInterval(() => {
      step = Math.min(step + 1, steps - 1);
      update(id, { step });
    }, STEP_MS);
    try {
      const [data] = await Promise.all([
        request(controller.signal),
        wait(reduce ? 0 : MIN_THINKING_MS),
      ]);
      clearInterval(ticker);
      update(id, { step: steps });
      await wait(reduce ? 0 : 300);
      return data;
    } catch (err) {
      clearInterval(ticker);
      if (err instanceof DOMException && err.name === "AbortError") {
        update(id, {
          status: "error",
          error: "Stopped before an answer came back.",
        });
        return null;
      }
      update(id, {
        status: "error",
        error:
          err instanceof ApiError
            ? err.message
            : "Something went wrong. Please try again.",
      });
      return null;
    }
  }

  async function sendText(value: string, spoken: boolean) {
    const input = value.trim().slice(0, MAX_TEXT_CHARS);
    if (!input || busy) return;
    if (voice.listening) voice.stop();
    followRef.current = true;
    const id = nextId.current++;
    const startedAt = clock();
    setTurns((list) =>
      [
        ...list,
        {
          id,
          kind: "text",
          text: input,
          spoken,
          status: "thinking",
          step: 0,
          startedAt,
        } as Turn,
      ].slice(-MAX_TURNS),
    );
    setText("");
    const result = await think(id, TEXT_STEPS.length, (signal) =>
      analyzeText(input, signal),
    );
    if (result)
      update(id, { status: "done", result, thoughtMs: clock() - startedAt });
  }

  async function sendFile(file: File) {
    if (busy) return;
    followRef.current = true;
    const id = nextId.current++;
    const startedAt = clock();
    const base = {
      id,
      kind: "file" as const,
      fileName: file.name,
      step: 0,
      startedAt,
    };
    const fail = (error: string) =>
      setTurns((list) =>
        [...list, { ...base, texts: [], status: "error", error } as Turn].slice(
          -MAX_TURNS,
        ),
      );

    if (!file.name.toLowerCase().endsWith(".csv"))
      return fail("Please upload a .csv file.");
    if (file.size > MAX_FILE_BYTES)
      return fail("The file is larger than 1 MB.");

    setTurns((list) =>
      [...list, { ...base, texts: [], status: "thinking" } as Turn].slice(
        -MAX_TURNS,
      ),
    );
    let content: string;
    try {
      content = await file.text();
    } catch {
      update(id, { status: "error", error: "The file could not be read." });
      return;
    }
    const { texts, error } = readTextColumn(content);
    if (error) {
      update(id, { status: "error", error });
      return;
    }

    const rows = texts.slice(0, MAX_BATCH_TEXTS);
    update(id, {
      texts: rows,
      note:
        texts.length > MAX_BATCH_TEXTS
          ? `Only the first ${MAX_BATCH_TEXTS} rows are analyzed.`
          : undefined,
    });
    const result = await think(id, fileSteps(rows.length).length, (signal) =>
      analyzeBatch(rows, signal),
    );
    if (result)
      update(id, { status: "done", result, thoughtMs: clock() - startedAt });
  }

  function retry(turn: Turn) {
    setTurns((list) => list.filter((t) => t.id !== turn.id));
    if (turn.kind === "text") void sendText(turn.text, turn.spoken);
  }
  function chooseMode(next: Mode) {
    if (voice.listening) voice.stop();
    setChosenMode(next);
  }

  return (
    <div>
      <motion.div
        className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4"
        initial={reduce ? false : { opacity: 0, x: -24 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5, ease: EASE }}
      >
        <div className="max-w-2xl">
          <Eyebrow>Live MuRIL Model</Eyebrow>
          <h1 className="mt-4 text-heading font-semibold text-ink">
            Ask ToneLens How It Sounds
          </h1>
          <p className="mt-3 text-[1.05rem] text-muted">
            Type it, say it or drop a whole CSV. You get the mood, how sure the
            model is and the words that decided it.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1.5 text-sm text-ink-soft">
            <span className="relative flex size-2">
              {!reduce && (
                <span className="absolute inset-0 animate-ping rounded-full bg-positive/60" />
              )}
              <span className="relative size-2 rounded-full bg-positive" />
            </span>
            Model Live
          </span>
          {turns.length > 0 && !busy && (
            <button
              type="button"
              onClick={() => setTurns([])}
              aria-label="Clear chat"
              title="Clear chat"
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-sm text-ink-soft transition-colors hover:border-brand-300 hover:text-brand-700"
            >
              <Trash2 className="size-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Clear</span>
            </button>
          )}
          <a
            href={LINKS.apiDocs}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-sm text-ink-soft transition-colors hover:border-brand-300 hover:text-brand-700"
          >
            <Code2 className="size-3.5" aria-hidden="true" />
            API
          </a>
        </div>
      </motion.div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_21.5rem] xl:gap-12">
        <div className="flex min-w-0 flex-col">
          <div ref={threadRef} aria-live="polite" className="flex-1 space-y-8">
            {turns.length === 0 ? (
              <Welcome
                onPick={(e) => void sendText(e, false)}
                onFile={() => chooseMode("file")}
                disabled={busy}
              />
            ) : (
              turns.map((turn) => (
                <div key={turn.id} data-turn-id={turn.id}>
                  <TurnView turn={turn} onRetry={() => retry(turn)} />
                </div>
              ))
            )}
            <div ref={endRef} className="scroll-mb-72 lg:scroll-mb-52" />
          </div>

          <div className="sticky bottom-0 z-20 mt-8 pb-[5.5rem] lg:pb-5">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-2/3 bg-page [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]"
            />
            <Composer
              mode={mode}
              onMode={chooseMode}
              text={text}
              setText={setText}
              busy={busy}
              voice={voice}
              textareaRef={textareaRef}
              onSend={(spoken) => void sendText(text, spoken)}
              onFile={(f) => void sendFile(f)}
            />
          </div>
        </div>

        <LensPanel
          turn={shown}
          isLatest={shown === latest}
          onTry={(e) => void sendText(e, false)}
          busy={busy}
        />
      </div>
    </div>
  );
}
