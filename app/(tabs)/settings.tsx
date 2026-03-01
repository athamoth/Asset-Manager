import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  useColorScheme,
  Pressable,
  TextInput,
  Alert,
  Modal,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import { Colors } from "@/constants/colors";
import { useApp } from "@/contexts/AppContext";
import { Category, PaymentMode, Tag } from "@/lib/storage";

const CATEGORY_COLORS = ["#00C896", "#5B8DEF", "#FF7675", "#FDCB6E", "#A29BFE", "#FD79A8", "#00CEC9", "#FF9F43", "#74B9FF"];
const CATEGORY_ICONS = ["briefcase", "shopping-cart", "coffee", "heart", "map", "book", "gift", "zap", "droplet", "film", "code", "pocket", "trending-up", "bar-chart-2", "navigation", "smartphone", "repeat", "dollar-sign"];

type SettingsTab = "categories" | "payments" | "tags";

export default function SettingsScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme !== "light";
  const theme = isDark ? Colors.dark : Colors.light;
  const insets = useSafeAreaInsets();
  const topInsets = Platform.OS === "web" ? 67 : insets.top;
  const { categories, paymentModes, tags, transactions, addCategory, deleteCategory, addPaymentMode, deletePaymentMode, addTag, deleteTag, getCategoryById } = useApp();

  const [activeTab, setActiveTab] = useState<SettingsTab>("categories");
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<"category" | "payment" | "tag">("category");
  const [newName, setNewName] = useState("");
  const [newIcon, setNewIcon] = useState("circle");
  const [newColor, setNewColor] = useState(CATEGORY_COLORS[0]);
  const [newCatType, setNewCatType] = useState<"income" | "expense" | "both">("expense");

  function openModal(mode: "category" | "payment" | "tag") {
    setModalMode(mode);
    setNewName("");
    setNewIcon("circle");
    setNewColor(CATEGORY_COLORS[0]);
    setNewCatType("expense");
    setShowModal(true);
  }

  async function handleAdd() {
    if (!newName.trim()) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    if (modalMode === "category") {
      await addCategory({ name: newName.trim(), icon: newIcon, color: newColor, type: newCatType });
    } else if (modalMode === "payment") {
      await addPaymentMode({ name: newName.trim(), icon: newIcon });
    } else {
      await addTag({ name: newName.trim(), color: newColor });
    }
    setShowModal(false);
  }

  async function handleDeleteCategory(id: string) {
    Alert.alert("Delete Category", "Delete this category?", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => deleteCategory(id) },
    ]);
  }

  async function handleDeletePayment(id: string) {
    Alert.alert("Delete Payment Mode", "Delete this payment mode?", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => deletePaymentMode(id) },
    ]);
  }

  async function handleDeleteTag(id: string) {
    Alert.alert("Delete Tag", "Delete this tag?", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => deleteTag(id) },
    ]);
  }

  async function handleExport() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const header = "Type,Amount,Category,Date,Notes\n";
    const rows = transactions.map(t => {
      const cat = getCategoryById(t.categoryId)?.name || "";
      return `${t.type},${t.amount},${cat},${t.date},"${t.notes || ""}"`;
    }).join("\n");
    const csv = header + rows;
    const path = (FileSystem.documentDirectory || "") + "wealthly_export.csv";
    await FileSystem.writeAsStringAsync(path, csv, { encoding: FileSystem.EncodingType.UTF8 });
    await Sharing.shareAsync(path, { mimeType: "text/csv", dialogTitle: "Export Transactions" });
  }

  const settingsTabs: { label: string; value: SettingsTab }[] = [
    { label: "Categories", value: "categories" },
    { label: "Payments", value: "payments" },
    { label: "Tags", value: "tags" },
  ];

  const incomeCategories = categories.filter(c => c.type === "income");
  const expenseCategories = categories.filter(c => c.type === "expense");
  const bothCategories = categories.filter(c => c.type === "both");

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.topBar, { paddingTop: topInsets + 16 }]}>
        <Text style={[styles.title, { color: theme.text, fontFamily: "DMSans_700Bold" }]}>
          Settings
        </Text>
      </View>

      {/* Tabs */}
      <View style={[styles.tabRow, { paddingHorizontal: 20, marginBottom: 16 }]}>
        {settingsTabs.map(t => (
          <Pressable
            key={t.value}
            onPress={() => { Haptics.selectionAsync(); setActiveTab(t.value); }}
            style={[
              styles.tab,
              activeTab === t.value
                ? { backgroundColor: theme.income }
                : { backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1 },
            ]}
          >
            <Text style={[
              styles.tabText,
              {
                color: activeTab === t.value ? "#fff" : theme.textSecondary,
                fontFamily: activeTab === t.value ? "DMSans_700Bold" : "DMSans_400Regular",
              },
            ]}>
              {t.label}
            </Text>
          </Pressable>
        ))}
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 100 }]}
      >
        {/* Add Button */}
        <Pressable
          onPress={() => openModal(activeTab === "categories" ? "category" : activeTab === "payments" ? "payment" : "tag")}
          style={[styles.addRow, { backgroundColor: theme.card, borderColor: theme.border }]}
        >
          <Feather name="plus-circle" size={18} color={theme.income} />
          <Text style={[styles.addRowText, { color: theme.income, fontFamily: "DMSans_500Medium" }]}>
            Add {activeTab === "categories" ? "Category" : activeTab === "payments" ? "Payment Mode" : "Tag"}
          </Text>
        </Pressable>

        {/* Categories */}
        {activeTab === "categories" && (
          <>
            {[{ label: "Income", items: incomeCategories }, { label: "Expense", items: expenseCategories }, { label: "Both", items: bothCategories }]
              .filter(g => g.items.length > 0)
              .map(group => (
                <View key={group.label} style={{ marginBottom: 16 }}>
                  <Text style={[styles.groupLabel, { color: theme.textTertiary, fontFamily: "DMSans_500Medium" }]}>
                    {group.label}
                  </Text>
                  {group.items.map(cat => (
                    <View key={cat.id} style={[styles.listItem, { backgroundColor: theme.card, borderColor: theme.border }]}>
                      <View style={[styles.catIcon, { backgroundColor: `${cat.color}22` }]}>
                        <Feather name={(cat.icon as any) || "circle"} size={16} color={cat.color} />
                      </View>
                      <Text style={[styles.listItemText, { color: theme.text, fontFamily: "DMSans_500Medium" }]}>
                        {cat.name}
                      </Text>
                      <Pressable onPress={() => handleDeleteCategory(cat.id)} hitSlop={8}>
                        <Feather name="trash-2" size={16} color={theme.textTertiary} />
                      </Pressable>
                    </View>
                  ))}
                </View>
              ))}
          </>
        )}

        {/* Payment Modes */}
        {activeTab === "payments" && (
          <>
            {paymentModes.map(pm => (
              <View key={pm.id} style={[styles.listItem, { backgroundColor: theme.card, borderColor: theme.border }]}>
                <View style={[styles.catIcon, { backgroundColor: isDark ? "rgba(91,141,239,0.15)" : "rgba(91,141,239,0.1)" }]}>
                  <Feather name={(pm.icon as any) || "credit-card"} size={16} color="#5B8DEF" />
                </View>
                <Text style={[styles.listItemText, { color: theme.text, fontFamily: "DMSans_500Medium" }]}>
                  {pm.name}
                </Text>
                <Pressable onPress={() => handleDeletePayment(pm.id)} hitSlop={8}>
                  <Feather name="trash-2" size={16} color={theme.textTertiary} />
                </Pressable>
              </View>
            ))}
          </>
        )}

        {/* Tags */}
        {activeTab === "tags" && (
          <>
            {tags.map(tag => (
              <View key={tag.id} style={[styles.listItem, { backgroundColor: theme.card, borderColor: theme.border }]}>
                <View style={[styles.tagDot, { backgroundColor: tag.color }]} />
                <Text style={[styles.listItemText, { color: theme.text, fontFamily: "DMSans_500Medium" }]}>
                  {tag.name}
                </Text>
                <Pressable onPress={() => handleDeleteTag(tag.id)} hitSlop={8}>
                  <Feather name="trash-2" size={16} color={theme.textTertiary} />
                </Pressable>
              </View>
            ))}
          </>
        )}

        {/* Export */}
        <View style={styles.section}>
          <Text style={[styles.groupLabel, { color: theme.textTertiary, fontFamily: "DMSans_500Medium" }]}>
            Data
          </Text>
          <Pressable
            onPress={handleExport}
            style={[styles.exportBtn, { backgroundColor: theme.card, borderColor: theme.border }]}
          >
            <Feather name="download" size={18} color={theme.income} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.exportTitle, { color: theme.text, fontFamily: "DMSans_700Bold" }]}>
                Export to CSV
              </Text>
              <Text style={[styles.exportDesc, { color: theme.textSecondary, fontFamily: "DMSans_400Regular" }]}>
                {transactions.length} transactions
              </Text>
            </View>
            <Feather name="chevron-right" size={16} color={theme.textTertiary} />
          </Pressable>
        </View>
      </ScrollView>

      {/* Modal */}
      <Modal visible={showModal} animationType="slide" transparent onRequestClose={() => setShowModal(false)}>
        <Pressable style={styles.modalOverlay} onPress={() => setShowModal(false)} />
        <View style={[styles.modalSheet, { backgroundColor: theme.card, paddingBottom: insets.bottom + 20 }]}>
          <View style={[styles.modalHandle, { backgroundColor: theme.border }]} />
          <Text style={[styles.modalTitle, { color: theme.text, fontFamily: "DMSans_700Bold" }]}>
            Add {modalMode === "category" ? "Category" : modalMode === "payment" ? "Payment Mode" : "Tag"}
          </Text>

          <Text style={[styles.inputLabel, { color: theme.textSecondary, fontFamily: "DMSans_500Medium" }]}>Name</Text>
          <TextInput
            value={newName}
            onChangeText={setNewName}
            placeholder="Enter name..."
            placeholderTextColor={theme.textTertiary}
            style={[styles.modalInput, { color: theme.text, backgroundColor: theme.inputBg, fontFamily: "DMSans_400Regular" }]}
            autoFocus
          />

          {modalMode === "category" && (
            <>
              <Text style={[styles.inputLabel, { color: theme.textSecondary, fontFamily: "DMSans_500Medium" }]}>Type</Text>
              <View style={styles.typeRow}>
                {(["income", "expense", "both"] as const).map(t => (
                  <Pressable
                    key={t}
                    onPress={() => setNewCatType(t)}
                    style={[
                      styles.typeChip,
                      newCatType === t
                        ? { backgroundColor: theme.income, borderColor: theme.income }
                        : { borderColor: theme.border, backgroundColor: theme.inputBg },
                    ]}
                  >
                    <Text style={[styles.typeChipText, { color: newCatType === t ? "#fff" : theme.textSecondary, fontFamily: "DMSans_400Regular" }]}>
                      {t.charAt(0).toUpperCase() + t.slice(1)}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Text style={[styles.inputLabel, { color: theme.textSecondary, fontFamily: "DMSans_500Medium" }]}>Icon</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
                <View style={styles.iconRow}>
                  {CATEGORY_ICONS.map(icon => (
                    <Pressable
                      key={icon}
                      onPress={() => setNewIcon(icon)}
                      style={[
                        styles.iconChip,
                        newIcon === icon
                          ? { backgroundColor: newColor, borderColor: newColor }
                          : { backgroundColor: theme.inputBg, borderColor: theme.border },
                      ]}
                    >
                      <Feather name={(icon as any)} size={16} color={newIcon === icon ? "#fff" : theme.textSecondary} />
                    </Pressable>
                  ))}
                </View>
              </ScrollView>
            </>
          )}

          {(modalMode === "category" || modalMode === "tag") && (
            <>
              <Text style={[styles.inputLabel, { color: theme.textSecondary, fontFamily: "DMSans_500Medium" }]}>Color</Text>
              <View style={styles.colorRow}>
                {CATEGORY_COLORS.map(c => (
                  <Pressable
                    key={c}
                    onPress={() => setNewColor(c)}
                    style={[
                      styles.colorDot,
                      { backgroundColor: c },
                      newColor === c && { borderWidth: 3, borderColor: "#fff" },
                    ]}
                  />
                ))}
              </View>
            </>
          )}

          {modalMode === "payment" && (
            <>
              <Text style={[styles.inputLabel, { color: theme.textSecondary, fontFamily: "DMSans_500Medium" }]}>Icon</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
                <View style={styles.iconRow}>
                  {CATEGORY_ICONS.map(icon => (
                    <Pressable
                      key={icon}
                      onPress={() => setNewIcon(icon)}
                      style={[
                        styles.iconChip,
                        newIcon === icon
                          ? { backgroundColor: "#5B8DEF", borderColor: "#5B8DEF" }
                          : { backgroundColor: theme.inputBg, borderColor: theme.border },
                      ]}
                    >
                      <Feather name={(icon as any)} size={16} color={newIcon === icon ? "#fff" : theme.textSecondary} />
                    </Pressable>
                  ))}
                </View>
              </ScrollView>
            </>
          )}

          <Pressable
            onPress={handleAdd}
            style={[styles.addButton, { backgroundColor: theme.income }]}
          >
            <Text style={[styles.addButtonText, { fontFamily: "DMSans_700Bold" }]}>Add</Text>
          </Pressable>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: {
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  title: { fontSize: 28 },
  tabRow: {
    flexDirection: "row",
    gap: 8,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: "center",
  },
  tabText: { fontSize: 13 },
  scroll: { paddingHorizontal: 20 },
  addRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 16,
  },
  addRowText: { fontSize: 14 },
  groupLabel: {
    fontSize: 12,
    letterSpacing: 0.5,
    marginBottom: 8,
    textTransform: "uppercase",
  },
  listItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 8,
  },
  catIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  tagDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  listItemText: { flex: 1, fontSize: 14 },
  section: { marginTop: 8 },
  exportBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  exportTitle: { fontSize: 15 },
  exportDesc: { fontSize: 12, marginTop: 2 },
  modalOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalSheet: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
  },
  modalHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 12,
    letterSpacing: 0.3,
    marginBottom: 8,
  },
  modalInput: {
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    marginBottom: 16,
  },
  typeRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 16,
  },
  typeChip: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  typeChipText: { fontSize: 13 },
  iconRow: {
    flexDirection: "row",
    gap: 8,
    paddingBottom: 4,
  },
  iconChip: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  colorRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 24,
    flexWrap: "wrap",
  },
  colorDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  addButton: {
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: "center",
  },
  addButtonText: {
    color: "#fff",
    fontSize: 16,
  },
});
