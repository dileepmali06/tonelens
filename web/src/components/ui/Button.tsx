import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/lib/utils";

type Variant = "primary" | "glass" | "white" | "outline-light";
type Size = "md" | "sm";

const VARIANTS: Record<Variant, string> = {
  primary:
    "text-white bg-brand-600 shadow-(--shadow-button) hover:bg-brand-700",
  glass: "glass text-ink hover:bg-white",
  white: "bg-white text-brand-900 hover:bg-brand-50",
  "outline-light":
    "border border-white/50 bg-white/10 text-white hover:bg-white/20",
};

const SIZES: Record<Size, string> = {
  md: "h-12 px-6 text-base",
  sm: "h-10 px-4 text-[0.95rem]",
};

const BASE =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-(--radius-control) font-medium transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 disabled:cursor-not-allowed disabled:opacity-60";

interface CommonProps {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
}

type ButtonLinkProps = CommonProps & { href: string; external?: boolean };

export function ButtonLink({
  href,
  external,
  variant = "primary",
  size = "md",
  className,
  children,
}: ButtonLinkProps) {
  const classes = cn(BASE, VARIANTS[variant], SIZES[size], className);
  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={classes}
      >
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={classes}>
      {children}
    </Link>
  );
}

type ButtonProps = CommonProps &
  Omit<ComponentProps<"button">, "className" | "children">;

export function Button({
  variant = "primary",
  size = "md",
  className,
  children,
  type = "button",
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(BASE, VARIANTS[variant], SIZES[size], className)}
      {...rest}
    >
      {children}
    </button>
  );
}
