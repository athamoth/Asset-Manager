import React from "react";
import { View, Text, StyleSheet, Pressable, useColorScheme } from "react-native";
import { Feather } from "@expo/vector-icons";
import { Colors } from "@/constants/colors";
import { Transaction } from "@/lib/storage";
import { useApp } from "@/contexts/AppContext";
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from "react-native-reanimated";

interface Props {
  transaction: Transaction;
  onPress?: () => void;
}

function formatAmount(amount: number) {
  return amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function TransactionCard({ transaction, onPress }: Props) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme !== "light";
  const theme = isDark ? Colors.dark : Colors.light;
  const { getCategoryById, getPaymentModeById, getTagById } = useApp();

  const category = getCategoryById(transaction.categoryId);
  const paymentMode = transaction.paymentModeId ? getPaymentModeById(transaction.paymentModeId) : undefined;

  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const isIncome = transaction.type === "income";
  const amountColor = isIncome ? theme.income : theme.expense;
  const bgColor = isIncome ? (isDark ? "rgba(0, 200, 150, 0.12)" : "rgba(0, 160, 122, 0.1)") : (isDark ? "rgba(255, 92, 92, 0.12)" : "rgba(217, 64, 64, 0.1)");

  return (
    <Animated.View style={animStyle}>
      <Pressable
        onPress={onPress}
        onPressIn={() => { scale.value = withSpring(0.97, { damping: 15 }); }}
        onPressOut={() => { scale.value = withSpring(1, { damping: 15 }); }}
        style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}
      >
        <View style={[styles.iconBg, { backgroundColor: bgColor }]}>
          <Feather
            name={(category?.icon as any) || "circle"}
            size={18}
            color={amountColor}
          />
        </View>
        <View style={styles.info}>
          <Text style={[styles.categoryName, { color: theme.text, fontFamily: "DMSans_500Medium" }]}>
            {category?.name || "Unknown"}
          </Text>
          <View style={styles.meta}>
            <Text style={[styles.date, { color: theme.textSecondary, fontFamily: "DMSans_400Regular" }]}>
              {formatDate(transaction.date)}
            </Text>
            {paymentMode && (
              <>
                <View style={[styles.dot, { backgroundColor: theme.textTertiary }]} />
                <Text style={[styles.date, { color: theme.textTertiary, fontFamily: "DMSans_400Regular" }]}>
                  {paymentMode.name}
                </Text>
              </>
            )}
          </View>
          {transaction.notes ? (
            <Text style={[styles.notes, { color: theme.textTertiary, fontFamily: "DMSans_400Regular" }]} numberOfLines={1}>
              {transaction.notes}
            </Text>
          ) : null}
        </View>
        <Text style={[styles.amount, { color: amountColor, fontFamily: "DMSans_700Bold" }]}>
          {isIncome ? "+" : "-"}${formatAmount(transaction.amount)}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 16,
    marginBottom: 10,
    borderWidth: 1,
    gap: 12,
  },
  iconBg: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  info: {
    flex: 1,
    gap: 2,
  },
  categoryName: {
    fontSize: 15,
  },
  meta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
  },
  date: {
    fontSize: 12,
  },
  notes: {
    fontSize: 12,
    marginTop: 1,
  },
  amount: {
    fontSize: 16,
  },
});
