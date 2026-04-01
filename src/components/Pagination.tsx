import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  disabled?: boolean;
}

function getPageNumbers(current: number, total: number): (number | "...")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);

  const pages: (number | "...")[] = [1];

  if (current > 3) pages.push("...");

  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  for (let i = start; i <= end; i++) pages.push(i);

  if (current < total - 2) pages.push("...");

  pages.push(total);

  return pages;
}

const btnBase =
  "flex items-center justify-center min-w-[38px] h-[38px] px-[10px] rounded-lg text-sm font-medium border border-[var(--border)] transition-all duration-200 backdrop-blur-sm";

export function Pagination({
  page,
  totalPages,
  onPageChange,
  disabled,
}: Readonly<PaginationProps>) {
  if (totalPages <= 1) return null;

  const pages = getPageNumbers(page, totalPages);

  return (
    <nav
      aria-label="Pagination"
      className="flex items-center justify-center gap-1.5 pt-8 pb-4 flex-wrap"
    >
      {/* Previous */}
      <button
        onClick={() => onPageChange(page - 1)}
        disabled={page === 1 || disabled}
        aria-label="Go to previous page"
        className={`${btnBase} bg-white/60 text-[var(--text-main)] ${page === 1 || disabled ? "opacity-45 cursor-not-allowed" : "opacity-100 cursor-pointer"}`}
      >
        <ChevronLeft size={16} aria-hidden="true" />
      </button>

      {/* Page numbers */}
      {pages.map((p, i) =>
        p === "..." ? (
          <span
            key={`ellipsis-${i}`}
            className="px-1 text-[var(--text-muted)] leading-[38px]"
            aria-hidden="true"
          >
            …
          </span>
        ) : (
          <button
            key={p}
            onClick={() => onPageChange(p as number)}
            disabled={disabled}
            aria-label={`Page ${p}`}
            aria-current={p === page ? "page" : undefined}
            className={`${btnBase} ${
              p === page
                ? "bg-[var(--primary)] text-white font-bold border-[var(--primary)] cursor-pointer"
                : "bg-white/60 text-[var(--text-main)] cursor-pointer"
            } ${disabled && p !== page ? "opacity-60" : ""}`}
          >
            {p}
          </button>
        ),
      )}

      {/* Next */}
      <button
        onClick={() => onPageChange(page + 1)}
        disabled={page === totalPages || disabled}
        aria-label="Go to next page"
        className={`${btnBase} bg-white/60 text-[var(--text-main)] ${page === totalPages || disabled ? "opacity-45 cursor-not-allowed" : "opacity-100 cursor-pointer"}`}
      >
        <ChevronRight size={16} aria-hidden="true" />
      </button>
    </nav>
  );
}
