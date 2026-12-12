import AsyncStorage from '@react-native-async-storage/async-storage';

export type HistoryCategory =
  | 'salary'
  | 'credit'
  | 'tva'
  | 'savings'
  | 'overtime';

export interface HistoryLine {
  label: string;
  value: string;
}

export interface HistoryItem {
  id: string;
  category: HistoryCategory;
  title: string;
  primaryLabel: string;
  primaryValue: string;
  summary: string;
  lines: HistoryLine[];
  createdAt: number;
}

const HISTORY_STORAGE_KEY = 'calkula_history_v1';
const MAX_HISTORY_ITEMS = 100;

export async function loadHistory(): Promise<HistoryItem[]> {
  try {
    const raw = await AsyncStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as HistoryItem[];
  } catch {
    return [];
  }
}

export async function saveHistoryList(items: HistoryItem[]): Promise<void> {
  try {
    await AsyncStorage.setItem(
      HISTORY_STORAGE_KEY,
      JSON.stringify(items.slice(0, MAX_HISTORY_ITEMS))
    );
  } catch {
    // Ignore storage quota errors cleanly
  }
}
