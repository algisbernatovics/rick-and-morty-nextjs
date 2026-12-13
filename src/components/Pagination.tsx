import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  firstPageUrl: string;
  pageUrlPrefix: string;
}

export function Pagination({ currentPage, totalPages, firstPageUrl, pageUrlPrefix }: PaginationProps) {
  if (totalPages <= 1) return null;

  const getPageUrl = (page: number) => (page === 1 ? firstPageUrl : `${pageUrlPrefix}/${page}/`);

  const delta = 2;
  const pages: number[] = [];
  for (let i = Math.max(1, currentPage - delta); i <= Math.min(totalPages, currentPage + delta); i += 1) {
    pages.push(i);
  }

  return (
    <nav className="mt-10 flex items-center justify-center gap-1" aria-label="Pagination">
      <Link
        href={getPageUrl(Math.max(1, currentPage - 1))}
        aria-disabled={currentPage === 1}
        tabIndex={currentPage === 1 ? -1 : undefined}
        className={cn(
          "focus-ring mr-2 inline-flex items-center gap-1 rounded px-2 py-1.5 text-[13px] font-medium transition-colors",
          currentPage === 1
            ? "pointer-events-none text-muted-foreground/50"
            : "text-text-soft hover:text-text-strong"
        )}
      >
        <ChevronLeft size={16} aria-hidden="true" />
        Previous
      </Link>

      {pages[0] > 1 ? (
        <>
          <PageLink page={1} currentPage={currentPage} getPageUrl={getPageUrl} />
          {pages[0] > 2 ? <span className="px-1 text-muted-foreground">…</span> : null}
        </>
      ) : null}

      {pages.map((page) => (
        <PageLink key={page} page={page} currentPage={currentPage} getPageUrl={getPageUrl} />
      ))}

      {pages[pages.length - 1] < totalPages ? (
        <>
          {pages[pages.length - 1] < totalPages - 1 ? (
            <span className="px-1 text-muted-foreground">…</span>
          ) : null}
          <PageLink page={totalPages} currentPage={currentPage} getPageUrl={getPageUrl} />
        </>
      ) : null}

      <Link
        href={getPageUrl(Math.min(totalPages, currentPage + 1))}
        aria-disabled={currentPage === totalPages}
        tabIndex={currentPage === totalPages ? -1 : undefined}
        className={cn(
          "focus-ring ml-2 inline-flex items-center gap-1 rounded px-2 py-1.5 text-[13px] font-medium transition-colors",
          currentPage === totalPages
            ? "pointer-events-none text-muted-foreground/50"
            : "text-text-soft hover:text-text-strong"
        )}
      >
        Next
        <ChevronRight size={16} aria-hidden="true" />
      </Link>
    </nav>
  );
}

function PageLink({
  page,
  currentPage,
  getPageUrl,
}: {
  page: number;
  currentPage: number;
  getPageUrl: (page: number) => string;
}) {
  const active = page === currentPage;

  return (
    <Link
      href={getPageUrl(page)}
      aria-label={`Go to page ${page}`}
      aria-current={active ? "page" : undefined}
      className={cn(
        "focus-ring mono inline-flex h-8 min-w-8 items-center justify-center rounded px-2 text-[13px] font-medium transition-colors",
        active ? "bg-surface-high text-text-strong" : "text-text-soft hover:bg-surface hover:text-text-strong"
      )}
    >
      {page}
    </Link>
  );
}
