import {
  Boxes,
  Brain,
  ChevronRight,
  Cloud,
  Database,
  FlaskConical,
  Flame,
  Globe,
  Layers,
  type LucideIcon,
  Zap,
} from "lucide-react";

import { cn } from "@/lib/utils";

type Stage = "data" | "model" | "app";

const STAGES: Record<Stage, { label: string; tile: string; dot: string }> = {
  data: { label: "Data", tile: "bg-mint-50 text-mint-700", dot: "bg-mint-700" },
  model: {
    label: "Model",
    tile: "bg-brand-50 text-brand-700",
    dot: "bg-brand-600",
  },
  app: { label: "App", tile: "bg-gray-100 text-ink-soft", dot: "bg-ink-soft" },
};

const TECH: { name: string; role: string; icon: LucideIcon; stage: Stage }[] = [
  {
    name: "SemEval-2020 SentiMix",
    role: "Hinglish Tweets",
    icon: Database,
    stage: "data",
  },
  {
    name: "Amazon, IITP and DynaSent",
    role: "Review Datasets",
    icon: Database,
    stage: "data",
  },
  {
    name: "Scikit-learn",
    role: "ML Baselines",
    icon: FlaskConical,
    stage: "model",
  },
  {
    name: "TensorFlow Keras",
    role: "BiLSTM Model",
    icon: Layers,
    stage: "model",
  },
  { name: "Google MuRIL", role: "Language Model", icon: Brain, stage: "model" },
  { name: "PyTorch", role: "Fine-Tuning", icon: Flame, stage: "model" },
  { name: "Hugging Face", role: "Model Hub", icon: Boxes, stage: "model" },
  { name: "FastAPI", role: "Backend API", icon: Zap, stage: "app" },
  { name: "Microsoft Azure", role: "Cloud Hosting", icon: Cloud, stage: "app" },
  { name: "Next.js", role: "Website", icon: Globe, stage: "app" },
];

const EDGE_FADE =
  "linear-gradient(to right, transparent, black 6%, black 94%, transparent)";

export function TechStrip() {
  const row = [...TECH, ...TECH];
  return (
    <div className="container-site">
      <div className="flex flex-col overflow-hidden rounded-(--radius-card) border border-line bg-white shadow-glass md:flex-row md:items-stretch">
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-line bg-page px-5 py-3 md:w-52 md:flex-col md:flex-nowrap md:items-start md:justify-center md:gap-1.5 md:border-r md:border-b-0 md:py-4">
          <p className="font-semibold text-ink">Built With</p>
          <ul className="flex items-center gap-3 text-sm text-muted">
            {(Object.keys(STAGES) as Stage[]).map((stage) => (
              <li key={stage} className="flex items-center gap-1.5">
                <span
                  className={cn("size-2 rounded-full", STAGES[stage].dot)}
                  aria-hidden="true"
                />
                {STAGES[stage].label}
              </li>
            ))}
          </ul>
        </div>

        <div
          className="relative min-w-0 flex-1 overflow-hidden py-3.5"
          style={{ maskImage: EDGE_FADE }}
        >
          <p className="sr-only">
            Built with {TECH.map((t) => t.name).join(", ")}.
          </p>
          <div
            aria-hidden="true"
            className="flex w-max animate-marquee items-center [animation-duration:45s] hover:[animation-play-state:paused]"
          >
            {row.map(({ name, role, icon: Icon, stage }, i) => (
              <span key={`${name}-${i}`} className="flex items-center">
                <span className="group flex items-center gap-3 rounded-(--radius-control) border border-line bg-white py-2 pr-4 pl-2 whitespace-nowrap transition-colors hover:border-brand-300 hover:bg-brand-50/40">
                  <span
                    className={cn(
                      "flex size-9 items-center justify-center rounded-lg",
                      STAGES[stage].tile,
                    )}
                  >
                    <Icon className="size-[1.1rem]" />
                  </span>
                  <span className="leading-tight">
                    <span className="block text-[0.95rem] font-medium text-ink">
                      {name}
                    </span>
                    <span className="block text-sm text-muted">{role}</span>
                  </span>
                </span>
                <ChevronRight className="mx-1.5 size-4 shrink-0 text-ink/25" />
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
