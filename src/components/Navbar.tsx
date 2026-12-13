"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";

const navItems = [
  { name: "Characters", href: "/", activePrefixes: ["/character", "/characters"] },
  { name: "Episodes", href: "/episodes/", activePrefixes: ["/episode", "/episodes"] },
  { name: "Locations", href: "/locations/", activePrefixes: ["/location", "/locations"] },
  { name: "About", href: "/about/", activePrefixes: ["/about"] },
];

export function Navbar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  const isActive = (item: (typeof navItems)[number]) => {
    if (item.name === "Characters") return pathname === "/" || pathname.startsWith("/character");
    return item.activePrefixes.some((prefix) => pathname.startsWith(prefix));
  };

  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-border-subtle bg-background/90 backdrop-blur-sm">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex h-14 items-center justify-between">
          <Link href="/" className="focus-ring rounded text-[16px] font-bold tracking-tight">
            <span className="text-primary">RICK</span>
            <span className="px-1 text-text-soft">&amp;</span>
            <span className="text-primary">MORTY</span>
          </Link>

          <div className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => {
              const active = isActive(item);

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "focus-ring relative flex h-14 items-center border-b-2 px-3 text-[16px] font-medium transition-colors",
                    active
                      ? "border-primary text-text-strong"
                      : "border-transparent text-text-soft hover:text-text-strong"
                  )}
                >
                  {item.name}
                </Link>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setIsOpen((open) => !open)}
            aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-controls="mobile-navigation"
            aria-expanded={isOpen}
            className="focus-ring -mr-2 rounded p-2 text-text-soft transition-colors hover:text-text-strong md:hidden"
          >
            {isOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {isOpen ? (
        <div id="mobile-navigation" className="border-t border-border-subtle bg-surface-low md:hidden">
          <div className="space-y-1 px-4 py-3">
            {navItems.map((item) => {
              const active = isActive(item);

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "focus-ring flex items-center justify-between rounded px-3 py-3 text-[16px] font-medium transition-colors",
                    active ? "text-primary" : "text-text-soft hover:text-text-strong"
                  )}
                >
                  {item.name}
                  {active ? <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-primary" /> : null}
                </Link>
              );
            })}
          </div>
        </div>
      ) : null}
    </nav>
  );
}
