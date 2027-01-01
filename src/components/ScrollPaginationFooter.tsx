import React, { useEffect, useRef } from "react";
import { ActivityIndicator, Platform, Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface ScrollPaginationFooterProps {
  loadedCount: number;
  totalCount: number;
  hasMore: boolean;
  loading?: boolean;
  loadingMore?: boolean;
  error?: string | null;
  entityLabel: string;
  onLoadMore: () => void;
  compact?: boolean;
}

const MONO_FONT = Platform.select({
  ios: "Menlo",
  android: "monospace",
  default: "monospace",
});

/**
 * Reusable Neo-Brutalist Scroll Pagination footer & sentinel.
 * Automatically triggers onLoadMore via IntersectionObserver on Web when visible,
 * while also rendering a fallback button, loading indicator, error retry, and completion label.
 */
export function ScrollPaginationFooter({
  loadedCount,
  totalCount,
  hasMore,
  loading = false,
  loadingMore = false,
  error = null,
  entityLabel,
  onLoadMore,
  compact = false,
}: ScrollPaginationFooterProps) {
  const sentinelRef = useRef<React.ComponentRef<typeof View> | null>(null);
  const onLoadMoreRef = useRef(onLoadMore);
  onLoadMoreRef.current = onLoadMore;

  useEffect(() => {
    if (Platform.OS !== "web" || typeof IntersectionObserver === "undefined") {
      return;
    }
    if (!hasMore || loading || loadingMore || loadedCount === 0) {
      return;
    }

    const node = sentinelRef.current as unknown as Element | null;
    if (!node || typeof (node as any).getBoundingClientRect !== "function") {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting) {
          onLoadMoreRef.current();
        }
      },
      {
        root: null,
        rootMargin: "140px 0px",
        threshold: 0.01,
      }
    );

    observer.observe(node);
    return () => {
      observer.disconnect();
    };
  }, [hasMore, loading, loadingMore, loadedCount]);

  if (loadedCount === 0) {
    return null;
  }

  return (
    <View
      ref={sentinelRef}
      style={{
        paddingHorizontal: compact ? 12 : 20,
        paddingVertical: compact ? 12 : 16,
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        borderTopWidth: compact ? 1.5 : 0,
        borderTopColor: "#D1D5DB",
      }}
    >
      {error && loadedCount > 0 ? (
        <View style={{ alignItems: "center", gap: 8 }}>
          <Text
            style={{
              fontFamily: MONO_FONT,
              fontSize: 10.5,
              fontWeight: "800",
              color: "#991B1B",
              textAlign: "center",
            }}
          >
            {error}
          </Text>
          <Pressable
            onPress={onLoadMore}
            style={({ pressed }) => ({
              backgroundColor: "#F4F4F4",
              borderWidth: 2,
              borderColor: "#111111",
              paddingHorizontal: 14,
              paddingVertical: 7,
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
              transform: pressed ? [{ translateX: 1 }, { translateY: 1 }] : [],
            })}
          >
            <Ionicons name="refresh-outline" size={13} color="#111111" />
            <Text
              style={{
                fontFamily: MONO_FONT,
                fontSize: 10.5,
                fontWeight: "900",
                color: "#111111",
                letterSpacing: 0.6,
              }}
            >
              COBA MUAT LAGI
            </Text>
          </Pressable>
        </View>
      ) : loadingMore ? (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <ActivityIndicator size="small" color="#52B79B" />
          <Text
            style={{
              fontFamily: MONO_FONT,
              fontSize: 11,
              fontWeight: "800",
              color: "#111111",
              letterSpacing: 0.5,
            }}
          >
            MEMUAT {entityLabel.toUpperCase()} BERIKUTNYA...
          </Text>
        </View>
      ) : hasMore ? (
        <View style={{ alignItems: "center", gap: 6 }}>
          <View style={{ position: "relative", paddingRight: 3, paddingBottom: 3 }}>
            <View
              style={{
                position: "absolute",
                top: 3,
                left: 3,
                right: 0,
                bottom: 0,
                backgroundColor: "#111111",
              }}
            />
            <Pressable
              onPress={onLoadMore}
              style={({ pressed }) => ({
                backgroundColor: "#52B79B",
                borderWidth: 2,
                borderColor: "#111111",
                paddingHorizontal: 16,
                paddingVertical: 8,
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                transform: pressed ? [{ translateX: 2 }, { translateY: 2 }] : [],
              })}
            >
              <Ionicons name="arrow-down-circle-outline" size={14} color="#111111" />
              <Text
                style={{
                  fontFamily: MONO_FONT,
                  fontSize: 10.5,
                  fontWeight: "900",
                  color: "#111111",
                  letterSpacing: 0.6,
                }}
              >
                MUAT LEBIH BANYAK ({loadedCount.toLocaleString("id-ID")}/
                {totalCount.toLocaleString("id-ID")})
              </Text>
            </Pressable>
          </View>
          <Text
            style={{
              fontFamily: MONO_FONT,
              fontSize: 9.5,
              fontWeight: "700",
              color: "#74787C",
              letterSpacing: 0.4,
            }}
          >
            GULIR KE BAWAH UNTUK MEMUAT OTOMATIS
          </Text>
        </View>
      ) : (
        <Text
          style={{
            fontFamily: MONO_FONT,
            fontSize: 10.5,
            fontWeight: "700",
            color: "#74787C",
            letterSpacing: 0.5,
            textAlign: "center",
          }}
        >
          SEMUA {totalCount.toLocaleString("id-ID")} {entityLabel.toUpperCase()} TELAH DITAMPILKAN
        </Text>
      )}
    </View>
  );
}
