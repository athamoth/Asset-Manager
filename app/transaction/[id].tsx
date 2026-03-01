import React, { useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  useColorScheme,
  Pressable,
  Alert,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import * as Haptics from "expo-haptics";
import { Colors } from "@/constants/colors";
import { useApp } from "@/contexts/AppContext";

export default function TransactionDetailScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme !== "light";
  const theme = isDark ? Colors.dark : Colors.light;
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { transactions, getCategoryById, getPaymentModeById, getTagById, deleteTransaction } = useApp();
  const topInsets = Platform.OS === "web" ? 67 : insets.top;

  const transaction = useMemo(() => transactions.find(t => t.id === id), [transactions, id]);
  const category = transaction ? getCategoryById(transaction.categoryId) : undefined;
  const paymentMode = transaction?.paymentModeId ? getPaymentModeById(transaction.paymentModeId) : undefined;
  const txTags = transaction?.tagIds.map(tid => getTagById(tid)).filter(Boolean) || [];

  if (!transaction) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={[styles.header, { paddingTop: topInsets + 16 }]}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Feather name="arrow-left" size={22} color={theme.text} />
          </Pressable>
        </View>
        <View style={styles.notFound}>
          <Feather name="alert-circle" size={40} color={theme.textTertiary} />
          <Text style={[styles.notFoundText, { color: theme.text, fontFamily: "DMSans_700Bold" }]}>
            Transaction not found
          </Text>
        </View>
      </View>
    );
  }

  const isIncome = transaction.type === "income";
  const amountColor = isIncome ? theme.income : theme.expense;

  function handleDelete() {
    Alert.alert("Delete Transaction", "Are you sure you want to delete this transaction?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          await deleteTransaction(transaction.id);
          router.back();
        },
      },
    ]);
  }

  function formatDate(dateStr: string) {
    return new Date(dateStr).toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { paddingTop: topInsets + 16, borderBottomColor: theme.border }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn} hitSlop={8}>
          <Feather name="arrow-left" size={22} color={theme.text} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: theme.text, fontFamily: "DMSans_700Bold" }]}>
          Details
        </Text>
        <Pressable onPress={handleDelete} hitSlop={8}>
          <Feather name="trash-2" size={20} color={theme.expense} />
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 40 }]}
      >
        {/* Amount Hero */}
        <View style={[styles.heroCard, { backgroundColor: isIncome ? (isDark ? "rgba(0,200,150,0.12)" : "rgba(0,160,122,0.08)") : (isDark ? "rgba(255,92,92,0.12)" : "rgba(217,64,64,0.08)"), borderColor: amountColor }]}>
          <View style={[styles.typeTag, { backgroundColor: isIncome ? theme.income : theme.expense }]}>
            <Feather name={isIncome ? "arrow-down-left" : "arrow-up-right"} size={12} color="#fff" />
            <Text style={[styles.typeTagText, { fontFamily: "DMSans_700Bold" }]}>
              {isIncome ? "Income" : "Expense"}
            </Text>
          </View>
          <Text style={[styles.heroAmount, { color: amountColor, fontFamily: "DMSans_700Bold" }]}>
            {isIncome ? "+" : "-"}${transaction.amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </Text>
          <Text style={[styles.heroDate, { color: theme.textSecondary, fontFamily: "DMSans_400Regular" }]}>
            {formatDate(transaction.date)}
          </Text>
        </View>

        {/* Details */}
        <View style={[styles.detailCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <DetailRow
            icon="tag"
            label="Category"
            value={category?.name || "Unknown"}
            theme={theme}
            valueColor={category?.color}
          />
          {paymentMode && (
            <DetailRow
              icon="credit-card"
              label="Payment Mode"
              value={paymentMode.name}
              theme={theme}
            />
          )}
          {transaction.notes ? (
            <DetailRow
              icon="file-text"
              label="Notes"
              value={transaction.notes}
              theme={theme}
            />
          ) : null}
          <DetailRow
            icon="clock"
            label="Created"
            value={new Date(transaction.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" })}
            theme={theme}
            isLast
          />
        </View>

        {/* Tags */}
        {txTags.length > 0 && (
          <View style={[styles.tagsCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Text style={[styles.tagsTitle, { color: theme.textSecondary, fontFamily: "DMSans_500Medium" }]}>
              Tags
            </Text>
            <View style={styles.tagsRow}>
              {txTags.map((tag, i) => tag ? (
                <View key={i} style={[styles.tagChip, { backgroundColor: `${tag.color}22`, borderColor: tag.color }]}>
                  <View style={[styles.tagDot, { backgroundColor: tag.color }]} />
                  <Text style={[styles.tagText, { color: tag.color, fontFamily: "DMSans_500Medium" }]}>
                    {tag.name}
                  </Text>
                </View>
              ) : null)}
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function DetailRow({ icon, label, value, theme, valueColor, isLast }: {
  icon: string;
  label: string;
  value: string;
  theme: any;
  valueColor?: string;
  isLast?: boolean;
}) {
  return (
    <View style={[styles.detailRow, !isLast && { borderBottomColor: theme.separator, borderBottomWidth: 1 }]}>
      <View style={[styles.detailIcon, { backgroundColor: theme.inputBg }]}>
        <Feather name={(icon as any)} size={14} color={theme.textTertiary} />
      </View>
      <View style={styles.detailInfo}>
        <Text style={[styles.detailLabel, { color: theme.textTertiary, fontFamily: "DMSans_400Regular" }]}>
          {label}
        </Text>
        <Text style={[styles.detailValue, { color: valueColor || theme.text, fontFamily: "DMSans_500Medium" }]}>
          {value}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 16,
    justifyContent: "space-between",
  },
  backBtn: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: { fontSize: 18 },
  notFound: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  notFoundText: { fontSize: 18 },
  scroll: { paddingHorizontal: 20, paddingTop: 8 },
  heroCard: {
    borderRadius: 24,
    padding: 28,
    alignItems: "center",
    marginBottom: 16,
    borderWidth: 1,
    gap: 8,
  },
  typeTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    marginBottom: 8,
  },
  typeTagText: {
    color: "#fff",
    fontSize: 11,
    letterSpacing: 0.5,
  },
  heroAmount: {
    fontSize: 48,
    letterSpacing: -1,
  },
  heroDate: {
    fontSize: 14,
  },
  detailCard: {
    borderRadius: 20,
    borderWidth: 1,
    overflow: "hidden",
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    gap: 12,
  },
  detailIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  detailInfo: { flex: 1 },
  detailLabel: {
    fontSize: 11,
    letterSpacing: 0.3,
    marginBottom: 2,
  },
  detailValue: {
    fontSize: 15,
  },
  tagsCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  tagsTitle: {
    fontSize: 12,
    letterSpacing: 0.3,
    textTransform: "uppercase",
  },
  tagsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  tagChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    gap: 6,
  },
  tagDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  tagText: { fontSize: 13 },
});
