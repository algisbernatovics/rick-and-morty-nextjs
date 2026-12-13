import type { Metadata } from "next";
import Link from "next/link";
import { createMetadata } from "@/lib/seo";
import { getAllCharacters, getAllEpisodes, getAllLocations, getSnapshotGeneratedAt } from "@/lib/static-data";

export const metadata: Metadata = createMetadata({
  title: "About Rick and Morty Explorer",
  description:
    "Learn about Rick and Morty Explorer, a Next.js guide for browsing characters, episodes, and locations from the Rick and Morty API.",
  path: "/about",
});

export default function AboutPage() {
  const stats = [
    { label: "characters", value: getAllCharacters().length, href: "/" },
    { label: "episodes", value: getAllEpisodes().length, href: "/episodes/" },
    { label: "locations", value: getAllLocations().length, href: "/locations/" },
  ];

  const snapshotDate = new Intl.DateTimeFormat("en", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date(getSnapshotGeneratedAt()));

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <header className="max-w-3xl">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-secondary">
          Static Rick and Morty guide
        </p>
        <h1 className="mt-2 text-[28px] font-bold leading-[34px] tracking-tight text-text-strong sm:text-[40px] sm:leading-[48px]">
          Built for fast browsing and crawlable static pages.
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-text-soft">
          A fan-made, English-language index of the Rick and Morty universe. The public API is turned into
          static{" "}
          <Link href="/" className="focus-ring rounded text-text-strong underline decoration-border-strong underline-offset-4 hover:decoration-primary">
            character
          </Link>
          ,{" "}
          <Link href="/episodes/" className="focus-ring rounded text-text-strong underline decoration-border-strong underline-offset-4 hover:decoration-primary">
            episode
          </Link>{" "}
          and{" "}
          <Link href="/locations/" className="focus-ring rounded text-text-strong underline decoration-border-strong underline-offset-4 hover:decoration-primary">
            location
          </Link>{" "}
          pages with internal links, structured data and a generated sitemap.
        </p>
      </header>

      <dl className="mt-7 grid grid-cols-3 gap-3">
        {stats.map((stat, index) => (
          <div key={stat.label} className="panel p-4">
            <dd
              className={`mono text-[26px] font-semibold leading-none sm:text-[32px] ${
                index === 1 ? "text-secondary" : "text-primary"
              }`}
            >
              {stat.value.toLocaleString()}
            </dd>
            <dt className="mt-1.5 text-[12px] text-muted-foreground">
              <Link href={stat.href} className="focus-ring rounded hover:text-text-strong">
                {stat.label}
              </Link>
            </dt>
          </div>
        ))}
      </dl>

      <div className="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-2">
        <section>
          <h2 className="text-[17px] font-semibold text-text-strong">Project background</h2>
          <p className="mt-2 text-sm leading-relaxed text-text-soft">
            Built by <span className="text-text-strong">Algis Bernatovics</span>, this project is a rewrite of
            an earlier Rick and Morty coursework app from Codelex, where the idea started in PHP.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-text-soft">
            The modern version keeps the same exploration idea but rebuilds it with Next.js, TypeScript,
            reusable UI primitives, static export and cleaner SEO foundations.
          </p>
        </section>

        <section>
          <h2 className="text-[17px] font-semibold text-text-strong">How data updates</h2>
          <p className="mt-2 text-sm leading-relaxed text-text-soft">
            The app refreshes a build-time snapshot from the Rick and Morty API, then generates static pages
            from that data. If the API throttles during deploy, the last committed snapshot keeps the build
            working.
          </p>
          <p className="mt-3 text-[13px] text-muted-foreground">
            Current snapshot: <span className="mono text-text-strong">{snapshotDate}</span>
          </p>
        </section>

        <section>
          <h2 className="text-[17px] font-semibold text-text-strong">SEO and UX focus</h2>
          <ul className="mt-2 space-y-1.5 text-sm leading-relaxed text-text-soft">
            <li>Crawlable static URLs for listing pages and entity detail pages.</li>
            <li>Route metadata, structured data, robots output and a complete sitemap.</li>
            <li>Accessible navigation, pagination, focus states and reduced-motion support.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-[17px] font-semibold text-text-strong">Credits and contact</h2>
          <p className="mt-2 text-sm leading-relaxed text-text-soft">
            Thanks to{" "}
            <span className="text-text-strong">Axel Fuhrmann</span> and the team behind the{" "}
            <a
              href="https://rickandmortyapi.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="focus-ring rounded text-text-strong underline decoration-border-strong underline-offset-4 hover:decoration-primary"
            >
              Rick and Morty API
            </a>{" "}
            for making this kind of fan guide possible.
          </p>

          <ul className="mt-3 space-y-1.5 text-sm">
            {[
              { href: "mailto:algis.bernatovics@gmail.com", label: "algis.bernatovics@gmail.com" },
              { href: "https://www.linkedin.com/in/algisbernatovics/", label: "linkedin.com/in/algisbernatovics" },
              { href: "https://github.com/algisbernatovics/rick-and-morty-nextjs", label: "Next.js repository" },
              { href: "https://github.com/algisbernatovics/rick-and-morty-api-client", label: "PHP repository" },
            ].map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  target={link.href.startsWith("mailto:") ? undefined : "_blank"}
                  rel={link.href.startsWith("mailto:") ? undefined : "noopener noreferrer"}
                  className="focus-ring rounded text-text-soft underline decoration-border-strong underline-offset-4 transition-colors hover:text-primary hover:decoration-primary"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>

          <p className="mt-4 text-[13px] leading-relaxed text-muted-foreground">
            Deployed on Vercel. Unofficial fan project, not affiliated with Adult Swim or the Rick and Morty
            brand.
          </p>
        </section>
      </div>
    </div>
  );
}
