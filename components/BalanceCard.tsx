import React from "react";
import { View, Text, StyleSheet, useColorScheme } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import { Colors } from "@/constants/colors";

interface Props {
  balance: number;
  income: number;
  expense: number;
}

function formatAmount(n: number) {
  return n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function BalanceCard({ balance, income, expense }: Props) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme !== "light";
  const theme = isDark ? Colors.dark : Colors.light;

  return (
    <LinearGradient
      colors={isDark ? ["#112040", "#0D2A50", "#0A1628"] : ["#1A3A6E", "#1E4A8A", "#112040"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.card}
    >
      <Text style={[styles.label, { fontFamily: "DMSans_400Regular" }]}>Total Balance</Text>
      <Text style={[styles.balance, { fontFamily: "DMSans_700Bold" }]}>
        ₹{formatAmount(balance)}
      </Text>
      <View style={styles.divider} />
      <View style={styles.row}>
        <View style={styles.statItem}>
          <View style={styles.statIcon}>
            <Feather name="arrow-down-left" size={14} color="#00C896" />
          </View>
          <View>
            <Text style={[styles.statLabel, { fontFamily: "DMSans_400Regular" }]}>Income</Text>
            <Text style={[styles.statValue, { color: "#00C896", fontFamily: "DMSans_700Bold" }]}>
              ₹{formatAmount(income)}
            </Text>
          </View>
        </View>
        <View style={[styles.verticalDivider]} />
        <View style={styles.statItem}>
          <View style={[styles.statIcon, { backgroundColor: "rgba(255,92,92,0.2)" }]}>
            <Feather name="arrow-up-right" size={14} color="#FF5C5C" />
          </View>
          <View>
            <Text style={[styles.statLabel, { fontFamily: "DMSans_400Regular" }]}>Expenses</Text>
            <Text style={[styles.statValue, { color: "#FF5C5C", fontFamily: "DMSans_700Bold" }]}>
              ₹{formatAmount(expense)}
            </Text>
          </View>
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 24,
    padding: 24,
    marginBottom: 20,
  },
  label: {
    fontSize: 13,
    color: "rgba(255,255,255,0.6)",
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  balance: {
    fontSize: 42,
    color: "#FFFFFF",
    marginBottom: 20,
    letterSpacing: -1,
  },
  divider: {
    height: 1,
    backgroundColor: "rgba(255,255,255,0.12)",
    marginBottom: 20,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  statItem: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  statIcon: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: "rgba(0,200,150,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  statLabel: {
    fontSize: 12,
    color: "rgba(255,255,255,0.55)",
  },
  statValue: {
    fontSize: 16,
    marginTop: 1,
  },
  verticalDivider: {
    width: 1,
    height: 36,
    backgroundColor: "rgba(255,255,255,0.12)",
    marginHorizontal: 16,
  },
});
