import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function Eyebrow({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "glass inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-medium text-brand-700 shadow-none",
        className,
      )}
    >
      <span
        className="size-2 rounded-full bg-brand-500 ring-4 ring-brand-500/20"
        aria-hidden="true"
      />
      {children}
    </span>
  );
}
