"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { ButtonLink } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { LINKS, NAV_ITEMS } from "@/lib/site";
import { cn } from "@/lib/utils";

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-colors duration-300",
        scrolled ? "bg-page" : "bg-transparent",
      )}
    >
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-x-0 top-full h-6 bg-linear-to-b from-page to-page/0 transition-opacity duration-300",
          scrolled ? "opacity-100" : "opacity-0",
        )}
      />
      <div className="container-site">
        <nav
          aria-label="Main"
          className="flex items-center justify-between gap-4 py-3 sm:py-4"
        >
          <Link href="/" aria-label="ToneLens home">
            <Logo />
          </Link>
          <ul className="hidden items-center gap-7 text-[0.95rem] text-muted lg:flex">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="transition-colors hover:text-brand-700"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-2">
            <a
              href={LINKS.github}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden px-3 text-[0.95rem] font-medium text-ink transition-colors hover:text-brand-700 md:inline"
            >
              GitHub
            </a>
            <ButtonLink href="/analyze" size="sm">
              Try ToneLens
              <ArrowRight className="size-4" aria-hidden="true" />
            </ButtonLink>
          </div>
        </nav>
      </div>
    </header>
  );
}
