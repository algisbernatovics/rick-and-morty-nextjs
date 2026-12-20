"use client";

import Script from "next/script";
import Link from "next/link";
import { useSyncExternalStore } from "react";

const STORAGE_KEY = "analytics-consent";

type ConsentChoice = "granted" | "denied";

let fallbackChoice: ConsentChoice | null = null;
const listeners = new Set<() => void>();

function normalizeChoice(value: string | null): ConsentChoice | null {
  return value === "granted" || value === "denied" ? value : null;
}

function readChoice(): ConsentChoice | null {
  try {
    const value = normalizeChoice(window.localStorage.getItem(STORAGE_KEY));
    fallbackChoice = value;
    return value;
  } catch {
    return fallbackChoice;
  }
}

function notify() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);

  function handleStorage(event: StorageEvent) {
    if (event.key === STORAGE_KEY) listener();
  }

  window.addEventListener("storage", handleStorage);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
}

function storeChoice(choice: ConsentChoice) {
  fallbackChoice = choice;
  try {
    window.localStorage.setItem(STORAGE_KEY, choice);
  } catch {
    // The choice still applies for this page when storage is unavailable.
  }
  notify();
}

export function AnalyticsConsent({ measurementId }: { measurementId?: string }) {
  const choice = useSyncExternalStore(subscribe, readChoice, () => undefined);

  if (!measurementId || choice === undefined) {
    return null;
  }

  function choose(nextChoice: ConsentChoice) {
    storeChoice(nextChoice);
  }

  return (
    <>
      {choice === "granted" ? (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`}
            strategy="afterInteractive"
          />
          <Script id="google-analytics" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', ${JSON.stringify(measurementId)});
            `}
          </Script>
        </>
      ) : null}

      {choice === null ? (
        <aside
          aria-label="Analytics cookies"
          className="fixed bottom-4 left-4 right-4 z-50 mx-auto flex max-w-3xl flex-col gap-3 rounded-lg border border-border-strong bg-background p-4 text-text-strong shadow-xl md:flex-row md:items-center md:justify-between"
        >
          <div className="flex flex-col gap-1">
            <p className="text-sm font-semibold">Analytics cookies</p>
            <p className="text-xs leading-relaxed text-text-soft">
              Rick and Morty Explorer uses Google Analytics 4 to understand page usage. It loads
              only if you accept.{' '}
              <Link href="/privacy/" className="underline underline-offset-4 hover:text-primary">
                Privacy policy
              </Link>
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <button
              type="button"
              className="focus-ring rounded bg-primary px-4 py-2 text-xs font-semibold text-black transition-opacity hover:opacity-90"
              onClick={() => choose("granted")}
            >
              Accept analytics
            </button>
            <button
              type="button"
              className="focus-ring rounded border border-border-strong px-4 py-2 text-xs font-semibold text-text-strong transition-colors hover:bg-white/5"
              onClick={() => choose("denied")}
            >
              Reject analytics
            </button>
          </div>
        </aside>
      ) : null}
    </>
  );
}
