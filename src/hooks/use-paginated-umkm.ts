import { useCallback, useEffect, useRef, useState } from "react";
import { getDaftarUMKMPaginated } from "@/services/umkmService";
import { KategoriKuliner, UMKMKulinerData } from "@/types/umkm";

export type UMKMSortMode = "az" | "za";

interface UsePaginatedUMKMOptions {
  searchQuery: string;
  selectedCategory: KategoriKuliner;
  sortMode: UMKMSortMode;
  pageSize?: number;
}

function mergeUniqueById<T extends { id: string }>(existing: T[], incoming: T[]): T[] {
  const seen = new Set(existing.map((item) => item.id));
  const merged = [...existing];
  for (const item of incoming) {
    if (!seen.has(item.id)) {
      seen.add(item.id);
      merged.push(item);
    }
  }
  return merged;
}

/**
 * Manages server-side scroll pagination for the Beranda UMKM catalog
 * with debounced search, category filtering, sorting, and race-condition guards.
 */
export function usePaginatedUMKM({
  searchQuery,
  selectedCategory,
  sortMode,
  pageSize = 6,
}: UsePaginatedUMKMOptions) {
  const [items, setItems] = useState<UMKMKulinerData[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [page, setPage] = useState<number>(0);
  const [hasMore, setHasMore] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const seqRef = useRef<number>(0);
  const loadingMoreRef = useRef<boolean>(false);
  const pageRef = useRef<number>(0);
  const hasMoreRef = useRef<boolean>(true);
  const hasInitializedRef = useRef<boolean>(false);

  const fetchPage = useCallback(
    async (
      targetPage: number,
      mode: "initial" | "refresh" | "append",
      filters: { search: string; kategori: KategoriKuliner; sort: UMKMSortMode }
    ) => {
      if (mode === "append") {
        if (loadingMoreRef.current || !hasMoreRef.current) return;
        loadingMoreRef.current = true;
        setLoadingMore(true);
      } else {
        loadingMoreRef.current = false;
        setLoadingMore(false);
        if (mode === "refresh") {
          setRefreshing(true);
        } else {
          setLoading(true);
        }
      }

      const reqId = ++seqRef.current;
      setError(null);

      try {
        const res = await getDaftarUMKMPaginated({
          page: targetPage,
          pageSize,
          search: filters.search,
          kategori: filters.kategori,
          sort: filters.sort,
        });

        if (reqId !== seqRef.current) return;

        setItems((prev) => (mode === "append" ? mergeUniqueById(prev, res.items) : res.items));
        setTotalCount(res.totalCount);
        setPage(res.page);
        setHasMore(res.hasMore);
        pageRef.current = res.page;
        hasMoreRef.current = res.hasMore;
        hasInitializedRef.current = true;
      } catch (err: any) {
        if (reqId !== seqRef.current) return;
        console.error("Gagal memuat katalog UMKM:", err);
        setError(err?.message || "Gagal menghubungi database Supabase.");
      } finally {
        if (reqId === seqRef.current) {
          setLoading(false);
          setRefreshing(false);
          setLoadingMore(false);
          loadingMoreRef.current = false;
        }
      }
    },
    [pageSize]
  );

  useEffect(() => {
    const delay = searchQuery.trim().length > 0 ? 250 : 0;
    const timer = setTimeout(() => {
      fetchPage(0, "initial", {
        search: searchQuery,
        kategori: selectedCategory,
        sort: sortMode,
      });
    }, delay);

    return () => clearTimeout(timer);
  }, [searchQuery, selectedCategory, sortMode, fetchPage]);

  const loadMore = useCallback(() => {
    if (loading || loadingMoreRef.current || !hasMoreRef.current) return;
    fetchPage(pageRef.current + 1, "append", {
      search: searchQuery,
      kategori: selectedCategory,
      sort: sortMode,
    });
  }, [loading, fetchPage, searchQuery, selectedCategory, sortMode]);

  const refresh = useCallback(
    (background = true) => {
      fetchPage(0, background && hasInitializedRef.current ? "refresh" : "initial", {
        search: searchQuery,
        kategori: selectedCategory,
        sort: sortMode,
      });
    },
    [fetchPage, searchQuery, selectedCategory, sortMode]
  );

  return {
    items,
    totalCount,
    page,
    hasMore,
    loading,
    loadingMore,
    refreshing,
    error,
    loadMore,
    refresh,
  };
}
