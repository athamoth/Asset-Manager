import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  useColorScheme,
  Pressable,
  TextInput,
  Platform,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { Colors } from "@/constants/colors";
import { useApp } from "@/contexts/AppContext";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";

type EntryType = "income" | "expense";

export default function AddEntryScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme !== "light";
  const theme = isDark ? Colors.dark : Colors.light;
  const insets = useSafeAreaInsets();
  const { categories, paymentModes, tags, addTransaction } = useApp();

  const [type, setType] = useState<EntryType>("expense");
  const [amount, setAmount] = useState("");
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [paymentModeId, setPaymentModeId] = useState<string | null>(null);
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [notes, setNotes] = useState("");
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  const filteredCategories = categories.filter(c => c.type === type || c.type === "both");

  async function handleSave() {
    if (!amount || parseFloat(amount) <= 0) {
      Alert.alert("Invalid Amount", "Please enter a valid amount.");
      return;
    }
    if (!categoryId) {
      Alert.alert("Select Category", "Please select a category.");
      return;
    }
    setIsSaving(true);
    try {
      await addTransaction({
        type,
        amount: parseFloat(amount),
        categoryId,
        paymentModeId: paymentModeId || undefined,
        date,
        notes,
        tagIds: selectedTagIds,
      });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.back();
    } catch {
      Alert.alert("Error", "Failed to save transaction.");
    } finally {
      setIsSaving(false);
    }
  }

  function toggleTag(id: string) {
    setSelectedTagIds(prev =>
      prev.includes(id) ? prev.filter(t => t !== id) : [...prev, id]
    );
  }

  const topInsets = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topInsets + 16 }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn} hitSlop={8}>
          <Feather name="x" size={22} color={theme.text} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: theme.text, fontFamily: "DMSans_700Bold" }]}>
          Add Entry
        </Text>
        <Pressable
          onPress={handleSave}
          disabled={isSaving}
          style={[styles.saveBtn, { backgroundColor: theme.income, opacity: isSaving ? 0.6 : 1 }]}
        >
          <Text style={[styles.saveBtnText, { fontFamily: "DMSans_700Bold" }]}>Save</Text>
        </Pressable>
      </View>

      <KeyboardAwareScrollViewCompat
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 40 }]}
        bottomOffset={20}
        keyboardShouldPersistTaps="handled"
      >
        {/* Type Toggle */}
        <View style={[styles.typeToggle, { backgroundColor: theme.inputBg }]}>
          {(["expense", "income"] as EntryType[]).map(t => (
            <Pressable
              key={t}
              onPress={() => {
                Haptics.selectionAsync();
                setType(t);
                setCategoryId(null);
              }}
              style={[
                styles.typeBtn,
                type === t && {
                  backgroundColor: t === "income" ? theme.income : theme.expense,
                },
              ]}
            >
              <Feather
                name={t === "income" ? "arrow-down-left" : "arrow-up-right"}
                size={16}
                color={type === t ? "#fff" : theme.textSecondary}
              />
              <Text
                style={[
                  styles.typeBtnText,
                  {
                    color: type === t ? "#fff" : theme.textSecondary,
                    fontFamily: type === t ? "DMSans_700Bold" : "DMSans_400Regular",
                  },
                ]}
              >
                {t === "income" ? "Income" : "Expense"}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Amount Input */}
        <View style={[styles.amountCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Text style={[styles.amountLabel, { color: theme.textSecondary, fontFamily: "DMSans_400Regular" }]}>
            Amount
          </Text>
          <View style={styles.amountRow}>
            <Text style={[styles.currencySign, { color: theme.textSecondary, fontFamily: "DMSans_700Bold" }]}>$</Text>
            <TextInput
              value={amount}
              onChangeText={v => setAmount(v.replace(/[^0-9.]/g, ""))}
              keyboardType="decimal-pad"
              placeholder="0.00"
              placeholderTextColor={theme.textTertiary}
              style={[styles.amountInput, { color: type === "income" ? theme.income : theme.expense, fontFamily: "DMSans_700Bold" }]}
              autoFocus
            />
          </View>
        </View>

        {/* Category */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: theme.textSecondary, fontFamily: "DMSans_500Medium" }]}>
            Category
          </Text>
          <View style={styles.chipGrid}>
            {filteredCategories.map(cat => {
              const selected = categoryId === cat.id;
              return (
                <Pressable
                  key={cat.id}
                  onPress={() => {
                    Haptics.selectionAsync();
                    setCategoryId(cat.id);
                  }}
                  style={[
                    styles.chip,
                    {
                      borderColor: selected ? cat.color : theme.border,
                      backgroundColor: selected
                        ? `${cat.color}22`
                        : theme.card,
                    },
                  ]}
                >
                  <Feather name={(cat.icon as any) || "circle"} size={14} color={selected ? cat.color : theme.textSecondary} />
                  <Text
                    style={[
                      styles.chipText,
                      {
                        color: selected ? cat.color : theme.textSecondary,
                        fontFamily: selected ? "DMSans_700Bold" : "DMSans_400Regular",
                      },
                    ]}
                  >
                    {cat.name}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Payment Mode (expenses only) */}
        {type === "expense" && (
          <View style={styles.section}>
            <Text style={[styles.sectionLabel, { color: theme.textSecondary, fontFamily: "DMSans_500Medium" }]}>
              Payment Mode
            </Text>
            <View style={styles.chipGrid}>
              {paymentModes.map(pm => {
                const selected = paymentModeId === pm.id;
                return (
                  <Pressable
                    key={pm.id}
                    onPress={() => {
                      Haptics.selectionAsync();
                      setPaymentModeId(selected ? null : pm.id);
                    }}
                    style={[
                      styles.chip,
                      {
                        borderColor: selected ? theme.income : theme.border,
                        backgroundColor: selected
                          ? (isDark ? "rgba(0,200,150,0.15)" : "rgba(0,160,122,0.1)")
                          : theme.card,
                      },
                    ]}
                  >
                    <Feather name={(pm.icon as any) || "credit-card"} size={14} color={selected ? theme.income : theme.textSecondary} />
                    <Text
                      style={[
                        styles.chipText,
                        {
                          color: selected ? theme.income : theme.textSecondary,
                          fontFamily: selected ? "DMSans_700Bold" : "DMSans_400Regular",
                        },
                      ]}
                    >
                      {pm.name}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}

        {/* Date */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: theme.textSecondary, fontFamily: "DMSans_500Medium" }]}>
            Date
          </Text>
          <View style={[styles.inputBox, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <Feather name="calendar" size={16} color={theme.textTertiary} />
            <TextInput
              value={date}
              onChangeText={setDate}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={theme.textTertiary}
              style={[styles.textInput, { color: theme.text, fontFamily: "DMSans_400Regular" }]}
            />
          </View>
        </View>

        {/* Notes */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: theme.textSecondary, fontFamily: "DMSans_500Medium" }]}>
            Notes
          </Text>
          <View style={[styles.inputBox, { backgroundColor: theme.card, borderColor: theme.border, alignItems: "flex-start", paddingVertical: 12 }]}>
            <Feather name="file-text" size={16} color={theme.textTertiary} style={{ marginTop: 2 }} />
            <TextInput
              value={notes}
              onChangeText={setNotes}
              placeholder="Add a note..."
              placeholderTextColor={theme.textTertiary}
              multiline
              numberOfLines={3}
              style={[styles.textInput, { color: theme.text, fontFamily: "DMSans_400Regular", minHeight: 60 }]}
            />
          </View>
        </View>

        {/* Tags */}
        {tags.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionLabel, { color: theme.textSecondary, fontFamily: "DMSans_500Medium" }]}>
              Tags
            </Text>
            <View style={styles.chipGrid}>
              {tags.map(tag => {
                const selected = selectedTagIds.includes(tag.id);
                return (
                  <Pressable
                    key={tag.id}
                    onPress={() => {
                      Haptics.selectionAsync();
                      toggleTag(tag.id);
                    }}
                    style={[
                      styles.chip,
                      {
                        borderColor: selected ? tag.color : theme.border,
                        backgroundColor: selected ? `${tag.color}22` : theme.card,
                      },
                    ]}
                  >
                    <View style={[styles.tagDot, { backgroundColor: tag.color }]} />
                    <Text
                      style={[
                        styles.chipText,
                        {
                          color: selected ? tag.color : theme.textSecondary,
                          fontFamily: selected ? "DMSans_700Bold" : "DMSans_400Regular",
                        },
                      ]}
                    >
                      {tag.name}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}
      </KeyboardAwareScrollViewCompat>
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
  saveBtn: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 10,
  },
  saveBtnText: {
    color: "#fff",
    fontSize: 15,
  },
  scroll: { paddingHorizontal: 20 },
  typeToggle: {
    flexDirection: "row",
    borderRadius: 14,
    padding: 4,
    marginBottom: 20,
  },
  typeBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
  },
  typeBtnText: { fontSize: 14 },
  amountCard: {
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
  },
  amountLabel: {
    fontSize: 13,
    marginBottom: 8,
    letterSpacing: 0.3,
  },
  amountRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  currencySign: {
    fontSize: 32,
    marginRight: 4,
  },
  amountInput: {
    fontSize: 48,
    flex: 1,
    letterSpacing: -1,
    padding: 0,
  },
  section: { marginBottom: 20 },
  sectionLabel: {
    fontSize: 13,
    marginBottom: 10,
    letterSpacing: 0.3,
  },
  chipGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    gap: 6,
  },
  chipText: { fontSize: 13 },
  tagDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  inputBox: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 10,
  },
  textInput: { flex: 1, fontSize: 14 },
});
