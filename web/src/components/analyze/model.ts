import { Keyboard, FileSpreadsheet, Mic } from "lucide-react";

import { toCsv } from "@/components/analyze/csv";
import { THINKING_STEPS } from "@/components/analyze/ThinkingSteps";
import type { AnalyzeResult, BatchResult } from "@/lib/api";
import { EXAMPLES } from "@/lib/site";

export type Mode = "type" | "voice" | "file";

type TurnBase = {
  id: number;
  status: "thinking" | "done" | "error";

  step: number;

  startedAt?: number;
  thoughtMs?: number;
  error?: string;
};

export type Turn =
  | (TurnBase & {
      kind: "text";
      text: string;
      spoken: boolean;
      result?: AnalyzeResult;
    })
  | (TurnBase & {
      kind: "file";
      fileName: string;
      texts: string[];
      note?: string;
      result?: BatchResult;
    });

export const MODES: { id: Mode; label: string; icon: typeof Keyboard }[] = [
  { id: "type", label: "Type", icon: Keyboard },
  { id: "voice", label: "Voice", icon: Mic },
  { id: "file", label: "File", icon: FileSpreadsheet },
];

export const TEXT_STEPS = THINKING_STEPS.map((s) => ({
  title: s.title,
  detail: s.detail as string,
}));

export const fileSteps = (n: number) => [
  { title: "Reading the CSV file", detail: "Finding the text column" },
  {
    title: `Cleaning ${n} ${n === 1 ? "row" : "rows"}`,
    detail: "Emojis to words, spelling variants normalized",
  },
  { title: "Running MuRIL in a batch", detail: "32 rows at a time" },
  { title: "Counting the results", detail: "Positive, neutral and negative" },
];

export const MAX_FILE_BYTES = 1_000_000;

export const SAMPLE_CSV = toCsv([
  ["text"],
  ...[
    ...EXAMPLES,
    "Packing achhi thi aur product bhi original nikla",
    "Order cancel kar diya, refund abhi tak nahi aaya",
    "Price thoda zyada hai lekin quality theek hai",
  ].map((t) => [t]),
]);

export function downloadCsv(name: string, content: string) {
  const url = URL.createObjectURL(
    new Blob([`﻿${content}`], { type: "text/csv;charset=utf-8" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}
