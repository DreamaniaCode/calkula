import { FiscalYear, computeMoroccanIr } from './moroccanPayroll';

export type PublicInputMode = 'gross' | 'index';
export type ResidenceZone = 'A' | 'B' | 'C';
export type PublicRetirementRegime = 'cmr' | 'rcar';

export interface PublicPayrollInput {
  mode: PublicInputMode;
  grossSalaryMonthly?: number;
  gradeIndex?: number;
  residenceZone?: ResidenceZone;
  statutoryAllowances?: number;
  retirementRegime?: PublicRetirementRegime;
  cnopsEnabled?: boolean;
  mutuelleEnabled?: boolean;
  mutuelleRate?: number; // default 0.015
  mutuelleCapped?: boolean; // default true (20..80 MAD)
  spouseDependent?: boolean;
  childrenCount?: number; // 0..6
  fiscalYear?: FiscalYear;
}

export interface PublicPayrollBreakdown {
  fiscalYear: FiscalYear;
  mode: PublicInputMode;
  gradeIndex: number;
  residenceZone: ResidenceZone;
  residenceRate: number;
  traitementBaseMonthly: number;
  residenceAllowanceMonthly: number;
  statutoryAllowancesMonthly: number;
  sbiMonthly: number;

  // Retirement (CMR 14% / RCAR 6%)
  retirementRegime: PublicRetirementRegime;
  retirementBaseMonthly: number;
  retirementRateEmployee: number;
  retirementRateEmployer: number;
  retirementEmployeeMonthly: number;
  retirementEmployerMonthly: number;

  // CNOPS (AMO Public 2.5%, min 70 / max 400 MAD)
  cnopsEnabled: boolean;
  cnopsEmployeeMonthly: number;
  cnopsEmployerMonthly: number;
  cnopsCapped: boolean;

  // Mutuelle (MGPAP / MGEN / OMFAM)
  mutuelleEnabled: boolean;
  mutuelleEmployeeMonthly: number;

  // Tax (IR)
  fraisProRate: number;
  fraisProMonthly: number;
  rniMonthly: number;
  rniAnnual: number;
  marginalIrRate: number;
  dependents: number;
  familyDeductionMonthly: number;
  irNetMonthly: number;
  irNetAnnual: number;

  // Allocations familiales (net, tax-free)
  childrenCount: number;
  familyAllowancesMonthly: number;

  // Totals
  totalDeductionsMonthly: number;
  netMonthly: number;
  netAnnual: number;
  lf2027MonthlyGain: number;
}

export const PUBLIC_SECTOR_CONSTANTS = {
  CMR_EMPLOYEE_RATE: 0.14,
  CMR_EMPLOYER_RATE: 0.14,
  RCAR_EMPLOYEE_RATE: 0.06,
  RCAR_EMPLOYER_RATE: 0.12,
  CNOPS_EMPLOYEE_RATE: 0.025,
  CNOPS_EMPLOYER_RATE: 0.025,
  CNOPS_MIN_MONTHLY: 70,
  CNOPS_CAP_MONTHLY: 400,
  MUTUELLE_DEFAULT_RATE: 0.015,
  MUTUELLE_MIN_MONTHLY: 20,
  MUTUELLE_CAP_MONTHLY: 80,
  RESIDENCE_ZONE_RATES: {
    A: 0.25,
    B: 0.15,
    C: 0.1,
  } as const,
} as const;

export const MOROCCO_GRADE_INDEX_PRESETS = [
  { labelFr: 'Échelle 6 (Ind. 153)', labelAr: 'السلم 6 (153)', index: 153 },
  { labelFr: 'Échelle 9 (Ind. 253)', labelAr: 'السلم 9 (253)', index: 253 },
  { labelFr: 'Échelle 10 (Ind. 336)', labelAr: 'السلم 10 (336)', index: 336 },
  { labelFr: 'Échelle 11 (Ind. 509)', labelAr: 'السلم 11 (509)', index: 509 },
  { labelFr: 'Hors Échelle (Ind. 704)', labelAr: 'خارج السلم (704)', index: 704 },
] as const;

/**
 * Official Moroccan public sector indiciaire monthly base salary formula.
 */
export function calculateBaseSalaryFromIndex(index: number): number {
  const safeIndex = Number.isFinite(index) ? Math.max(0, index) : 0;
  if (safeIndex <= 150) {
    return (safeIndex / 150) * (13866 / 12);
  }
  return ((safeIndex - 150) * 50.92 + 13866) / 12;
}

export function getResidenceZoneRate(zone: ResidenceZone): number {
  return PUBLIC_SECTOR_CONSTANTS.RESIDENCE_ZONE_RATES[zone];
}

/**
 * Calculates statutory tax-free public sector family allowances:
 * 300 MAD/month for each of the first 3 children, 100 MAD/month for children 4..6.
 */
export function calculatePublicFamilyAllowances(childrenCount: number): number {
  const count = Math.min(
    6,
    Math.max(0, Math.floor(Number.isFinite(childrenCount) ? childrenCount : 0))
  );
  const firstThree = Math.min(3, count) * 300;
  const remaining = Math.max(0, count - 3) * 100;
  return firstThree + remaining;
}

function clampNonNeg(val: number | undefined): number {
  if (val === undefined || !Number.isFinite(val)) return 0;
  return Math.max(0, val);
}

function computePublicCore(
  input: PublicPayrollInput,
  fiscalYear: FiscalYear
): Omit<PublicPayrollBreakdown, 'lf2027MonthlyGain'> {
  const C = PUBLIC_SECTOR_CONSTANTS;
  const mode: PublicInputMode = input.mode;
  const residenceZone: ResidenceZone = input.residenceZone ?? 'C';
  const residenceRate = getResidenceZoneRate(residenceZone);
  const gradeIndex = clampNonNeg(input.gradeIndex ?? 336);
  const statutoryAllowancesMonthly = clampNonNeg(input.statutoryAllowances);

  let traitementBaseMonthly = 0;
  let residenceAllowanceMonthly = 0;

  if (mode === 'index') {
    traitementBaseMonthly = calculateBaseSalaryFromIndex(gradeIndex);
    residenceAllowanceMonthly = traitementBaseMonthly * residenceRate;
  } else {
    traitementBaseMonthly = clampNonNeg(input.grossSalaryMonthly);
    residenceAllowanceMonthly = 0;
  }

  const sbiMonthly = Math.max(
    0,
    traitementBaseMonthly +
      residenceAllowanceMonthly +
      statutoryAllowancesMonthly
  );

  // Retirement (CMR 14% or RCAR 6%)
  const retirementRegime: PublicRetirementRegime =
    input.retirementRegime ?? 'cmr';
  const retirementRateEmployee =
    retirementRegime === 'cmr' ? C.CMR_EMPLOYEE_RATE : C.RCAR_EMPLOYEE_RATE;
  const retirementRateEmployer =
    retirementRegime === 'cmr' ? C.CMR_EMPLOYER_RATE : C.RCAR_EMPLOYER_RATE;

  const retirementBaseMonthly =
    retirementRegime === 'cmr' && mode === 'index'
      ? traitementBaseMonthly * 1.1 + statutoryAllowancesMonthly
      : sbiMonthly;

  const retirementEmployeeMonthly =
    retirementBaseMonthly * retirementRateEmployee;
  const retirementEmployerMonthly =
    retirementBaseMonthly * retirementRateEmployer;

  // CNOPS (AMO Public 2.5%, min 70 / max 400 MAD)
  const cnopsEnabled = input.cnopsEnabled ?? true;
  let cnopsEmployeeMonthly = 0;
  let cnopsEmployerMonthly = 0;
  let cnopsCapped = false;

  if (cnopsEnabled && sbiMonthly > 0) {
    const rawEmp = sbiMonthly * C.CNOPS_EMPLOYEE_RATE;
    cnopsCapped = rawEmp > C.CNOPS_CAP_MONTHLY;
    cnopsEmployeeMonthly = Math.min(
      C.CNOPS_CAP_MONTHLY,
      Math.max(C.CNOPS_MIN_MONTHLY, rawEmp)
    );
    const rawEr = sbiMonthly * C.CNOPS_EMPLOYER_RATE;
    cnopsEmployerMonthly = Math.min(
      C.CNOPS_CAP_MONTHLY,
      Math.max(C.CNOPS_MIN_MONTHLY, rawEr)
    );
  }

  // Mutuelle
  const mutuelleEnabled = input.mutuelleEnabled ?? true;
  const mutuelleRate = clampNonNeg(
    input.mutuelleRate ?? C.MUTUELLE_DEFAULT_RATE
  );
  const mutuelleCapped = input.mutuelleCapped ?? true;
  let mutuelleEmployeeMonthly = 0;
  if (mutuelleEnabled && sbiMonthly > 0 && mutuelleRate > 0) {
    const rawMut = sbiMonthly * mutuelleRate;
    mutuelleEmployeeMonthly = mutuelleCapped
      ? Math.min(C.MUTUELLE_CAP_MONTHLY, Math.max(C.MUTUELLE_MIN_MONTHLY, rawMut))
      : rawMut;
  }

  // Dependents & IR
  const childrenCount = Math.min(
    6,
    Math.max(0, Math.floor(clampNonNeg(input.childrenCount)))
  );
  const spouseDependent = input.spouseDependent ?? false;
  const dependentsCount = Math.min(6, childrenCount + (spouseDependent ? 1 : 0));

  const tax = computeMoroccanIr({
    sbiMonthly,
    deductibleSocialMonthly:
      retirementEmployeeMonthly + cnopsEmployeeMonthly + mutuelleEmployeeMonthly,
    dependentsCount,
    fiscalYear,
  });

  const familyAllowancesMonthly = calculatePublicFamilyAllowances(childrenCount);

  const totalDeductionsMonthly =
    retirementEmployeeMonthly +
    cnopsEmployeeMonthly +
    mutuelleEmployeeMonthly +
    tax.irNetMonthly;

  const netMonthly = Math.max(
    0,
    sbiMonthly - totalDeductionsMonthly + familyAllowancesMonthly
  );

  return {
    fiscalYear,
    mode,
    gradeIndex,
    residenceZone,
    residenceRate,
    traitementBaseMonthly,
    residenceAllowanceMonthly,
    statutoryAllowancesMonthly,
    sbiMonthly,

    retirementRegime,
    retirementBaseMonthly,
    retirementRateEmployee,
    retirementRateEmployer,
    retirementEmployeeMonthly,
    retirementEmployerMonthly,

    cnopsEnabled,
    cnopsEmployeeMonthly,
    cnopsEmployerMonthly,
    cnopsCapped,

    mutuelleEnabled,
    mutuelleEmployeeMonthly,

    fraisProRate: tax.fraisProRate,
    fraisProMonthly: tax.fraisProMonthly,
    rniMonthly: tax.rniMonthly,
    rniAnnual: tax.rniAnnual,
    marginalIrRate: tax.marginalIrRate,
    dependents: tax.dependents,
    familyDeductionMonthly: tax.familyDeductionMonthly,
    irNetMonthly: tax.irNetMonthly,
    irNetAnnual: tax.irNetAnnual,

    childrenCount,
    familyAllowancesMonthly,

    totalDeductionsMonthly,
    netMonthly,
    netAnnual: netMonthly * 12,
  };
}

/**
 * Calculates Moroccan public sector (Fonctionnaire / Employé d'État) net salary
 * under LF 2027 (default) or LF 2026, including LF 2027 monthly gain vs 2026.
 */
export function calculatePublicPayroll(
  input: PublicPayrollInput
): PublicPayrollBreakdown {
  const fiscalYear: FiscalYear = input.fiscalYear ?? '2027';
  const current = computePublicCore(input, fiscalYear);
  const ref2026 =
    fiscalYear === '2026' ? current : computePublicCore(input, '2026');
  const lf2027MonthlyGain =
    fiscalYear === '2027' ? current.netMonthly - ref2026.netMonthly : 0;

  return {
    ...current,
    lf2027MonthlyGain,
  };
}
