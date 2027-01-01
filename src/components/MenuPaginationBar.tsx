import React from "react";
import { ActivityIndicator, Platform, Pressable, Text, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface MenuPaginationBarProps {
  searchQuery: string;
  onChangeSearch: (q: string) => void;
  loadedCount: number;
  totalCount: number;
  loading?: boolean;
  hasMore?: boolean;
  variant?: "default" | "brutalist";
}

const MONO_FONT = Platform.select({
  ios: "Menlo",
  android: "monospace",
  default: "monospace",
});

/**
 * Shared search input and scroll pagination status header for store menu lists.
 */
export function MenuPaginationBar({
  searchQuery,
  onChangeSearch,
  loadedCount,
  totalCount,
  loading = false,
  hasMore = false,
  variant = "default",
}: MenuPaginationBarProps) {
  if (variant === "brutalist") {
    return (
      <View
        style={{
          paddingHorizontal: 20,
          paddingVertical: 14,
          backgroundColor: "#ECEEEF",
          borderTopWidth: 2,
          borderColor: "#111111",
          gap: 10,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: "#F4F4F4",
            borderWidth: 2,
            borderColor: "#111111",
            borderRadius: 0,
            paddingHorizontal: 12,
            height: 42,
            gap: 8,
          }}
        >
          <Ionicons name="search" size={16} color="#74787C" />
          <TextInput
            style={{
              flex: 1,
              fontSize: 13,
              color: "#111111",
              paddingVertical: 0,
            }}
            placeholder="Cari nama menu (mis. Kopi, Ayam, Bakso)..."
            placeholderTextColor="#74787C"
            value={searchQuery}
            onChangeText={onChangeSearch}
            autoCorrect={false}
            autoCapitalize="none"
          />
          {searchQuery.length > 0 && (
            <Pressable onPress={() => onChangeSearch("")} hitSlop={8}>
              <Ionicons name="close-circle" size={17} color="#74787C" />
            </Pressable>
          )}
        </View>

        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 8,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            {loading && <ActivityIndicator size="small" color="#52B79B" />}
            <Text
              style={{
                fontFamily: MONO_FONT,
                fontSize: 11,
                color: "#4B4F53",
                fontWeight: "800",
                letterSpacing: 0.4,
              }}
            >
              MENAMPILKAN {loadedCount.toLocaleString("id-ID")} DARI{" "}
              {totalCount.toLocaleString("id-ID")} MENU
            </Text>
          </View>

          {hasMore ? (
            <View
              style={{
                paddingHorizontal: 8,
                paddingVertical: 3,
                borderWidth: 1.5,
                borderColor: "#111111",
                backgroundColor: "#52B79B",
              }}
            >
              <Text
                style={{
                  fontFamily: MONO_FONT,
                  fontSize: 9.5,
                  fontWeight: "900",
                  color: "#111111",
                  letterSpacing: 0.4,
                }}
              >
                GULIR UNTUK LAINNYA
              </Text>
            </View>
          ) : null}
        </View>
      </View>
    );
  }

  return (
    <View style={{ marginBottom: 10 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          backgroundColor: "#F8FAF9",
          borderWidth: 1,
          borderColor: "#D7E7D4",
          borderRadius: 8,
          paddingHorizontal: 10,
          marginBottom: 8,
        }}
      >
        <Ionicons name="search" size={15} color="#667D66" />
        <TextInput
          style={{
            flex: 1,
            paddingVertical: 7,
            paddingHorizontal: 8,
            fontSize: 12,
            color: "#1B331B",
          }}
          placeholder="Cari nama menu (mis. Kopi, Ayam, Bakso)..."
          placeholderTextColor="#94A894"
          value={searchQuery}
          onChangeText={onChangeSearch}
          autoCorrect={false}
          autoCapitalize="none"
        />
        {searchQuery.length > 0 && (
          <Pressable onPress={() => onChangeSearch("")}>
            <Ionicons name="close-circle" size={16} color="#667D66" />
          </Pressable>
        )}
      </View>

      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 6,
          backgroundColor: "#F8FAF9",
          borderRadius: 8,
          paddingHorizontal: 10,
          paddingVertical: 6,
          borderWidth: 1,
          borderColor: "#EEF2F3",
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          {loading && <ActivityIndicator size="small" color="#489347" />}
          <Text style={{ fontSize: 11, color: "#4A6E4A", fontWeight: "600" }}>
            Menampilkan {loadedCount.toLocaleString("id-ID")} dari{" "}
            {totalCount.toLocaleString("id-ID")} menu
          </Text>
        </View>
      </View>
    </View>
  );
}
