import AsyncStorage from '@react-native-async-storage/async-storage';

export interface DaretMember {
  id: string;
  name: string;
  paid: boolean;
}

export interface DaretGroup {
  id: string;
  name: string;
  monthlyContribution: number;
  currentRound: number;
  members: DaretMember[];
}

export const DEFAULT_DARET_GROUPS: DaretGroup[] = [
  {
    id: 'daret-1',
    name: 'Daret Bureau / الدارت',
    monthlyContribution: 1000,
    currentRound: 1,
    members: [
      { id: 'm1', name: 'Youssef', paid: true },
      { id: 'm2', name: 'Salma', paid: true },
      { id: 'm3', name: 'Amine', paid: false },
      { id: 'm4', name: 'Khadija', paid: false },
    ],
  },
];

const DARET_KEY = 'calkula_daret_groups_v1';
const DOTATION_KEY = 'calkula_dotation_spent_v1';

export async function loadDaretGroups(): Promise<DaretGroup[]> {
  try {
    const raw = await AsyncStorage.getItem(DARET_KEY);
    if (!raw) return DEFAULT_DARET_GROUPS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : DEFAULT_DARET_GROUPS;
  } catch {
    return DEFAULT_DARET_GROUPS;
  }
}

export async function saveDaretGroups(groups: DaretGroup[]): Promise<void> {
  try {
    await AsyncStorage.setItem(DARET_KEY, JSON.stringify(groups));
  } catch {
    // Ignore storage error
  }
}

export interface DotationSpentState {
  ecommerceSpent: number;
  touristSpent: number;
}

export async function loadDotationSpent(): Promise<DotationSpentState> {
  try {
    const raw = await AsyncStorage.getItem(DOTATION_KEY);
    if (!raw) return { ecommerceSpent: 0, touristSpent: 0 };
    const parsed = JSON.parse(raw);
    return {
      ecommerceSpent: Number(parsed.ecommerceSpent) || 0,
      touristSpent: Number(parsed.touristSpent) || 0,
    };
  } catch {
    return { ecommerceSpent: 0, touristSpent: 0 };
  }
}

export async function saveDotationSpent(
  state: DotationSpentState
): Promise<void> {
  try {
    await AsyncStorage.setItem(DOTATION_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage error
  }
}
