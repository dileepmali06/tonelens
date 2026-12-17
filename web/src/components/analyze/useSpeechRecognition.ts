"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

interface SpeechAlternative {
  transcript: string;
}
interface SpeechResult {
  readonly isFinal: boolean;
  readonly length: number;
  [index: number]: SpeechAlternative;
}
interface SpeechResultEvent extends Event {
  readonly resultIndex: number;
  readonly results: { readonly length: number; [index: number]: SpeechResult };
}
interface SpeechErrorEvent extends Event {
  readonly error: string;
}
interface Recognition extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((event: SpeechResultEvent) => void) | null;
  onerror: ((event: SpeechErrorEvent) => void) | null;
  onend: (() => void) | null;
}
type RecognitionConstructor = new () => Recognition;

const noopSubscribe = () => () => {};

function getRecognition(): RecognitionConstructor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: RecognitionConstructor;
    webkitSpeechRecognition?: RecognitionConstructor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

function isBrave(): boolean {
  return typeof navigator !== "undefined" && "brave" in navigator;
}

const BLOCKED_BROWSER =
  "This browser blocks voice typing. Open this page in Google Chrome or Microsoft Edge to speak, or type instead.";

const ERRORS: Record<string, string> = {
  "not-allowed":
    "Microphone access was blocked. Click the lock icon in the address bar, allow the microphone and try again.",
  "service-not-allowed": BLOCKED_BROWSER,
  "audio-capture":
    "No microphone was found. Check that one is plugged in and not used by another app.",
  network: BLOCKED_BROWSER,
  "language-not-supported":
    "This browser cannot recognise Indian English. Try Google Chrome.",
};

const FATAL = new Set([
  "not-allowed",
  "service-not-allowed",
  "audio-capture",
  "network",
  "language-not-supported",
]);
const RESTART_DELAY_MS = 250;
const MAX_QUICK_RESTARTS = 5;

interface Options {
  onFinal: (text: string) => void;
}

export function useSpeechRecognition({ onFinal }: Options) {
  const supported = useSyncExternalStore(
    noopSubscribe,
    () => getRecognition() !== null,
    () => false,
  );
  const blocked = useSyncExternalStore(noopSubscribe, isBrave, () => false);
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState("");
  const [error, setError] = useState<string | null>(null);
  const recognitionRef = useRef<Recognition | null>(null);
  const wantRef = useRef(false);
  const quickRestarts = useRef(0);
  const onFinalRef = useRef(onFinal);
  const listenRef = useRef<() => void>(() => {});

  useEffect(() => {
    onFinalRef.current = onFinal;
  }, [onFinal]);

  useEffect(
    () => () => {
      wantRef.current = false;
      recognitionRef.current?.abort();
    },
    [],
  );

  const stop = useCallback(() => {
    wantRef.current = false;
    recognitionRef.current?.stop();
  }, []);

  const listen = useCallback(() => {
    const Ctor = getRecognition();
    if (!Ctor) return;
    const recognition = new Ctor();
    recognition.lang = "en-IN";
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    const startedAt = Date.now();

    recognition.onresult = (event) => {
      quickRestarts.current = 0;
      let pending = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        const text = result[0]?.transcript ?? "";
        if (result.isFinal) onFinalRef.current(text.trim());
        else pending += text;
      }
      setInterim(pending);
    };
    recognition.onerror = (event) => {
      if (event.error === "aborted" || event.error === "no-speech") return;
      setError(
        ERRORS[event.error] ??
          "Voice typing stopped. Press the mic to try again.",
      );
      if (FATAL.has(event.error)) wantRef.current = false;
    };
    recognition.onend = () => {
      setInterim("");

      const quick = Date.now() - startedAt < 1500;
      quickRestarts.current = quick ? quickRestarts.current + 1 : 0;
      if (wantRef.current && quickRestarts.current < MAX_QUICK_RESTARTS) {
        setTimeout(() => {
          if (wantRef.current) listenRef.current();
        }, RESTART_DELAY_MS);
        return;
      }
      wantRef.current = false;
      setListening(false);
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
      setListening(true);
    } catch {
      wantRef.current = false;
      setListening(false);
      setError("Voice typing could not start. Please try again.");
    }
  }, []);

  useEffect(() => {
    listenRef.current = listen;
  }, [listen]);

  const start = useCallback(() => {
    if (!getRecognition()) {
      setError(
        "Voice typing is not available in this browser. Please use Google Chrome or Microsoft Edge.",
      );
      return;
    }
    if (isBrave()) {
      setError(BLOCKED_BROWSER);
      return;
    }
    recognitionRef.current?.abort();
    setError(null);
    setInterim("");
    quickRestarts.current = 0;
    wantRef.current = true;
    listen();
  }, [listen]);

  return {
    supported,
    blocked,
    listening,
    interim,
    error,
    start,
    stop,
    clearError: () => setError(null),
  };
}
