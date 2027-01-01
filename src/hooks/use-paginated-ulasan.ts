import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getUlasanByGeraiIdPaginated, getUlasanRatingSummary } from "@/services/umkmService";
import { UlasanKuliner } from "@/types/ulasan";

function mergeUniqueUlasan(
  existing: UlasanKuliner[],
  incoming: UlasanKuliner[]
): UlasanKuliner[] {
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
 * Manages server-side scroll pagination for store reviews (ulasan_kuliner)
 * while maintaining exact total count and average star rating across all pages.
 */
export function usePaginatedUlasan(geraiId: string | undefined, pageSize = 5) {
  const [items, setItems] = useState<UlasanKuliner[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [ratingSum, setRatingSum] = useState<number>(0);
  const [page, setPage] = useState<number>(0);
  const [hasMore, setHasMore] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const seqRef = useRef<number>(0);
  const pageRef = useRef<number>(0);
  const hasMoreRef = useRef<boolean>(false);
  const loadingMoreRef = useRef<boolean>(false);

  const fetchPage = useCallback(
    async (targetPage: number, mode: "reset" | "append") => {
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
        if (mode === "reset") {
          const [res, summary] = await Promise.all([
            getUlasanByGeraiIdPaginated(geraiId, { page: targetPage, pageSize }),
            getUlasanRatingSummary(geraiId).catch(() => null),
          ]);
          if (reqId !== seqRef.current) return;

          setItems(res.items);
          setTotalCount(summary ? summary.totalCount : res.totalCount);
          setRatingSum(
            summary
              ? summary.ratingSum
              : res.items.reduce((acc, curr) => acc + curr.ratingBintang, 0)
          );
          setPage(res.page);
          setHasMore(res.hasMore);
          pageRef.current = res.page;
          hasMoreRef.current = res.hasMore;
        } else {
          const res = await getUlasanByGeraiIdPaginated(geraiId, { page: targetPage, pageSize });
          if (reqId !== seqRef.current) return;

          setItems((prev) => mergeUniqueUlasan(prev, res.items));
          setTotalCount(res.totalCount);
          setPage(res.page);
          setHasMore(res.hasMore);
          pageRef.current = res.page;
          hasMoreRef.current = res.hasMore;
        }
      } catch (err: any) {
        if (reqId !== seqRef.current) return;
        console.error("Gagal memuat halaman ulasan:", err);
        setError(err?.message || "Gagal memuat ulasan gerai.");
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
      setRatingSum(0);
      setPage(0);
      setHasMore(false);
      setError(null);
      pageRef.current = 0;
      hasMoreRef.current = false;
      return;
    }

    fetchPage(0, "reset");
  }, [geraiId, fetchPage]);

  const loadMore = useCallback(() => {
    if (loading || loadingMoreRef.current || !hasMoreRef.current) return;
    fetchPage(pageRef.current + 1, "append");
  }, [loading, fetchPage]);

  const refresh = useCallback(async () => {
    await fetchPage(0, "reset");
  }, [fetchPage]);

  const prependReview = useCallback((review: UlasanKuliner) => {
    setItems((prev) => [review, ...prev.filter((item) => item.id !== review.id)]);
    setTotalCount((prev) => prev + 1);
    setRatingSum((prev) => prev + review.ratingBintang);
  }, []);

  const replaceReview = useCallback((updated: UlasanKuliner) => {
    setItems((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
  }, []);

  const removeReview = useCallback((reviewId: string) => {
    setItems((prev) => {
      const target = prev.find((item) => item.id === reviewId);
      if (target) {
        setTotalCount((count) => Math.max(0, count - 1));
        setRatingSum((sum) => Math.max(0, sum - target.ratingBintang));
      }
      return prev.filter((item) => item.id !== reviewId);
    });
  }, []);

  const averageRating = useMemo(() => {
    if (totalCount <= 0) return "5.0";
    return (ratingSum / totalCount).toFixed(1);
  }, [ratingSum, totalCount]);

  return {
    items,
    totalCount,
    averageRating,
    page,
    hasMore,
    loading,
    loadingMore,
    error,
    loadMore,
    refresh,
    prependReview,
    replaceReview,
    removeReview,
  };
}
