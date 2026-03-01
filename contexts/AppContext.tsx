import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode, useCallback } from "react";
import {
  Transaction,
  Category,
  PaymentMode,
  Tag,
  loadTransactions,
  saveTransactions,
  loadCategories,
  saveCategories,
  loadPaymentModes,
  savePaymentModes,
  loadTags,
  saveTags,
  generateId,
} from "@/lib/storage";

interface AppContextValue {
  transactions: Transaction[];
  categories: Category[];
  paymentModes: PaymentMode[];
  tags: Tag[];
  isLoading: boolean;

  addTransaction: (t: Omit<Transaction, "id" | "createdAt">) => Promise<void>;
  updateTransaction: (id: string, t: Partial<Transaction>) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;

  addCategory: (c: Omit<Category, "id">) => Promise<void>;
  updateCategory: (id: string, c: Partial<Category>) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;

  addPaymentMode: (p: Omit<PaymentMode, "id">) => Promise<void>;
  updatePaymentMode: (id: string, p: Partial<PaymentMode>) => Promise<void>;
  deletePaymentMode: (id: string) => Promise<void>;

  addTag: (t: Omit<Tag, "id">) => Promise<void>;
  updateTag: (id: string, t: Partial<Tag>) => Promise<void>;
  deleteTag: (id: string) => Promise<void>;

  getCategoryById: (id: string) => Category | undefined;
  getPaymentModeById: (id: string) => PaymentMode | undefined;
  getTagById: (id: string) => Tag | undefined;

  totalIncome: number;
  totalExpense: number;
  balance: number;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [paymentModes, setPaymentModes] = useState<PaymentMode[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function init() {
      const [t, c, p, g] = await Promise.all([
        loadTransactions(),
        loadCategories(),
        loadPaymentModes(),
        loadTags(),
      ]);
      setTransactions(t);
      setCategories(c);
      setPaymentModes(p);
      setTags(g);
      setIsLoading(false);
    }
    init();
  }, []);

  const addTransaction = useCallback(async (t: Omit<Transaction, "id" | "createdAt">) => {
    const newT: Transaction = { ...t, id: generateId(), createdAt: new Date().toISOString() };
    const updated = [newT, ...transactions];
    setTransactions(updated);
    await saveTransactions(updated);
  }, [transactions]);

  const updateTransaction = useCallback(async (id: string, t: Partial<Transaction>) => {
    const updated = transactions.map(tx => tx.id === id ? { ...tx, ...t } : tx);
    setTransactions(updated);
    await saveTransactions(updated);
  }, [transactions]);

  const deleteTransaction = useCallback(async (id: string) => {
    const updated = transactions.filter(tx => tx.id !== id);
    setTransactions(updated);
    await saveTransactions(updated);
  }, [transactions]);

  const addCategory = useCallback(async (c: Omit<Category, "id">) => {
    const newC: Category = { ...c, id: generateId() };
    const updated = [...categories, newC];
    setCategories(updated);
    await saveCategories(updated);
  }, [categories]);

  const updateCategory = useCallback(async (id: string, c: Partial<Category>) => {
    const updated = categories.map(cat => cat.id === id ? { ...cat, ...c } : cat);
    setCategories(updated);
    await saveCategories(updated);
  }, [categories]);

  const deleteCategory = useCallback(async (id: string) => {
    const updated = categories.filter(cat => cat.id !== id);
    setCategories(updated);
    await saveCategories(updated);
  }, [categories]);

  const addPaymentMode = useCallback(async (p: Omit<PaymentMode, "id">) => {
    const newP: PaymentMode = { ...p, id: generateId() };
    const updated = [...paymentModes, newP];
    setPaymentModes(updated);
    await savePaymentModes(updated);
  }, [paymentModes]);

  const updatePaymentMode = useCallback(async (id: string, p: Partial<PaymentMode>) => {
    const updated = paymentModes.map(pm => pm.id === id ? { ...pm, ...p } : pm);
    setPaymentModes(updated);
    await savePaymentModes(updated);
  }, [paymentModes]);

  const deletePaymentMode = useCallback(async (id: string) => {
    const updated = paymentModes.filter(pm => pm.id !== id);
    setPaymentModes(updated);
    await savePaymentModes(updated);
  }, [paymentModes]);

  const addTag = useCallback(async (t: Omit<Tag, "id">) => {
    const newT: Tag = { ...t, id: generateId() };
    const updated = [...tags, newT];
    setTags(updated);
    await saveTags(updated);
  }, [tags]);

  const updateTag = useCallback(async (id: string, t: Partial<Tag>) => {
    const updated = tags.map(tag => tag.id === id ? { ...tag, ...t } : tag);
    setTags(updated);
    await saveTags(updated);
  }, [tags]);

  const deleteTag = useCallback(async (id: string) => {
    const updated = tags.filter(tag => tag.id !== id);
    setTags(updated);
    await saveTags(updated);
  }, [tags]);

  const getCategoryById = useCallback((id: string) => categories.find(c => c.id === id), [categories]);
  const getPaymentModeById = useCallback((id: string) => paymentModes.find(p => p.id === id), [paymentModes]);
  const getTagById = useCallback((id: string) => tags.find(t => t.id === id), [tags]);

  const totalIncome = useMemo(() => transactions.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0), [transactions]);
  const totalExpense = useMemo(() => transactions.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0), [transactions]);
  const balance = useMemo(() => totalIncome - totalExpense, [totalIncome, totalExpense]);

  const value = useMemo<AppContextValue>(() => ({
    transactions, categories, paymentModes, tags, isLoading,
    addTransaction, updateTransaction, deleteTransaction,
    addCategory, updateCategory, deleteCategory,
    addPaymentMode, updatePaymentMode, deletePaymentMode,
    addTag, updateTag, deleteTag,
    getCategoryById, getPaymentModeById, getTagById,
    totalIncome, totalExpense, balance,
  }), [
    transactions, categories, paymentModes, tags, isLoading,
    addTransaction, updateTransaction, deleteTransaction,
    addCategory, updateCategory, deleteCategory,
    addPaymentMode, updatePaymentMode, deletePaymentMode,
    addTag, updateTag, deleteTag,
    getCategoryById, getPaymentModeById, getTagById,
    totalIncome, totalExpense, balance,
  ]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
