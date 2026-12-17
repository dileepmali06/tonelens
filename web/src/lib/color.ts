const BASE: Record<string, [number, number, number]> = {
  positive: [11, 138, 102],
  negative: [217, 58, 62],
  neutral: [102, 102, 110],
};

export function tint(sentiment: string, amount: number): string {
  const [r, g, b] = BASE[sentiment] ?? BASE.positive;
  const a = Math.max(0, Math.min(1, amount));
  const mix = (c: number) => Math.round(255 + (c - 255) * a);
  return `rgb(${mix(r)}, ${mix(g)}, ${mix(b)})`;
}
