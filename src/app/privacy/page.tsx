import type { Metadata } from "next";
import { createMetadata } from "@/lib/seo";

export const metadata: Metadata = createMetadata({
  title: "Privacy Policy",
  description:
    "How Rick and Morty Explorer handles data, browser storage and optional analytics.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <article className="max-w-3xl">
        <header>
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-secondary">
            Privacy
          </p>
          <h1 className="mt-2 text-[28px] font-bold leading-[34px] tracking-tight text-text-strong sm:text-[40px] sm:leading-[48px]">
            Privacy Policy
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-text-soft">
            Rick and Morty Explorer is a personal static guide by Aļģis Bernatovičs (Dobele,
            Latvia). Contact:{' '}
            <a
              href="mailto:algis.bernatovics@gmail.com"
              className="focus-ring rounded text-text-strong underline decoration-border-strong underline-offset-4 hover:decoration-primary"
            >
              algis.bernatovics@gmail.com
            </a>
            .
          </p>
        </header>

        <section className="mt-8">
          <h2 className="text-[17px] font-semibold text-text-strong">Data and storage</h2>
          <p className="mt-2 text-sm leading-relaxed text-text-soft">
            The guide has no accounts, forms or saved profiles. Character, episode and location
            pages are generated at build time from the public Rick and Morty API. Search and
            filtering run in your browser. No app data is sent to me.
          </p>
        </section>

        <section className="mt-8">
          <h2 className="text-[17px] font-semibold text-text-strong">Analytics</h2>
          <p className="mt-2 text-sm leading-relaxed text-text-soft">
            If you click &quot;Accept analytics&quot;, Rick and Morty Explorer loads Google
            Analytics 4 to measure page views and basic usage. Google Analytics sets cookies or
            identifiers such as <code className="mono text-text-strong">_ga</code> and sends usage
            data to Google. The legal basis is your consent. No analytics script or cookie is
            loaded before you accept. If you click &quot;Reject analytics&quot;, the choice is
            stored and no analytics runs. I do not use this data for advertising or sell it.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-text-soft">
            The site is hosted on Vercel, which processes standard request logs such as IP
            address, user agent and requested URL as a hosting provider.
          </p>
        </section>

        <section className="mt-8">
          <h2 className="text-[17px] font-semibold text-text-strong">Your choices</h2>
          <p className="mt-2 text-sm leading-relaxed text-text-soft">
            Use &quot;Cookie settings&quot; in the footer to change or withdraw your consent at
            any time. You may also request access, correction, deletion, restriction, portability
            or object to processing, and may complain to the Latvian data protection authority
            (DVI). Contact:{' '}
            <a
              href="mailto:algis.bernatovics@gmail.com"
              className="focus-ring rounded text-text-strong underline decoration-border-strong underline-offset-4 hover:decoration-primary"
            >
              algis.bernatovics@gmail.com
            </a>
            .
          </p>
          <p className="mt-4 text-[13px] leading-relaxed text-muted-foreground">
            Last updated: 2026-12-20
          </p>
        </section>
      </article>
    </div>
  );
}
