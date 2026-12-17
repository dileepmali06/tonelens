# ToneLens Web

The ToneLens website: a landing page and the analyzer (`/analyze`), built with Next.js, TypeScript,
Tailwind CSS and Motion. It calls the ToneLens API in `../api`.

## Run locally

```bash
npm install
npm run dev          # http://localhost:3000
```

## Checks

```bash
npm run lint
npm run typecheck
npm run build
```

## Settings

The site calls `https://tonelens-api-dileep.azurewebsites.net` by default. To use another API, copy
`.env.example` to `.env.local` and set `NEXT_PUBLIC_API_URL`. The API must list this site in its
`ALLOWED_ORIGINS` setting, or the browser will block the calls.

## Structure

```
src/
├── app/                 pages: / (home) and /analyze, global styles and fonts
├── components/
│   ├── ui/              shared building blocks: Button, Section, SectionHeading, Reveal, Logo
│   ├── layout/          Navbar, MobileDock, Footer
│   ├── home/            home page sections
│   └── analyze/         the playground: chat, composer (type / voice / file), answers, Lens panel
└── lib/                 API client and types, site content, helpers
```

## Analyzer files

| File                      | Purpose                                                 |
| ------------------------- | ------------------------------------------------------- |
| `Playground.tsx`          | chat state, sending, saved history, layout              |
| `Composer.tsx`            | the input box with Type, Voice and File modes           |
| `Answer.tsx`              | thinking line, answers, welcome screen                  |
| `LensPanel.tsx`           | details of the latest answer beside the chat            |
| `parts.tsx`               | small result pieces: rings, bars, word chips, part list |
| `model.ts`                | chat types and constants                                |
| `csv.ts`                  | CSV reading and writing                                 |
| `useSpeechRecognition.ts` | voice typing (Web Speech API)                           |

## Deploy (Vercel)

```bash
npx vercel --prod
```
