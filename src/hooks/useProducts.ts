import { useCallback, useEffect, useState } from "react";
import { api } from "../services/api";
import type { PaginatedResponse, Product } from "../types/product";

const MAX_RETRIES = 3;
const RETRY_DELAYS = [1000, 2000, 4000];

interface UseProductsReturn {
  data: PaginatedResponse<Product> | null;
  loading: boolean;
  error: string | null;
  isRetrying: boolean;
  retryAttempt: number;
  page: number;
  category: string;
  search: string;
  setPage: (page: number) => void;
  setCategory: (category: string) => void;
  setSearch: (search: string) => void;
  retry: () => void;
}

export function useProducts(): UseProductsReturn {
  const [page, setPageState] = useState(1);
  const [category, setCategoryState] = useState("");
  const [search, setSearchState] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [data, setData] = useState<PaginatedResponse<Product> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isRetrying, setIsRetrying] = useState(false);
  const [retryAttempt, setRetryAttempt] = useState(0);

  // manual retry trigger
  const [fetchTrigger, setFetchTrigger] = useState(0);

  // debounce search input by 400ms
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 400);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    let cancelled = false;
    let retryTimer: ReturnType<typeof setTimeout>;

    async function attempt(tryNum: number) {
      if (tryNum === 0) {
        setLoading(true);
        setError(null);
        setIsRetrying(false);
        setRetryAttempt(0);
      } else {
        setIsRetrying(true);
        setRetryAttempt(tryNum);
      }

      try {
        const result = await api.fetchProducts({
          page,
          limit: 12,
          category: category || undefined,
          search: debouncedSearch || undefined,
        });
        if (cancelled) return;
        setData(result);
        setLoading(false);
        setError(null);
        setIsRetrying(false);
        setRetryAttempt(0);
      } catch (err) {
        if (cancelled) return;
        const msg =
          err instanceof Error ? err.message : "Failed to fetch products";
        if (tryNum < MAX_RETRIES) {
          setError(msg);
          retryTimer = setTimeout(() => {
            if (!cancelled) attempt(tryNum + 1);
          }, RETRY_DELAYS[tryNum]);
        } else {
          setLoading(false);
          setIsRetrying(false);
          setError(msg);
        }
      }
    }

    attempt(0);

    return () => {
      cancelled = true;
      clearTimeout(retryTimer);
    };
  }, [page, category, debouncedSearch, fetchTrigger]);

  const setPage = useCallback((p: number) => setPageState(p), []);

  const setCategory = useCallback((c: string) => {
    setCategoryState(c);
    setPageState(1);
  }, []);

  const setSearch = useCallback((s: string) => {
    setSearchState(s);
    setPageState(1);
  }, []);

  const retry = useCallback(() => setFetchTrigger((n) => n + 1), []);

  return {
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
  };
}
