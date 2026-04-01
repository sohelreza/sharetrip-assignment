import { AlertTriangle, Loader2, RefreshCw, Search } from "lucide-react";
import { Pagination } from "./components/Pagination";
import { ProductCard } from "./components/ProductCard";
import { SkeletonCard } from "./components/SkeletonCard";
import { useProducts } from "./hooks/useProducts";

const CATEGORIES = ["Electronics", "Clothing", "Home", "Outdoors"];

function App() {
  const {
    data,
    loading,
    error,
    isRetrying,
    retryAttempt,
    page,
    category,
    search,
    setPage,
    setCategory,
    setSearch,
    retry,
  } = useProducts();

  const isFirstLoad = loading && !data;
  const isRefreshing = loading && !!data;
  const showError = !!error && !loading;

  return (
    <div className="min-h-screen p-8 max-w-[1400px] mx-auto">
      {/* Header */}
      <header className="glass-panel px-8 py-7 mb-6">
        <div className="flex items-start justify-between flex-wrap gap-2">
          <div>
            <h1 className="text-[1.75rem] font-bold mb-1 tracking-[-0.02em]">
              Premium Products
            </h1>
            <p className="text-[var(--text-muted)] text-[0.9rem]">
              {data
                ? `${data.total} product${data.total !== 1 ? "s" : ""} found${category ? ` in ${category}` : ""}${search ? ` for "${search}"` : ""}`
                : "Browse our collection"}
            </p>
          </div>

          {/* Retry / loading indicator */}
          {(isRetrying || isRefreshing) && (
            <div
              role="status"
              aria-live="polite"
              className="flex items-center gap-2 text-[var(--text-muted)] text-xs px-3 py-[0.4rem] bg-black/[0.04] rounded-lg border border-[var(--border)]"
            >
              <Loader2 size={14} className="animate-spin" aria-hidden="true" />
              {isRetrying
                ? `Retrying… (attempt ${retryAttempt}/3)`
                : "Loading…"}
            </div>
          )}
        </div>
      </header>

      {/* Controls */}
      <section aria-label="Filters" className="flex gap-3 mb-6 flex-wrap">
        {/* Search */}
        <div className="glass-panel flex items-center px-4 py-[0.6rem] flex-1 min-w-[200px] max-w-[420px]">
          <Search
            size={18}
            color="var(--text-muted)"
            className="mr-[0.65rem] shrink-0"
            aria-hidden="true"
          />
          <input
            type="search"
            placeholder="Search products…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search products"
            className="bg-transparent border-none text-[var(--text-main)] outline-none w-full text-[0.9rem]"
          />
        </div>

        {/* Category filter */}
        <select
          className="glass-panel px-4 py-[0.6rem] text-[var(--text-main)] outline-none text-[0.9rem] cursor-pointer appearance-none min-w-[160px]"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Filter by category"
        >
          <option value="" style={{ background: "var(--surface)" }}>
            All Categories
          </option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c} style={{ background: "var(--surface)" }}>
              {c}
            </option>
          ))}
        </select>
      </section>

      {/* Error banner */}
      {showError && (
        <div
          role="alert"
          aria-live="assertive"
          className="flex items-center justify-between gap-4 px-5 py-4 mb-6 bg-red-500/[0.08] border border-red-500/25 rounded-xl flex-wrap"
        >
          <div className="flex items-center gap-[0.6rem]">
            <AlertTriangle size={18} color="var(--error)" aria-hidden="true" />
            <span className="text-[var(--error)] text-sm font-medium">
              {error}
            </span>
          </div>
          <button
            onClick={retry}
            className="flex items-center gap-[0.4rem] px-[14px] py-[7px] rounded-lg text-[0.825rem] font-medium text-[var(--error)] border border-red-500/40 bg-red-500/[0.06] cursor-pointer transition-all duration-200 hover:bg-red-500/[0.12]"
          >
            <RefreshCw size={13} aria-hidden="true" />
            Try Again
          </button>
        </div>
      )}

      {/* Main */}
      <main aria-label="Product listing">
        {/* Retrying status above stale data */}
        {isRetrying && data && (
          <div
            role="status"
            aria-live="polite"
            className="text-center py-2 mb-4 text-[var(--text-muted)] text-xs"
          >
            Connection issue — retrying (attempt {retryAttempt}/3)…
          </div>
        )}

        {/* Skeleton grid — first load */}
        {isFirstLoad && (
          <div
            aria-label="Loading products"
            className="grid gap-5 [grid-template-columns:repeat(auto-fill,minmax(240px,1fr))]"
          >
            {Array.from({ length: 12 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        )}

        {/* Empty state */}
        {!isFirstLoad && !loading && data?.data.length === 0 && (
          <div className="flex flex-col items-center justify-center py-[5rem] px-8 border border-dashed border-[var(--border)] rounded-2xl gap-3">
            <Search size={36} color="var(--text-muted)" aria-hidden="true" />
            <h2 className="font-semibold text-[1.1rem]">No products found</h2>
            <p className="text-[var(--text-muted)] text-sm">
              Try adjusting your search or category filter.
            </p>
          </div>
        )}

        {/* Hard error — no stale data */}
        {showError && !data && (
          <div className="flex flex-col items-center justify-center py-[5rem] px-8 border border-dashed border-red-500/30 rounded-2xl gap-3">
            <AlertTriangle size={36} color="var(--error)" aria-hidden="true" />
            <h2 className="font-semibold text-[1.1rem]">
              Failed to load products
            </h2>
            <p className="text-[var(--text-muted)] text-sm text-center max-w-[380px]">
              The server is experiencing issues. Your request was retried 3
              times.
            </p>
          </div>
        )}

        {/* Product grid */}
        {data && data.data.length > 0 && (
          <div
            className={`grid gap-5 [grid-template-columns:repeat(auto-fill,minmax(240px,1fr))] transition-opacity duration-200 ${isRefreshing ? "opacity-60" : "opacity-100"}`}
          >
            {data.data.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </main>

      {/* Pagination */}
      {data && data.totalPages > 1 && (
        <Pagination
          page={page}
          totalPages={data.totalPages}
          onPageChange={setPage}
          disabled={loading}
        />
      )}

      {/* Page info */}
      {data && data.totalPages > 1 && (
        <p
          aria-live="polite"
          className="text-center text-[var(--text-muted)] text-xs pb-8"
        >
          Page {page} of {data.totalPages} &mdash; {data.total} products
        </p>
      )}
    </div>
  );
}

export default App;
