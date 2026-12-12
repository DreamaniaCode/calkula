import AsyncStorage from '@react-native-async-storage/async-storage';
import { CimrRegime } from '../engines/moroccanPayroll';

export interface DefaultPayrollSettings {
  cimrEnabled: boolean;
  cimrRate: number;
  cimrRegime: CimrRegime;
  dependents: number;
}

export const DEFAULT_PAYROLL_SETTINGS: DefaultPayrollSettings = {
  cimrEnabled: true,
  cimrRate: 0.06,
  cimrRegime: 'al_kamil',
  dependents: 0,
};

const SETTINGS_STORAGE_KEY = 'calkula_payroll_defaults_v1';

export async function loadPayrollDefaults(): Promise<DefaultPayrollSettings> {
  try {
    const raw = await AsyncStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_PAYROLL_SETTINGS;
    const parsed = JSON.parse(raw);
    return {
      cimrEnabled:
        typeof parsed.cimrEnabled === 'boolean'
          ? parsed.cimrEnabled
          : DEFAULT_PAYROLL_SETTINGS.cimrEnabled,
      cimrRate:
        typeof parsed.cimrRate === 'number' && Number.isFinite(parsed.cimrRate)
          ? parsed.cimrRate
          : DEFAULT_PAYROLL_SETTINGS.cimrRate,
      cimrRegime:
        parsed.cimrRegime === 'al_mounassib' ? 'al_mounassib' : 'al_kamil',
      dependents:
        typeof parsed.dependents === 'number'
          ? Math.min(6, Math.max(0, Math.floor(parsed.dependents)))
          : 0,
    };
  } catch {
    return DEFAULT_PAYROLL_SETTINGS;
  }
}

export async function savePayrollDefaults(
  settings: DefaultPayrollSettings
): Promise<void> {
  try {
    await AsyncStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage errors cleanly
  }
}
