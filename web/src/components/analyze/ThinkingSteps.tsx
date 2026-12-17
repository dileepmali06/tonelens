export const THINKING_STEPS = [
  {
    title: "Cleaning your text",
    detail: "Emojis to words, spelling variants normalized",
  },
  { title: "Tokenizing for MuRIL", detail: "Splitting into word pieces" },
  {
    title: "Reading the context",
    detail: "MuRIL scores negative, neutral and positive",
  },
  {
    title: "Finding the key words",
    detail: "Removing each word to measure its effect",
  },
] as const;
