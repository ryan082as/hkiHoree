import { useCallback, useEffect, useRef, useState } from "react";
import { getMenusByGeraiId, MenuSortMode } from "@/services/umkmService";
import { MenuPopulerItem } from "@/types/umkm";

function mergeUniqueMenus(
  existing: MenuPopulerItem[],
  incoming: MenuPopulerItem[]
): MenuPopulerItem[] {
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
 * Manages server-side scroll pagination and debounced search for store menus
 * so catalogs of any size load incrementally as the user scrolls.
 */
export function usePaginatedMenus(
  geraiId: string | undefined,
  pageSize = 6,
  sortMode: MenuSortMode = "default"
) {
  const [items, setItems] = useState<MenuPopulerItem[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [page, setPage] = useState<number>(0);
  const [hasMore, setHasMore] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const seqRef = useRef<number>(0);
  const pageRef = useRef<number>(0);
  const hasMoreRef = useRef<boolean>(false);
  const loadingMoreRef = useRef<boolean>(false);

  const fetchPage = useCallback(
    async (
      targetPage: number,
      mode: "reset" | "append",
      query: string,
      sort: MenuSortMode
    ) => {
      if (!geraiId) return;

      if (mode === "append") {
        if (loadingMoreRef.current || !hasMoreRef.current) return;
        loadingMoreRef.current = true;
        setLoadingMore(true);
      } else {
        loadingMoreRef.current = false;
        setLoadingMore(false);
        setLoading(true);
      }

      const reqId = ++seqRef.current;
      setError(null);

      try {
        const res = await getMenusByGeraiId(geraiId, {
          page: targetPage,
          pageSize,
          search: query,
          sort,
        });

        if (reqId !== seqRef.current) return;

        setItems((prev) => (mode === "append" ? mergeUniqueMenus(prev, res.items) : res.items));
        setTotalCount(res.totalCount);
        setPage(res.page);
        setHasMore(res.hasMore);
        pageRef.current = res.page;
        hasMoreRef.current = res.hasMore;
      } catch (err: any) {
        if (reqId !== seqRef.current) return;
        console.error("Gagal memuat halaman menu:", err);
        setError(err?.message || "Gagal memuat daftar menu gerai.");
      } finally {
        if (reqId === seqRef.current) {
          setLoading(false);
          setLoadingMore(false);
          loadingMoreRef.current = false;
        }
      }
    },
    [geraiId, pageSize]
  );

  useEffect(() => {
    if (!geraiId) {
      setItems([]);
      setTotalCount(0);
      setPage(0);
      setHasMore(false);
      pageRef.current = 0;
      hasMoreRef.current = false;
      return;
    }

    const delay = searchQuery.trim().length > 0 ? 250 : 0;
    const timer = setTimeout(() => {
      fetchPage(0, "reset", searchQuery, sortMode);
    }, delay);

    return () => clearTimeout(timer);
  }, [geraiId, searchQuery, sortMode, fetchPage]);

  const loadMore = useCallback(() => {
    if (loading || loadingMoreRef.current || !hasMoreRef.current) return;
    fetchPage(pageRef.current + 1, "append", searchQuery, sortMode);
  }, [loading, fetchPage, searchQuery, sortMode]);

  const refresh = useCallback(() => {
    fetchPage(0, "reset", searchQuery, sortMode);
  }, [fetchPage, searchQuery, sortMode]);

  return {
    items,
    totalCount,
    page,
    pageSize,
    hasMore,
    searchQuery,
    loading,
    loadingMore,
    error,
    setSearchQuery,
    loadMore,
    refresh,
  };
}
