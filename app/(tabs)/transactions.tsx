import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  useColorScheme,
  Pressable,
  TextInput,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { Colors } from "@/constants/colors";
import { useApp } from "@/contexts/AppContext";
import { TransactionCard } from "@/components/TransactionCard";
import { Transaction } from "@/lib/storage";

type FilterType = "all" | "income" | "expense";

export default function TransactionsScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme !== "light";
  const theme = isDark ? Colors.dark : Colors.light;
  const insets = useSafeAreaInsets();
  const { transactions, categories } = useApp();

  const [filter, setFilter] = useState<FilterType>("all");
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const filtered = useMemo(() => {
    let list = [...transactions];
    if (filter !== "all") list = list.filter(t => t.type === filter);
    if (selectedCategory) list = list.filter(t => t.categoryId === selectedCategory);
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(t => {
        const cat = categories.find(c => c.id === t.categoryId);
        return (
          t.notes?.toLowerCase().includes(q) ||
          cat?.name.toLowerCase().includes(q) ||
          t.amount.toString().includes(q)
        );
      });
    }
    return list;
  }, [transactions, filter, search, selectedCategory, categories]);

  const topInsets = Platform.OS === "web" ? 67 : insets.top;

  const filterOptions: { label: string; value: FilterType }[] = [
    { label: "All", value: "all" },
    { label: "Income", value: "income" },
    { label: "Expense", value: "expense" },
  ];

  function getFilterColor(value: FilterType) {
    if (value === "income") return theme.income;
    if (value === "expense") return theme.expense;
    return theme.text;
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.topBar, { paddingTop: topInsets + 16 }]}>
        <Text style={[styles.title, { color: theme.text, fontFamily: "DMSans_700Bold" }]}>
          History
        </Text>
        <Pressable
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            router.push("/add-entry");
          }}
          style={[styles.addBtn, { backgroundColor: theme.income }]}
        >
          <Feather name="plus" size={20} color="#fff" />
        </Pressable>
      </View>

      {/* Search Bar */}
      <View style={[styles.searchRow, { paddingHorizontal: 20 }]}>
        <View style={[styles.searchBox, { backgroundColor: theme.inputBg, borderColor: theme.border }]}>
          <Feather name="search" size={16} color={theme.textTertiary} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search transactions..."
            placeholderTextColor={theme.textTertiary}
            style={[styles.searchInput, { color: theme.text, fontFamily: "DMSans_400Regular" }]}
          />
          {search ? (
            <Pressable onPress={() => setSearch("")}>
              <Feather name="x" size={16} color={theme.textTertiary} />
            </Pressable>
          ) : null}
        </View>
      </View>

      {/* Filter Tabs */}
      <View style={[styles.filterRow, { paddingHorizontal: 20 }]}>
        {filterOptions.map(opt => (
          <Pressable
            key={opt.value}
            onPress={() => {
              Haptics.selectionAsync();
              setFilter(opt.value);
            }}
            style={[
              styles.filterTab,
              filter === opt.value
                ? { backgroundColor: isDark ? "rgba(0,200,150,0.15)" : "rgba(0,160,122,0.12)", borderColor: theme.income }
                : { backgroundColor: theme.card, borderColor: theme.border },
            ]}
          >
            <Text
              style={[
                styles.filterLabel,
                {
                  color: filter === opt.value ? theme.income : theme.textSecondary,
                  fontFamily: filter === opt.value ? "DMSans_700Bold" : "DMSans_400Regular",
                },
              ]}
            >
              {opt.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 100 }]}
        scrollEnabled={!!filtered.length}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <TransactionCard
            transaction={item}
            onPress={() => router.push({ pathname: "/transaction/[id]", params: { id: item.id } })}
          />
        )}
        ListEmptyComponent={
          <View style={[styles.emptyState, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Feather name="inbox" size={40} color={theme.textTertiary} />
            <Text style={[styles.emptyTitle, { color: theme.text, fontFamily: "DMSans_700Bold" }]}>
              No transactions found
            </Text>
            <Text style={[styles.emptyDesc, { color: theme.textSecondary, fontFamily: "DMSans_400Regular" }]}>
              {search || filter !== "all" ? "Try changing your filters" : "Add your first entry"}
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  title: { fontSize: 28 },
  addBtn: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  searchRow: { marginBottom: 12 },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 14 },
  filterRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 16,
  },
  filterTab: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  filterLabel: { fontSize: 13 },
  list: { paddingHorizontal: 20, paddingTop: 4 },
  emptyState: {
    alignItems: "center",
    padding: 48,
    borderRadius: 20,
    borderWidth: 1,
    gap: 10,
    marginTop: 20,
  },
  emptyTitle: { fontSize: 16 },
  emptyDesc: { fontSize: 13, textAlign: "center" },
});
