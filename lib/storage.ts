import AsyncStorage from "@react-native-async-storage/async-storage";

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  type: "income" | "expense" | "both";
}

export interface PaymentMode {
  id: string;
  name: string;
  icon: string;
}

export interface Tag {
  id: string;
  name: string;
  color: string;
}

export interface Transaction {
  id: string;
  type: "income" | "expense";
  amount: number;
  categoryId: string;
  paymentModeId?: string;
  date: string;
  notes: string;
  tagIds: string[];
  createdAt: string;
}

export const DEFAULT_INCOME_CATEGORIES: Category[] = [
  { id: "cat_salary", name: "Salary", icon: "briefcase", color: "#00C896", type: "income" },
  { id: "cat_business", name: "Business", icon: "trending-up", color: "#5B8DEF", type: "income" },
  { id: "cat_gift_in", name: "Gift", icon: "gift", color: "#FF9F43", type: "income" },
  { id: "cat_investment", name: "Investment", icon: "bar-chart-2", color: "#F5C842", type: "income" },
  { id: "cat_freelance", name: "Freelance", icon: "code", color: "#A29BFE", type: "income" },
  { id: "cat_other_in", name: "Other", icon: "plus-circle", color: "#74B9FF", type: "income" },
];

export const DEFAULT_EXPENSE_CATEGORIES: Category[] = [
  { id: "cat_food", name: "Food", icon: "coffee", color: "#FF7675", type: "expense" },
  { id: "cat_grocery", name: "Grocery", icon: "shopping-bag", color: "#55EFC4", type: "expense" },
  { id: "cat_transport", name: "Transport", icon: "navigation", color: "#74B9FF", type: "expense" },
  { id: "cat_fuel", name: "Fuel", icon: "droplet", color: "#FDCB6E", type: "expense" },
  { id: "cat_health", name: "Health", icon: "heart", color: "#FF6B9D", type: "expense" },
  { id: "cat_entertainment", name: "Entertainment", icon: "film", color: "#A29BFE", type: "expense" },
  { id: "cat_shopping", name: "Shopping", icon: "shopping-cart", color: "#FD79A8", type: "expense" },
  { id: "cat_bills", name: "Bills", icon: "zap", color: "#F0C040", type: "expense" },
  { id: "cat_travel", name: "Travel", icon: "map", color: "#00CEC9", type: "expense" },
  { id: "cat_gift_ex", name: "Gift", icon: "gift", color: "#FF9F43", type: "expense" },
  { id: "cat_education", name: "Education", icon: "book", color: "#6C5CE7", type: "expense" },
  { id: "cat_other_ex", name: "Other", icon: "more-horizontal", color: "#B2BEC3", type: "expense" },
];

export const DEFAULT_PAYMENT_MODES: PaymentMode[] = [
  { id: "pm_cash", name: "Cash", icon: "dollar-sign" },
  { id: "pm_credit", name: "Credit Card", icon: "credit-card" },
  { id: "pm_debit", name: "Debit Card", icon: "credit-card" },
  { id: "pm_upi", name: "UPI", icon: "smartphone" },
  { id: "pm_bank", name: "Bank Transfer", icon: "repeat" },
  { id: "pm_wallet", name: "Wallet", icon: "pocket" },
];

export const DEFAULT_TAGS: Tag[] = [
  { id: "tag_personal", name: "Personal", color: "#74B9FF" },
  { id: "tag_work", name: "Work", color: "#55EFC4" },
  { id: "tag_family", name: "Family", color: "#FD79A8" },
  { id: "tag_recurring", name: "Recurring", color: "#FDCB6E" },
];

const KEYS = {
  transactions: "wealthly_transactions",
  categories: "wealthly_categories",
  paymentModes: "wealthly_payment_modes",
  tags: "wealthly_tags",
};

function generateId(): string {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

export async function loadTransactions(): Promise<Transaction[]> {
  const raw = await AsyncStorage.getItem(KEYS.transactions);
  return raw ? JSON.parse(raw) : [];
}

export async function saveTransactions(transactions: Transaction[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.transactions, JSON.stringify(transactions));
}

export async function loadCategories(): Promise<Category[]> {
  const raw = await AsyncStorage.getItem(KEYS.categories);
  if (!raw) {
    const defaults = [...DEFAULT_INCOME_CATEGORIES, ...DEFAULT_EXPENSE_CATEGORIES];
    await AsyncStorage.setItem(KEYS.categories, JSON.stringify(defaults));
    return defaults;
  }
  return JSON.parse(raw);
}

export async function saveCategories(categories: Category[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.categories, JSON.stringify(categories));
}

export async function loadPaymentModes(): Promise<PaymentMode[]> {
  const raw = await AsyncStorage.getItem(KEYS.paymentModes);
  if (!raw) {
    await AsyncStorage.setItem(KEYS.paymentModes, JSON.stringify(DEFAULT_PAYMENT_MODES));
    return DEFAULT_PAYMENT_MODES;
  }
  return JSON.parse(raw);
}

export async function savePaymentModes(modes: PaymentMode[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.paymentModes, JSON.stringify(modes));
}

export async function loadTags(): Promise<Tag[]> {
  const raw = await AsyncStorage.getItem(KEYS.tags);
  if (!raw) {
    await AsyncStorage.setItem(KEYS.tags, JSON.stringify(DEFAULT_TAGS));
    return DEFAULT_TAGS;
  }
  return JSON.parse(raw);
}

export async function saveTags(tags: Tag[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.tags, JSON.stringify(tags));
}

export { generateId };
