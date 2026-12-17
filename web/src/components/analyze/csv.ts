function parseCsv(input: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  const text = input.replace(/^﻿/, "");

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        quoted = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      quoted = true;
    } else if (ch === ",") {
      row.push(cell);
      cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += ch;
    }
  }
  if (cell || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c.trim() !== ""));
}

export function readTextColumn(input: string): {
  texts: string[];
  error: string | null;
} {
  const rows = parseCsv(input);
  if (rows.length < 2)
    return { texts: [], error: "The file has no data rows." };
  const column = rows[0].findIndex((h) => h.trim().toLowerCase() === "text");
  if (column === -1)
    return { texts: [], error: 'The file must have a column named "text".' };
  const texts = rows
    .slice(1)
    .map((r) => (r[column] ?? "").trim())
    .filter(Boolean);
  if (texts.length === 0)
    return { texts: [], error: 'The "text" column is empty.' };
  return { texts, error: null };
}

function escapeCell(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return /[",\n\r]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
}

export function toCsv(rows: (string | number)[][]): string {
  return rows
    .map((r) => r.map((c) => escapeCell(String(c))).join(","))
    .join("\n");
}
