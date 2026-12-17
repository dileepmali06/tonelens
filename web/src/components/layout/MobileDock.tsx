"use client";

import {
  CircleHelp,
  House,
  LayoutGrid,
  Sparkles,
  Workflow,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

const ITEMS = [
  { label: "Home", href: "/", icon: House },
  { label: "Features", href: "/#features", icon: LayoutGrid },
  { label: "Analyze", href: "/analyze", icon: Sparkles, primary: true },
  { label: "How", href: "/#how-it-works", icon: Workflow },
  { label: "FAQ", href: "/#faq", icon: CircleHelp },
] as const;

export function MobileDock() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Quick navigation"
      className="fixed inset-x-0 bottom-3 z-50 px-3 lg:hidden"
    >
      <ul className="glass-strong mx-auto flex max-w-md items-center justify-between rounded-2xl px-2 py-1.5">
        {ITEMS.map(({ label, href, icon: Icon, ...rest }) => {
          const primary = "primary" in rest && rest.primary;
          const active = href === pathname;
          return (
            <li key={label} className="flex-1">
              <Link
                href={href}
                className={cn(
                  "flex flex-col items-center gap-0.5 rounded-xl py-1.5 text-xs font-medium transition-colors active:bg-brand-100",
                  active ? "text-brand-700" : "text-muted",
                )}
              >
                <span
                  className={cn(
                    "grid size-9 place-items-center rounded-xl",
                    primary &&
                      "bg-linear-to-br from-brand-500 to-brand-700 text-white shadow-(--shadow-button)",
                  )}
                >
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
