import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  withText?: boolean;

  bare?: boolean;
}

export function Logo({ className, withText = true, bare = false }: LogoProps) {
  const needle = bare ? "var(--color-ink)" : "#fff";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2.5 font-semibold text-ink",
        className,
      )}
    >
      <svg
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className="size-9 shrink-0"
      >
        {!bare && (
          <rect width="64" height="64" rx="15" fill="var(--color-ink)" />
        )}
        <path
          d="M12.44 34.84A20 20 0 0 1 18.11 24.61"
          stroke="#4a4a50"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d="M26.15 19.87A20 20 0 0 1 37.85 19.87"
          stroke="#8a8a92"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d="M45.89 24.61A20 20 0 0 1 51.56 34.84"
          stroke="var(--color-brand-500)"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d="M32 39L41.96 30.03"
          stroke={needle}
          strokeWidth="3.7"
          strokeLinecap="round"
        />
        <circle cx="32" cy="39" r="5.7" fill={needle} />
      </svg>
      {withText && <span className="text-xl tracking-tight">ToneLens</span>}
    </span>
  );
}
