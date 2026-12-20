import Link from "next/link";
import { CookieSettingsButton } from "@/components/CookieSettingsButton";
import { getSiteName } from "@/lib/seo";
import { getAllCharacters, getAllEpisodes, getAllLocations } from "@/lib/static-data";

const footerLinks = [
  { href: "/", label: "Characters" },
  { href: "/episodes/", label: "Episodes" },
  { href: "/locations/", label: "Locations" },
  { href: "/about/", label: "About" },
  { href: "/privacy/", label: "Privacy" },
];

export function Footer({ analyticsEnabled = true }: { analyticsEnabled?: boolean }) {
  const counts = `${getAllCharacters().length} characters, ${getAllEpisodes().length} episodes, ${getAllLocations().length} locations`;

  return (
    <footer className="mt-16 border-t border-border-subtle">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="text-xs text-muted-foreground">
          {getSiteName()} · Static snapshot ({counts})
        </p>

        <nav aria-label="Footer navigation">
          <ul className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {footerLinks.map(({ href, label }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="focus-ring rounded text-xs font-medium text-text-soft transition-colors hover:text-primary"
                >
                  {label}
                </Link>
              </li>
            ))}
            <li>
              <a
                href="https://github.com/algisbernatovics/rick-and-morty-nextjs"
                className="focus-ring rounded text-xs font-medium text-text-soft transition-colors hover:text-primary"
                rel="noreferrer noopener"
                target="_blank"
              >
                GitHub
              </a>
            </li>
            {analyticsEnabled ? (
              <li>
                <CookieSettingsButton className="focus-ring rounded text-xs font-medium text-text-soft transition-colors hover:text-primary" />
              </li>
            ) : null}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
