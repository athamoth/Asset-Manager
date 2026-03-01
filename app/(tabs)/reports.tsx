import React, { useMemo, useState } from "react";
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
import { Svg, G, Path, Circle, Rect, Text as SvgText } from "react-native-svg";
import * as Haptics from "expo-haptics";
import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import { Colors } from "@/constants/colors";
import { useApp } from "@/contexts/AppContext";

type ReportPeriod = "1m" | "3m" | "6m" | "1y";

function getStartDate(period: ReportPeriod): Date {
  const now = new Date();
  if (period === "1m") { now.setMonth(now.getMonth() - 1); return now; }
  if (period === "3m") { now.setMonth(now.getMonth() - 3); return now; }
  if (period === "6m") { now.setMonth(now.getMonth() - 6); return now; }
  now.setFullYear(now.getFullYear() - 1);
  return now;
}

function formatCurrency(n: number) {
  if (n >= 1000) return `$${(n / 1000).toFixed(1)}k`;
  return `$${n.toFixed(0)}`;
}

const PIE_COLORS = ["#00C896", "#5B8DEF", "#FF7675", "#FDCB6E", "#A29BFE", "#FD79A8", "#00CEC9", "#FF9F43", "#74B9FF", "#55EFC4"];

function PieChart({ data }: { data: { label: string; value: number; color: string }[] }) {
  const size = 180;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 70;
  const innerRadius = 40;

  const total = data.reduce((s, d) => s + d.value, 0);
  if (total === 0) return null;

  let startAngle = -Math.PI / 2;
  const slices = data.map(d => {
    const angle = (d.value / total) * 2 * Math.PI;
    const endAngle = startAngle + angle;
    const slice = { ...d, startAngle, endAngle };
    startAngle = endAngle;
    return slice;
  });

  function polarToCart(cx: number, cy: number, r: number, angle: number) {
    return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
  }

  function describeArc(startAngle: number, endAngle: number) {
    const s = polarToCart(cx, cy, radius, startAngle);
    const e = polarToCart(cx, cy, radius, endAngle);
    const si = polarToCart(cx, cy, innerRadius, startAngle);
    const ei = polarToCart(cx, cy, innerRadius, endAngle);
    const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;
    return [
      `M ${s.x} ${s.y}`,
      `A ${radius} ${radius} 0 ${largeArc} 1 ${e.x} ${e.y}`,
      `L ${ei.x} ${ei.y}`,
      `A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${si.x} ${si.y}`,
      "Z",
    ].join(" ");
  }

  return (
    <Svg width={size} height={size}>
      <G>
        {slices.map((s, i) => (
          <Path key={i} d={describeArc(s.startAngle, s.endAngle)} fill={s.color} />
        ))}
      </G>
    </Svg>
  );
}

function BarChart({ data }: { data: { month: string; income: number; expense: number }[] }) {
  const chartWidth = 320;
  const chartHeight = 140;
  const padding = { top: 10, bottom: 30, left: 10, right: 10 };
  const innerW = chartWidth - padding.left - padding.right;
  const innerH = chartHeight - padding.top - padding.bottom;

  if (!data.length) return null;

  const maxVal = Math.max(...data.flatMap(d => [d.income, d.expense]), 1);
  const barGroupWidth = innerW / data.length;
  const barW = Math.min(barGroupWidth * 0.35, 16);

  return (
    <Svg width={chartWidth} height={chartHeight}>
      <G transform={`translate(${padding.left}, ${padding.top})`}>
        {data.map((d, i) => {
          const x = i * barGroupWidth + barGroupWidth / 2;
          const incH = (d.income / maxVal) * innerH;
          const expH = (d.expense / maxVal) * innerH;
          return (
            <G key={i}>
              <Rect
                x={x - barW - 2}
                y={innerH - incH}
                width={barW}
                height={incH}
                fill="#00C896"
                rx={3}
              />
              <Rect
                x={x + 2}
                y={innerH - expH}
                width={barW}
                height={expH}
                fill="#FF5C5C"
                rx={3}
              />
              <SvgText
                x={x}
                y={innerH + 18}
                textAnchor="middle"
                fontSize="10"
                fill="#6B7A99"
              >
                {d.month}
              </SvgText>
            </G>
          );
        })}
      </G>
    </Svg>
  );
}

export default function ReportsScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme !== "light";
  const theme = isDark ? Colors.dark : Colors.light;
  const insets = useSafeAreaInsets();
  const { transactions, categories, getCategoryById } = useApp();
  const [period, setPeriod] = useState<ReportPeriod>("1m");
  const [chartType, setChartType] = useState<"expense" | "income">("expense");

  const topInsets = Platform.OS === "web" ? 67 : insets.top;

  const filteredTx = useMemo(() => {
    const start = getStartDate(period);
    return transactions.filter(t => new Date(t.date) >= start);
  }, [transactions, period]);

  const pieData = useMemo(() => {
    const byCategory: Record<string, number> = {};
    filteredTx.filter(t => t.type === chartType).forEach(t => {
      byCategory[t.categoryId] = (byCategory[t.categoryId] || 0) + t.amount;
    });
    return Object.entries(byCategory)
      .map(([id, value], i) => ({
        label: getCategoryById(id)?.name || "Other",
        value,
        color: PIE_COLORS[i % PIE_COLORS.length],
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 8);
  }, [filteredTx, chartType, getCategoryById]);

  const barData = useMemo(() => {
    const now = new Date();
    const months: { month: string; income: number; expense: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const label = d.toLocaleDateString("en-US", { month: "short" });
      const m = d.getMonth();
      const y = d.getFullYear();
      const monthTx = transactions.filter(t => {
        const td = new Date(t.date);
        return td.getMonth() === m && td.getFullYear() === y;
      });
      months.push({
        month: label,
        income: monthTx.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0),
        expense: monthTx.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0),
      });
    }
    return months;
  }, [transactions]);

  const totals = useMemo(() => ({
    income: filteredTx.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0),
    expense: filteredTx.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0),
  }), [filteredTx]);

  async function handleExport() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const header = "Type,Amount,Category,PaymentMode,Date,Notes,Tags\n";
    const rows = transactions.map(t => {
      const cat = getCategoryById(t.categoryId)?.name || "";
      return `${t.type},${t.amount},${cat},,${t.date},"${t.notes || ""}","${t.tagIds.join("|")}"`;
    }).join("\n");
    const csv = header + rows;
    const path = (FileSystem.documentDirectory || "") + "wealthly_export.csv";
    await FileSystem.writeAsStringAsync(path, csv, { encoding: FileSystem.EncodingType.UTF8 });
    await Sharing.shareAsync(path, { mimeType: "text/csv", dialogTitle: "Export Transactions" });
  }

  const periods: { label: string; value: ReportPeriod }[] = [
    { label: "1M", value: "1m" },
    { label: "3M", value: "3m" },
    { label: "6M", value: "6m" },
    { label: "1Y", value: "1y" },
  ];

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.topBar, { paddingTop: topInsets + 16 }]}>
        <Text style={[styles.title, { color: theme.text, fontFamily: "DMSans_700Bold" }]}>
          Reports
        </Text>
        <Pressable onPress={handleExport} style={[styles.exportBtn, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Feather name="download" size={16} color={theme.income} />
          <Text style={[styles.exportText, { color: theme.income, fontFamily: "DMSans_500Medium" }]}>
            Export
          </Text>
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 100 }]}
      >
        {/* Period Filter */}
        <View style={[styles.periodRow, { backgroundColor: theme.inputBg }]}>
          {periods.map(p => (
            <Pressable
              key={p.value}
              onPress={() => { Haptics.selectionAsync(); setPeriod(p.value); }}
              style={[
                styles.periodBtn,
                period === p.value && { backgroundColor: theme.income },
              ]}
            >
              <Text style={[
                styles.periodLabel,
                {
                  color: period === p.value ? "#fff" : theme.textSecondary,
                  fontFamily: period === p.value ? "DMSans_700Bold" : "DMSans_400Regular",
                },
              ]}>
                {p.label}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Summary Cards */}
        <View style={styles.summaryRow}>
          <View style={[styles.summaryCard, { backgroundColor: isDark ? "rgba(0,200,150,0.12)" : "rgba(0,160,122,0.1)", borderColor: theme.income }]}>
            <Feather name="arrow-down-left" size={16} color={theme.income} />
            <Text style={[styles.summaryLabel, { color: theme.income, fontFamily: "DMSans_400Regular" }]}>Income</Text>
            <Text style={[styles.summaryValue, { color: theme.income, fontFamily: "DMSans_700Bold" }]}>
              ${totals.income.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </Text>
          </View>
          <View style={[styles.summaryCard, { backgroundColor: isDark ? "rgba(255,92,92,0.12)" : "rgba(217,64,64,0.1)", borderColor: theme.expense }]}>
            <Feather name="arrow-up-right" size={16} color={theme.expense} />
            <Text style={[styles.summaryLabel, { color: theme.expense, fontFamily: "DMSans_400Regular" }]}>Expenses</Text>
            <Text style={[styles.summaryValue, { color: theme.expense, fontFamily: "DMSans_700Bold" }]}>
              ${totals.expense.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </Text>
          </View>
        </View>

        {/* Pie Chart */}
        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <View style={styles.cardHeader}>
            <Text style={[styles.cardTitle, { color: theme.text, fontFamily: "DMSans_700Bold" }]}>
              By Category
            </Text>
            <View style={[styles.chartToggle, { backgroundColor: theme.inputBg }]}>
              {(["expense", "income"] as const).map(ct => (
                <Pressable
                  key={ct}
                  onPress={() => { Haptics.selectionAsync(); setChartType(ct); }}
                  style={[
                    styles.chartToggleBtn,
                    chartType === ct && { backgroundColor: ct === "income" ? theme.income : theme.expense },
                  ]}
                >
                  <Text style={[
                    styles.chartToggleText,
                    { color: chartType === ct ? "#fff" : theme.textSecondary, fontFamily: "DMSans_500Medium" },
                  ]}>
                    {ct === "income" ? "Income" : "Exp."}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {pieData.length > 0 ? (
            <View style={styles.pieContainer}>
              <PieChart data={pieData} />
              <View style={styles.legend}>
                {pieData.map((d, i) => (
                  <View key={i} style={styles.legendItem}>
                    <View style={[styles.legendDot, { backgroundColor: d.color }]} />
                    <Text style={[styles.legendLabel, { color: theme.textSecondary, fontFamily: "DMSans_400Regular" }]} numberOfLines={1}>
                      {d.label}
                    </Text>
                    <Text style={[styles.legendValue, { color: theme.text, fontFamily: "DMSans_700Bold" }]}>
                      ${d.value.toFixed(0)}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          ) : (
            <View style={styles.emptyChart}>
              <Feather name="pie-chart" size={32} color={theme.textTertiary} />
              <Text style={[styles.emptyText, { color: theme.textSecondary, fontFamily: "DMSans_400Regular" }]}>
                No data for this period
              </Text>
            </View>
          )}
        </View>

        {/* Bar Chart */}
        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.cardTitle, { color: theme.text, fontFamily: "DMSans_700Bold", marginBottom: 16 }]}>
            Monthly Overview
          </Text>
          <View style={styles.barLegend}>
            <View style={styles.barLegendItem}>
              <View style={[styles.barLegendDot, { backgroundColor: "#00C896" }]} />
              <Text style={[styles.barLegendText, { color: theme.textSecondary, fontFamily: "DMSans_400Regular" }]}>Income</Text>
            </View>
            <View style={styles.barLegendItem}>
              <View style={[styles.barLegendDot, { backgroundColor: "#FF5C5C" }]} />
              <Text style={[styles.barLegendText, { color: theme.textSecondary, fontFamily: "DMSans_400Regular" }]}>Expense</Text>
            </View>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <BarChart data={barData} />
          </ScrollView>
        </View>
      </ScrollView>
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
  exportBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  exportText: { fontSize: 13 },
  scroll: { paddingHorizontal: 20 },
  periodRow: {
    flexDirection: "row",
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
  },
  periodBtn: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 8,
    borderRadius: 8,
  },
  periodLabel: { fontSize: 13 },
  summaryRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 16,
  },
  summaryCard: {
    flex: 1,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    gap: 4,
  },
  summaryLabel: { fontSize: 12 },
  summaryValue: { fontSize: 18 },
  card: {
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  cardTitle: { fontSize: 17 },
  chartToggle: {
    flexDirection: "row",
    borderRadius: 8,
    padding: 3,
  },
  chartToggleBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  chartToggleText: { fontSize: 12 },
  pieContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 20,
  },
  legend: { flex: 1, gap: 8 },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendLabel: { flex: 1, fontSize: 12 },
  legendValue: { fontSize: 12 },
  emptyChart: {
    alignItems: "center",
    paddingVertical: 32,
    gap: 10,
  },
  emptyText: { fontSize: 14 },
  barLegend: {
    flexDirection: "row",
    gap: 16,
    marginBottom: 12,
  },
  barLegendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  barLegendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  barLegendText: { fontSize: 12 },
});
