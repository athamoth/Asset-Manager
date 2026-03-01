import React, { useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  useColorScheme,
  Pressable,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { Colors } from "@/constants/colors";
import { useApp } from "@/contexts/AppContext";
import { BalanceCard } from "@/components/BalanceCard";
import { TransactionCard } from "@/components/TransactionCard";

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function formatMonth(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

export default function HomeScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme !== "light";
  const theme = isDark ? Colors.dark : Colors.light;
  const insets = useSafeAreaInsets();
  const { transactions, totalIncome, totalExpense, balance } = useApp();

  const recentTransactions = useMemo(() => transactions.slice(0, 10), [transactions]);

  const thisMonthStats = useMemo(() => {
    const now = new Date();
    const month = now.getMonth();
    const year = now.getFullYear();
    const monthTx = transactions.filter(t => {
      const d = new Date(t.date);
      return d.getMonth() === month && d.getFullYear() === year;
    });
    const income = monthTx.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0);
    const expense = monthTx.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0);
    return { income, expense, count: monthTx.length };
  }, [transactions]);

  const topInsets = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: topInsets + 16, paddingBottom: insets.bottom + 100 },
        ]}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.greeting, { color: theme.textSecondary, fontFamily: "DMSans_400Regular" }]}>
              {getGreeting()}
            </Text>
            <Text style={[styles.appName, { color: theme.text, fontFamily: "DMSans_700Bold" }]}>
              Wealthly
            </Text>
          </View>
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.push("/add-entry");
            }}
            style={[styles.addBtn, { backgroundColor: theme.income }]}
          >
            <Feather name="plus" size={22} color="#fff" />
          </Pressable>
        </View>

        {/* Balance Card */}
        <BalanceCard balance={balance} income={totalIncome} expense={totalExpense} />

        {/* This Month */}
        <View style={[styles.monthCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.monthTitle, { color: theme.text, fontFamily: "DMSans_700Bold" }]}>
            {formatMonth(new Date().toISOString())}
          </Text>
          <View style={styles.monthStats}>
            <View style={styles.monthStat}>
              <Text style={[styles.monthStatLabel, { color: theme.textSecondary, fontFamily: "DMSans_400Regular" }]}>
                Income
              </Text>
              <Text style={[styles.monthStatValue, { color: theme.income, fontFamily: "DMSans_700Bold" }]}>
                +${thisMonthStats.income.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </Text>
            </View>
            <View style={[styles.monthDivider, { backgroundColor: theme.separator }]} />
            <View style={styles.monthStat}>
              <Text style={[styles.monthStatLabel, { color: theme.textSecondary, fontFamily: "DMSans_400Regular" }]}>
                Expenses
              </Text>
              <Text style={[styles.monthStatValue, { color: theme.expense, fontFamily: "DMSans_700Bold" }]}>
                -${thisMonthStats.expense.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </Text>
            </View>
            <View style={[styles.monthDivider, { backgroundColor: theme.separator }]} />
            <View style={styles.monthStat}>
              <Text style={[styles.monthStatLabel, { color: theme.textSecondary, fontFamily: "DMSans_400Regular" }]}>
                Transactions
              </Text>
              <Text style={[styles.monthStatValue, { color: theme.text, fontFamily: "DMSans_700Bold" }]}>
                {thisMonthStats.count}
              </Text>
            </View>
          </View>
        </View>

        {/* Recent Transactions */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.text, fontFamily: "DMSans_700Bold" }]}>
              Recent
            </Text>
            <Pressable onPress={() => router.push("/(tabs)/transactions")}>
              <Text style={[styles.seeAll, { color: theme.income, fontFamily: "DMSans_500Medium" }]}>
                See all
              </Text>
            </Pressable>
          </View>

          {recentTransactions.length === 0 ? (
            <View style={[styles.emptyState, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <Feather name="inbox" size={36} color={theme.textTertiary} />
              <Text style={[styles.emptyTitle, { color: theme.text, fontFamily: "DMSans_700Bold" }]}>
                No transactions yet
              </Text>
              <Text style={[styles.emptyDesc, { color: theme.textSecondary, fontFamily: "DMSans_400Regular" }]}>
                Tap the + button to add your first entry
              </Text>
            </View>
          ) : (
            recentTransactions.map(t => (
              <TransactionCard
                key={t.id}
                transaction={t}
                onPress={() => router.push({ pathname: "/transaction/[id]", params: { id: t.id } })}
              />
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 20 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  greeting: {
    fontSize: 14,
    letterSpacing: 0.2,
  },
  appName: {
    fontSize: 28,
    letterSpacing: -0.5,
  },
  addBtn: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  monthCard: {
    borderRadius: 20,
    padding: 20,
    marginBottom: 24,
    borderWidth: 1,
  },
  monthTitle: {
    fontSize: 16,
    marginBottom: 16,
  },
  monthStats: {
    flexDirection: "row",
    alignItems: "center",
  },
  monthStat: {
    flex: 1,
    alignItems: "center",
  },
  monthStatLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  monthStatValue: {
    fontSize: 15,
  },
  monthDivider: {
    width: 1,
    height: 36,
  },
  section: { marginBottom: 20 },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  sectionTitle: { fontSize: 20 },
  seeAll: { fontSize: 14 },
  emptyState: {
    alignItems: "center",
    padding: 40,
    borderRadius: 20,
    borderWidth: 1,
    gap: 10,
  },
  emptyTitle: { fontSize: 16 },
  emptyDesc: { fontSize: 13, textAlign: "center" },
});
