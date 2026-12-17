import type { ReactNode } from "react";

import { Eyebrow } from "@/components/ui/Eyebrow";
import { Reveal } from "@/components/ui/Reveal";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  className,
}: SectionHeadingProps) {
  return (
    <Reveal from="left" className={cn("mb-10 max-w-2xl md:mb-12", className)}>
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 className="mt-4 text-heading font-semibold text-ink">{title}</h2>
      {description && (
        <p className="mt-3 text-[1.05rem] text-muted">{description}</p>
      )}
    </Reveal>
  );
}
