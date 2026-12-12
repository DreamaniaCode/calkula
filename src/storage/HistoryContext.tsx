import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  HistoryCategory,
  HistoryItem,
  HistoryLine,
  loadHistory,
  saveHistoryList,
} from './historyStorage';
import {
  DEFAULT_PAYROLL_SETTINGS,
  DefaultPayrollSettings,
  loadPayrollDefaults,
  savePayrollDefaults,
} from './settingsStorage';

interface NewHistoryPayload {
  category: HistoryCategory;
  title: string;
  primaryLabel: string;
  primaryValue: string;
  summary: string;
  lines: HistoryLine[];
}

interface HistoryContextValue {
  items: HistoryItem[];
  payrollDefaults: DefaultPayrollSettings;
  defaultsLoaded: boolean;
  addHistoryItem: (payload: NewHistoryPayload) => void;
  deleteHistoryItem: (id: string) => void;
  clearHistory: () => void;
  updatePayrollDefaults: (next: DefaultPayrollSettings) => void;
}

const HistoryContext = createContext<HistoryContextValue>({
  items: [],
  payrollDefaults: DEFAULT_PAYROLL_SETTINGS,
  defaultsLoaded: false,
  addHistoryItem: () => {},
  deleteHistoryItem: () => {},
  clearHistory: () => {},
  updatePayrollDefaults: () => {},
});

export function HistoryProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [payrollDefaults, setPayrollDefaults] =
    useState<DefaultPayrollSettings>(DEFAULT_PAYROLL_SETTINGS);
  const [defaultsLoaded, setDefaultsLoaded] = useState(false);

  useEffect(() => {
    let mounted = true;
    Promise.all([loadHistory(), loadPayrollDefaults()]).then(
      ([loadedHistory, loadedDefaults]) => {
        if (!mounted) return;
        setItems(loadedHistory);
        setPayrollDefaults(loadedDefaults);
        setDefaultsLoaded(true);
      }
    );
    return () => {
      mounted = false;
    };
  }, []);

  const addHistoryItem = (payload: NewHistoryPayload) => {
    const entry: HistoryItem = {
      ...payload,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      createdAt: Date.now(),
    };
    setItems((prev) => {
      const next = [entry, ...prev].slice(0, 100);
      saveHistoryList(next);
      return next;
    });
  };

  const deleteHistoryItem = (id: string) => {
    setItems((prev) => {
      const next = prev.filter((item) => item.id !== id);
      saveHistoryList(next);
      return next;
    });
  };

  const clearHistory = () => {
    setItems([]);
    saveHistoryList([]);
  };

  const updatePayrollDefaults = (next: DefaultPayrollSettings) => {
    setPayrollDefaults(next);
    savePayrollDefaults(next);
  };

  return (
    <HistoryContext.Provider
      value={{
        items,
        payrollDefaults,
        defaultsLoaded,
        addHistoryItem,
        deleteHistoryItem,
        clearHistory,
        updatePayrollDefaults,
      }}
    >
      {children}
    </HistoryContext.Provider>
  );
}

export function useHistory() {
  return useContext(HistoryContext);
}
