import { ArrowRight, ArrowUp, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { ButtonLink } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { LINKS, NAV_ITEMS } from "@/lib/site";
import { cn } from "@/lib/utils";

const FACTS = [
  { value: "74.6%", label: "Accuracy" },
  { value: "70,791", label: "Training texts" },
  { value: "3", label: "Moods" },
];

const RESOURCES = [
  { label: "Model on Hugging Face", href: LINKS.model },
  { label: "Source Code", href: LINKS.github },
  { label: "API Docs", href: LINKS.apiDocs },
  { label: "SentiMix Dataset", href: LINKS.dataset },
  { label: "IndicSentiment Test Set", href: LINKS.reviewTestSet },
  { label: "SemEval-2020 Paper", href: LINKS.paper },
];

const CONNECT = [
  { label: "LinkedIn", href: LINKS.linkedin },
  { label: "GitHub", href: LINKS.githubProfile },
  { label: "Hugging Face", href: LINKS.huggingfaceProfile },
];

const PROJECT = [
  {
    label: "Project",
    value: "Hinglish Sentiment Analysis with ML and Transformer Models",
  },
  { label: "Program", value: "MCA, Machine Learning and AI · 2025–2027" },
  { label: "University", value: "Amity University Online" },
  { label: "Guide", value: "Pradeep Kumar Yadav" },
];

const LINK =
  "group inline-flex items-center gap-1 text-muted transition-colors hover:text-brand-700";

export function Footer() {
  return (
    <footer className="pt-16 pb-28 lg:pb-0">
      <div className="container-site">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,2fr)] lg:gap-16">
          <div>
            <Logo />
            <p className="mt-4 max-w-sm text-muted">
              Reads Hinglish reviews, tweets and chats the way people really
              write them, and shows the words behind every answer.
            </p>
            <dl className="mt-6 grid max-w-sm grid-cols-3 gap-4">
              {FACTS.map((fact) => (
                <div key={fact.label}>
                  <dt className="sr-only">{fact.label}</dt>
                  <dd className="text-xl font-semibold text-ink">
                    {fact.value}
                  </dd>
                  <dd className="text-sm text-muted">{fact.label}</dd>
                </div>
              ))}
            </dl>
            <ButtonLink href="/analyze" size="sm" className="mt-6">
              Try ToneLens <ArrowRight className="size-4" aria-hidden="true" />
            </ButtonLink>
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3">
            <FooterColumn title="Explore">
              {NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={LINK}>
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/analyze" className={LINK}>
                  Analyze Text
                </Link>
              </li>
            </FooterColumn>

            <FooterColumn
              title="Resources"
              className="order-3 col-span-2 sm:order-2 sm:col-span-1"
            >
              {RESOURCES.map((item) => (
                <li key={item.href}>
                  <ExternalLink href={item.href}>{item.label}</ExternalLink>
                </li>
              ))}
            </FooterColumn>

            <FooterColumn title="Connect" className="order-2 sm:order-3">
              {CONNECT.map((item) => (
                <li key={item.href}>
                  <ExternalLink href={item.href}>{item.label}</ExternalLink>
                </li>
              ))}
            </FooterColumn>
          </div>
        </div>

        <dl className="mt-12 grid gap-x-8 gap-y-4 border-t border-line pt-8 sm:grid-cols-2 lg:grid-cols-4">
          {PROJECT.map((item) => (
            <div key={item.label}>
              <dt className="text-sm text-muted">{item.label}</dt>
              <dd className="mt-0.5 font-medium text-ink">{item.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-8 flex flex-col gap-3 border-t border-line py-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © 2026 Dileep Mali. Built with Next.js, FastAPI and MuRIL, hosted on
            Microsoft Azure.
          </p>
          <a
            href="#"
            className="inline-flex w-fit items-center gap-1.5 transition-colors hover:text-brand-700"
          >
            Back to Top <ArrowUp className="size-4" aria-hidden="true" />
          </a>
        </div>

        <p
          aria-hidden="true"
          className="pointer-events-none -mb-[0.24em] bg-linear-to-b from-brand-200 to-brand-50/0 bg-clip-text text-center text-[clamp(4.5rem,19vw,15rem)] leading-none font-semibold tracking-[-0.05em] text-transparent select-none"
        >
          ToneLens
        </p>
      </div>
    </footer>
  );
}

function ExternalLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={LINK}>
      {children}
      <ArrowUpRight
        className="size-3.5 opacity-0 transition-opacity group-hover:opacity-100"
        aria-hidden="true"
      />
    </a>
  );
}

function FooterColumn({
  title,
  className,
  children,
}: {
  title: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("min-w-0", className)}>
      <h3 className="mb-4 font-semibold text-ink">{title}</h3>
      <ul className="grid gap-2.5">{children}</ul>
    </div>
  );
}
