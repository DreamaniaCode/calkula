import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';

export type UserRole = 'employee' | 'patron' | 'state_employee';

export interface DocumentProfile {
  companyName: string;
  companyIce: string;
  companyRc: string;
  companyCnss: string;
  companyCity: string;
  companyAddress: string;
  employeeName: string;
  employeeCin: string;
  employeeMatricule: string;
  jobTitle: string;
  hireDate: string;
  bankName: string;
  rib: string;
}

export interface LatestPayrollSnapshot {
  role: UserRole;
  monthLabel: string;
  grossMonthly: number;
  baseSalaryMonthly: number;
  seniorityBonusMonthly: number;
  taxableBonusesMonthly: number;
  exemptAllowancesMonthly: number;
  cnssOrCnopsLabel: string;
  cnssOrCnopsAmount: number;
  amoAmount: number;
  retirementLabel: string;
  retirementAmount: number;
  mutuelleAmount: number;
  irNetAmount: number;
  familyAllowancesAmount: number;
  netMonthly: number;
  employerChargesMonthly: number;
  totalEmployerCostMonthly: number;
  isPublicSector: boolean;
}

export const DEFAULT_DOCUMENT_PROFILE: DocumentProfile = {
  companyName: 'Atlas Tech Maroc SARL',
  companyIce: '002489172000045',
  companyRc: '412890',
  companyCnss: '8745120',
  companyCity: 'Casablanca',
  companyAddress: 'Bd Zerktouni, Quartier Gautier, Casablanca',
  employeeName: 'Youssef El Amrani',
  employeeCin: 'BK654321',
  employeeMatricule: 'EMP-2027-042',
  jobTitle: 'Ingénieur Logiciel',
  hireDate: '01/03/2023',
  bankName: 'Attijariwafa Bank',
  rib: '007 780 0012345000301234 89',
};

const DEFAULT_SNAPSHOT: LatestPayrollSnapshot = {
  role: 'employee',
  monthLabel: 'Janvier 2027',
  grossMonthly: 10000,
  baseSalaryMonthly: 10000,
  seniorityBonusMonthly: 0,
  taxableBonusesMonthly: 0,
  exemptAllowancesMonthly: 0,
  cnssOrCnopsLabel: 'CNSS (4,48%)',
  cnssOrCnopsAmount: 268.8,
  amoAmount: 226,
  retirementLabel: 'CIMR (6%)',
  retirementAmount: 600,
  mutuelleAmount: 0,
  irNetAmount: 98.85,
  familyAllowancesAmount: 0,
  netMonthly: 8806.35,
  employerChargesMonthly: 2927.8,
  totalEmployerCostMonthly: 12927.8,
  isPublicSector: false,
};

const ROLE_STORAGE_KEY = 'calkula_user_role_v1';
const PROFILE_STORAGE_KEY = 'calkula_doc_profile_v1';

interface RoleContextValue {
  role: UserRole;
  setRole: (role: UserRole) => void;
  profile: DocumentProfile;
  updateProfile: (next: Partial<DocumentProfile>) => void;
  latestPayroll: LatestPayrollSnapshot;
  setLatestPayroll: (snapshot: LatestPayrollSnapshot) => void;
}

const RoleContext = createContext<RoleContextValue>({
  role: 'employee',
  setRole: () => {},
  profile: DEFAULT_DOCUMENT_PROFILE,
  updateProfile: () => {},
  latestPayroll: DEFAULT_SNAPSHOT,
  setLatestPayroll: () => {},
});

export function RoleProvider({ children }: { children: React.ReactNode }) {
  const [role, setRoleState] = useState<UserRole>('employee');
  const [profile, setProfile] = useState<DocumentProfile>(
    DEFAULT_DOCUMENT_PROFILE
  );
  const [latestPayroll, setLatestPayroll] =
    useState<LatestPayrollSnapshot>(DEFAULT_SNAPSHOT);

  useEffect(() => {
    let mounted = true;
    Promise.all([
      AsyncStorage.getItem(ROLE_STORAGE_KEY),
      AsyncStorage.getItem(PROFILE_STORAGE_KEY),
    ])
      .then(([savedRole, savedProfile]) => {
        if (!mounted) return;
        if (
          savedRole === 'employee' ||
          savedRole === 'patron' ||
          savedRole === 'state_employee'
        ) {
          setRoleState(savedRole);
        }
        if (savedProfile) {
          try {
            const parsed = JSON.parse(savedProfile);
            setProfile((prev) => ({ ...prev, ...parsed }));
          } catch {
            // Keep default profile
          }
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  const setRole = (next: UserRole) => {
    setRoleState(next);
    AsyncStorage.setItem(ROLE_STORAGE_KEY, next).catch(() => {});
  };

  const updateProfile = (partial: Partial<DocumentProfile>) => {
    setProfile((prev) => {
      const next = { ...prev, ...partial };
      AsyncStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(next)).catch(
        () => {}
      );
      return next;
    });
  };

  return (
    <RoleContext.Provider
      value={{
        role,
        setRole,
        profile,
        updateProfile,
        latestPayroll,
        setLatestPayroll,
      }}
    >
      {children}
    </RoleContext.Provider>
  );
}

export function useRole() {
  return useContext(RoleContext);
}
