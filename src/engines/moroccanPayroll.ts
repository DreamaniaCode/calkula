export type CimrRegime = 'al_kamil' | 'al_mounassib';
export type FiscalYear = '2027' | '2026';

export interface PayrollInput {
  baseSalary: number;
  seniorityYears?: number;
  includeSeniorityInBase?: boolean;
  taxableBonuses?: number;
  exemptAllowances?: number;
  cimrEnabled?: boolean;
  cimrRate?: number; // decimal e.g. 0.06 for 6%
  cimrRegime?: CimrRegime;
  mutuelleEmployee?: number;
  dependents?: number; // 0..6
  fiscalYear?: FiscalYear;
}

export interface IrBracket {
  maxAnnual: number;
  rate: number;
  deductionAnnual: number;
}

export interface PayrollBreakdown {
  fiscalYear: FiscalYear;

  // Inputs normalized
  baseSalaryMonthly: number;
  seniorityRate: number;
  primeAncienneteMonthly: number;
  taxableBonusesMonthly: number;
  exemptAllowancesMonthly: number;
  sbiMonthly: number;
  sbgMonthly: number;

  // CNSS
  cnssBaseMonthly: number;
  cnssCapped: boolean;
  cnssEmployeeMonthly: number;
  cnssEmployeeLongTermMonthly: number;
  cnssEmployeeShortTermMonthly: number;
  cnssEmployeeIpeMonthly: number;
  cnssEmployerSocialMonthly: number;
  cnssEmployerAllocFamMonthly: number;
  tfpEmployerMonthly: number;

  // AMO
  amoEmployeeMonthly: number;
  amoEmployerMonthly: number;

  // CIMR
  cimrEnabled: boolean;
  cimrRegime: CimrRegime;
  cimrRate: number;
  cimrBaseMonthly: number;
  cimrEmployeeMonthly: number;
  cimrEmployerMonthly: number;
  cimrDeductibleMonthly: number;

  // Mutuelle
  mutuelleEmployeeMonthly: number;

  // Tax (IR)
  fraisProRate: number;
  fraisProMonthly: number;
  rniMonthly: number;
  rniAnnual: number;
  marginalIrRate: number;
  irBrutMonthly: number;
  irBrutAnnual: number;
  dependents: number;
  familyDeductionMonthly: number;
  familyDeductionAnnual: number;
  irNetMonthly: number;
  irNetAnnual: number;

  // Totals
  totalEmployeeDeductionsMonthly: number;
  netMonthly: number;
  totalEmployerChargesMonthly: number;
  totalEmployerCostMonthly: number;
  effectiveDeductionRate: number;

  // Annual summary
  sbiAnnual: number;
  sbgAnnual: number;
  cnssEmployeeAnnual: number;
  amoEmployeeAnnual: number;
  cimrEmployeeAnnual: number;
  mutuelleEmployeeAnnual: number;
  fraisProAnnual: number;
  totalEmployeeDeductionsAnnual: number;
  netAnnual: number;
  totalEmployerChargesAnnual: number;
  totalEmployerCostAnnual: number;
}

export const MOROCCO_PAYROLL_CONSTANTS = {
  CNSS_CEILING_MONTHLY: 6000,
  CNSS_EMPLOYEE_RATE: 0.0448,
  CNSS_EMPLOYEE_LONG_TERM_RATE: 0.0396,
  CNSS_EMPLOYEE_SHORT_TERM_RATE: 0.0033,
  CNSS_EMPLOYEE_IPE_RATE: 0.0019,
  CNSS_EMPLOYER_SOCIAL_RATE: 0.0898,
  CNSS_EMPLOYER_ALLOC_FAM_RATE: 0.064,
  TFP_EMPLOYER_RATE: 0.016,
  AMO_EMPLOYEE_RATE: 0.0226,
  AMO_EMPLOYER_RATE: 0.0411,
  CIMR_EMPLOYER_RATIO: 1.3,
  CIMR_FISCAL_DEDUCTIBLE_CAP_RATE: 0.06,
  FRAIS_PRO_THRESHOLD_ANNUAL: 78000,
  FRAIS_PRO_RATE_LOW: 0.35,
  FRAIS_PRO_RATE_HIGH: 0.25,
  FRAIS_PRO_CAP_ANNUAL: 35000,
  FAMILY_DEDUCTION_PER_DEPENDENT_ANNUAL: 600,
  MAX_DEPENDENTS: 6,
  IR_BRACKETS_ANNUAL: [
    { maxAnnual: 40000, rate: 0, deductionAnnual: 0 },
    { maxAnnual: 60000, rate: 0.1, deductionAnnual: 4000 },
    { maxAnnual: 80000, rate: 0.2, deductionAnnual: 10000 },
    { maxAnnual: 100000, rate: 0.3, deductionAnnual: 18000 },
    { maxAnnual: 180000, rate: 0.34, deductionAnnual: 22000 },
    { maxAnnual: Infinity, rate: 0.37, deductionAnnual: 27400 },
  ] as readonly IrBracket[],
} as const;

export const MOROCCO_LF_2027_CONSTANTS = {
  FRAIS_PRO_RATE: 0.45,
  FRAIS_PRO_CAP_ANNUAL: 35000,
  FAMILY_DEDUCTION_PER_DEPENDENT_ANNUAL: 700,
  MAX_DEPENDENTS: 6,
  IR_BRACKETS_ANNUAL: [
    { maxAnnual: 60000, rate: 0, deductionAnnual: 0 },
    { maxAnnual: 80000, rate: 0.1, deductionAnnual: 6000 },
    { maxAnnual: 100000, rate: 0.2, deductionAnnual: 14000 },
    { maxAnnual: 180000, rate: 0.34, deductionAnnual: 28000 },
    { maxAnnual: Infinity, rate: 0.37, deductionAnnual: 33400 },
  ] as readonly IrBracket[],
} as const;

export interface FiscalTaxResult {
  fraisProRate: number;
  fraisProMonthly: number;
  rniMonthly: number;
  rniAnnual: number;
  marginalIrRate: number;
  irBrutAnnual: number;
  irBrutMonthly: number;
  dependents: number;
  familyDeductionAnnual: number;
  familyDeductionMonthly: number;
  irNetAnnual: number;
  irNetMonthly: number;
}

/**
 * Shared Moroccan IR & Frais Professionnels computation for LF 2027 and LF 2026
 * (reused across private and public sector payroll engines).
 */
export function computeMoroccanIr(params: {
  sbiMonthly: number;
  deductibleSocialMonthly: number;
  dependentsCount: number;
  fiscalYear: FiscalYear;
}): FiscalTaxResult {
  const sbiMonthly = Math.max(0, params.sbiMonthly);
  const sbiAnnual = sbiMonthly * 12;
  const fiscalYear = params.fiscalYear;

  let fraisProRate: number;
  let fraisProCapAnnual: number;
  let brackets: readonly IrBracket[];
  let familyDeductionPerDepAnnual: number;
  let maxDependents: number;

  if (fiscalYear === '2027') {
    const C27 = MOROCCO_LF_2027_CONSTANTS;
    fraisProRate = C27.FRAIS_PRO_RATE;
    fraisProCapAnnual = C27.FRAIS_PRO_CAP_ANNUAL;
    brackets = C27.IR_BRACKETS_ANNUAL;
    familyDeductionPerDepAnnual = C27.FAMILY_DEDUCTION_PER_DEPENDENT_ANNUAL;
    maxDependents = C27.MAX_DEPENDENTS;
  } else {
    const C26 = MOROCCO_PAYROLL_CONSTANTS;
    fraisProRate =
      sbiAnnual <= C26.FRAIS_PRO_THRESHOLD_ANNUAL
        ? C26.FRAIS_PRO_RATE_LOW
        : C26.FRAIS_PRO_RATE_HIGH;
    fraisProCapAnnual = C26.FRAIS_PRO_CAP_ANNUAL;
    brackets = C26.IR_BRACKETS_ANNUAL;
    familyDeductionPerDepAnnual = C26.FAMILY_DEDUCTION_PER_DEPENDENT_ANNUAL;
    maxDependents = C26.MAX_DEPENDENTS;
  }

  const fraisProMonthly = Math.min(
    sbiMonthly * fraisProRate,
    fraisProCapAnnual / 12
  );

  const rniMonthly = Math.max(
    0,
    sbiMonthly - Math.max(0, params.deductibleSocialMonthly) - fraisProMonthly
  );
  const rniAnnual = rniMonthly * 12;

  let bracket = brackets[brackets.length - 1];
  for (const b of brackets) {
    if (rniAnnual <= b.maxAnnual) {
      bracket = b;
      break;
    }
  }

  const marginalIrRate = bracket.rate;
  const irBrutAnnual = Math.max(
    0,
    rniAnnual * bracket.rate - bracket.deductionAnnual
  );
  const irBrutMonthly = irBrutAnnual / 12;

  const dependents = Math.min(
    maxDependents,
    Math.max(0, Math.floor(params.dependentsCount))
  );
  const familyDeductionAnnual = dependents * familyDeductionPerDepAnnual;
  const familyDeductionMonthly = familyDeductionAnnual / 12;

  const irNetAnnual = Math.max(0, irBrutAnnual - familyDeductionAnnual);
  const irNetMonthly = irNetAnnual / 12;

  return {
    fraisProRate,
    fraisProMonthly,
    rniMonthly,
    rniAnnual,
    marginalIrRate,
    irBrutAnnual,
    irBrutMonthly,
    dependents,
    familyDeductionAnnual,
    familyDeductionMonthly,
    irNetAnnual,
    irNetMonthly,
  };
}

/**
 * Returns the Moroccan Code du Travail seniority bonus rate for a given number of years.
 */
export function getSeniorityRate(years: number): number {
  const safeYears = Number.isFinite(years) ? Math.max(0, years) : 0;
  if (safeYears < 2) return 0;
  if (safeYears < 5) return 0.05;
  if (safeYears < 12) return 0.1;
  if (safeYears < 20) return 0.15;
  if (safeYears < 25) return 0.2;
  return 0.25;
}

function clampNonNegative(value: number | undefined): number {
  if (value === undefined || !Number.isFinite(value)) return 0;
  return Math.max(0, value);
}

/**
 * Calculates the complete Moroccan monthly & annual payroll breakdown
 * (LF 2027 default, with optional LF 2026 comparison) from gross salary.
 */
export function calculateBrutToNet(input: PayrollInput): PayrollBreakdown {
  const C = MOROCCO_PAYROLL_CONSTANTS;
  const fiscalYear: FiscalYear = input.fiscalYear ?? '2027';

  const baseSalaryMonthly = clampNonNegative(input.baseSalary);
  const seniorityYears = clampNonNegative(input.seniorityYears);
  const includeSeniorityInBase = input.includeSeniorityInBase ?? true;
  const taxableBonusesMonthly = clampNonNegative(input.taxableBonuses);
  const exemptAllowancesMonthly = clampNonNegative(input.exemptAllowances);

  const seniorityRate = getSeniorityRate(seniorityYears);
  const primeAncienneteMonthly = includeSeniorityInBase
    ? 0
    : baseSalaryMonthly * seniorityRate;

  const sbiMonthly = Math.max(
    0,
    baseSalaryMonthly + primeAncienneteMonthly + taxableBonusesMonthly
  );
  const sbgMonthly = sbiMonthly + exemptAllowancesMonthly;

  // CNSS (capped at 6,000 MAD/month for social prestaciones)
  const cnssBaseMonthly = Math.min(sbiMonthly, C.CNSS_CEILING_MONTHLY);
  const cnssCapped = sbiMonthly > C.CNSS_CEILING_MONTHLY;
  const cnssEmployeeMonthly = cnssBaseMonthly * C.CNSS_EMPLOYEE_RATE;
  const cnssEmployeeLongTermMonthly =
    cnssBaseMonthly * C.CNSS_EMPLOYEE_LONG_TERM_RATE;
  const cnssEmployeeShortTermMonthly =
    cnssBaseMonthly * C.CNSS_EMPLOYEE_SHORT_TERM_RATE;
  const cnssEmployeeIpeMonthly = cnssBaseMonthly * C.CNSS_EMPLOYEE_IPE_RATE;

  const cnssEmployerSocialMonthly =
    cnssBaseMonthly * C.CNSS_EMPLOYER_SOCIAL_RATE;
  const cnssEmployerAllocFamMonthly =
    sbiMonthly * C.CNSS_EMPLOYER_ALLOC_FAM_RATE;
  const tfpEmployerMonthly = sbiMonthly * C.TFP_EMPLOYER_RATE;

  // AMO (uncapped)
  const amoEmployeeMonthly = sbiMonthly * C.AMO_EMPLOYEE_RATE;
  const amoEmployerMonthly = sbiMonthly * C.AMO_EMPLOYER_RATE;

  // CIMR
  const cimrEnabled = input.cimrEnabled ?? true;
  const cimrRegime: CimrRegime = input.cimrRegime ?? 'al_kamil';
  const rawCimrRate = clampNonNegative(input.cimrRate ?? 0.06);
  const cimrRate = cimrEnabled ? Math.min(0.12, rawCimrRate) : 0;

  let cimrBaseMonthly = 0;
  let cimrEmployeeMonthly = 0;
  let cimrEmployerMonthly = 0;
  let cimrDeductibleMonthly = 0;

  if (cimrEnabled && cimrRate > 0) {
    cimrBaseMonthly =
      cimrRegime === 'al_mounassib'
        ? Math.max(0, sbiMonthly - C.CNSS_CEILING_MONTHLY)
        : sbiMonthly;
    cimrEmployeeMonthly = cimrBaseMonthly * cimrRate;
    cimrEmployerMonthly = cimrBaseMonthly * (cimrRate * C.CIMR_EMPLOYER_RATIO);
    cimrDeductibleMonthly = Math.min(
      cimrEmployeeMonthly,
      sbiMonthly * C.CIMR_FISCAL_DEDUCTIBLE_CAP_RATE
    );
  }

  const mutuelleEmployeeMonthly = clampNonNegative(input.mutuelleEmployee);

  // Tax (Frais Pro + IR)
  const tax = computeMoroccanIr({
    sbiMonthly,
    deductibleSocialMonthly:
      cnssEmployeeMonthly +
      amoEmployeeMonthly +
      cimrDeductibleMonthly +
      mutuelleEmployeeMonthly,
    dependentsCount: clampNonNegative(input.dependents),
    fiscalYear,
  });

  // Totals
  const totalEmployeeDeductionsMonthly =
    cnssEmployeeMonthly +
    amoEmployeeMonthly +
    cimrEmployeeMonthly +
    mutuelleEmployeeMonthly +
    tax.irNetMonthly;

  const netMonthly = Math.max(
    0,
    sbiMonthly - totalEmployeeDeductionsMonthly + exemptAllowancesMonthly
  );

  const totalEmployerChargesMonthly =
    cnssEmployerSocialMonthly +
    cnssEmployerAllocFamMonthly +
    tfpEmployerMonthly +
    amoEmployerMonthly +
    cimrEmployerMonthly;

  const totalEmployerCostMonthly = sbgMonthly + totalEmployerChargesMonthly;
  const effectiveDeductionRate =
    sbgMonthly > 0 ? totalEmployeeDeductionsMonthly / sbgMonthly : 0;

  const sbiAnnual = sbiMonthly * 12;

  return {
    fiscalYear,
    baseSalaryMonthly,
    seniorityRate,
    primeAncienneteMonthly,
    taxableBonusesMonthly,
    exemptAllowancesMonthly,
    sbiMonthly,
    sbgMonthly,

    cnssBaseMonthly,
    cnssCapped,
    cnssEmployeeMonthly,
    cnssEmployeeLongTermMonthly,
    cnssEmployeeShortTermMonthly,
    cnssEmployeeIpeMonthly,
    cnssEmployerSocialMonthly,
    cnssEmployerAllocFamMonthly,
    tfpEmployerMonthly,

    amoEmployeeMonthly,
    amoEmployerMonthly,

    cimrEnabled,
    cimrRegime,
    cimrRate,
    cimrBaseMonthly,
    cimrEmployeeMonthly,
    cimrEmployerMonthly,
    cimrDeductibleMonthly,

    mutuelleEmployeeMonthly,

    fraisProRate: tax.fraisProRate,
    fraisProMonthly: tax.fraisProMonthly,
    rniMonthly: tax.rniMonthly,
    rniAnnual: tax.rniAnnual,
    marginalIrRate: tax.marginalIrRate,
    irBrutMonthly: tax.irBrutMonthly,
    irBrutAnnual: tax.irBrutAnnual,
    dependents: tax.dependents,
    familyDeductionMonthly: tax.familyDeductionMonthly,
    familyDeductionAnnual: tax.familyDeductionAnnual,
    irNetMonthly: tax.irNetMonthly,
    irNetAnnual: tax.irNetAnnual,

    totalEmployeeDeductionsMonthly,
    netMonthly,
    totalEmployerChargesMonthly,
    totalEmployerCostMonthly,
    effectiveDeductionRate,

    sbiAnnual,
    sbgAnnual: sbgMonthly * 12,
    cnssEmployeeAnnual: cnssEmployeeMonthly * 12,
    amoEmployeeAnnual: amoEmployeeMonthly * 12,
    cimrEmployeeAnnual: cimrEmployeeMonthly * 12,
    mutuelleEmployeeAnnual: mutuelleEmployeeMonthly * 12,
    fraisProAnnual: tax.fraisProMonthly * 12,
    totalEmployeeDeductionsAnnual: totalEmployeeDeductionsMonthly * 12,
    netAnnual: netMonthly * 12,
    totalEmployerChargesAnnual: totalEmployerChargesMonthly * 12,
    totalEmployerCostAnnual: totalEmployerCostMonthly * 12,
  };
}

function binarySearchBrut(
  lowStart: number,
  highStart: number,
  targetNetMonthly: number,
  baseInput: Omit<PayrollInput, 'baseSalary'>
): PayrollBreakdown {
  let low = lowStart;
  let high = highStart;
  let best = calculateBrutToNet({ ...baseInput, baseSalary: high });

  for (let i = 0; i < 65; i++) {
    const mid = (low + high) / 2;
    const res = calculateBrutToNet({ ...baseInput, baseSalary: mid });
    best = res;
    if (Math.abs(res.netMonthly - targetNetMonthly) <= 0.005) {
      return res;
    }
    if (res.netMonthly < targetNetMonthly) {
      low = mid;
    } else {
      high = mid;
    }
  }
  return best;
}

/**
 * Solves for the required gross base salary to reach a target monthly net salary.
 * LF 2027 uses a uniform 45% frais pro rate; LF 2026 uses piecewise search around 6,500 MAD/mo.
 */
export function calculateNetToBrut(
  targetNetMonthly: number,
  baseInput: Omit<PayrollInput, 'baseSalary'>
): PayrollBreakdown {
  const safeTarget = clampNonNegative(targetNetMonthly);
  const fiscalYear: FiscalYear = baseInput.fiscalYear ?? '2027';
  const zeroBreakdown = calculateBrutToNet({ ...baseInput, baseSalary: 0 });
  if (safeTarget <= 0 || safeTarget <= zeroBreakdown.netMonthly) {
    return zeroBreakdown;
  }

  if (fiscalYear === '2027') {
    let high = Math.max(1000, safeTarget * 2);
    let guard = 0;
    while (
      calculateBrutToNet({ ...baseInput, baseSalary: high }).netMonthly <
        safeTarget &&
      guard < 30
    ) {
      high *= 2;
      guard++;
    }
    return binarySearchBrut(0, high, safeTarget, baseInput);
  }

  const includeSeniority = baseInput.includeSeniorityInBase ?? true;
  const seniorityMultiplier = includeSeniority
    ? 1
    : 1 + getSeniorityRate(clampNonNegative(baseInput.seniorityYears));
  const taxableBonuses = clampNonNegative(baseInput.taxableBonuses);

  // LF 2026 cliff where SBI crosses 6,500 MAD/month (78,000 MAD/year)
  const cliffBase = Math.max(
    0,
    (6500 - taxableBonuses) / seniorityMultiplier
  );

  if (cliffBase > 0) {
    const atCliff = calculateBrutToNet({
      ...baseInput,
      baseSalary: cliffBase,
    });
    if (atCliff.netMonthly >= safeTarget) {
      return binarySearchBrut(0, cliffBase, safeTarget, baseInput);
    }
  }

  const lowAboveCliff = cliffBase > 0 ? cliffBase + 0.001 : 0;
  let high = Math.max(lowAboveCliff + 1000, safeTarget * 2);
  let guard = 0;
  while (
    calculateBrutToNet({ ...baseInput, baseSalary: high }).netMonthly <
      safeTarget &&
    guard < 30
  ) {
    high *= 2;
    guard++;
  }

  return binarySearchBrut(lowAboveCliff, high, safeTarget, baseInput);
}

/**
 * Compares LF 2027 vs LF 2026 net salary for a given payroll configuration.
 */
export function compareFiscalYears(
  input: Omit<PayrollInput, 'fiscalYear'>
): {
  lf2027: PayrollBreakdown;
  lf2026: PayrollBreakdown;
  monthlyGain: number;
  annualGain: number;
} {
  const lf2027 = calculateBrutToNet({ ...input, fiscalYear: '2027' });
  const lf2026 = calculateBrutToNet({ ...input, fiscalYear: '2026' });
  const monthlyGain = lf2027.netMonthly - lf2026.netMonthly;
  return {
    lf2027,
    lf2026,
    monthlyGain,
    annualGain: monthlyGain * 12,
  };
}

export interface TeamPayrollEntry {
  id: string;
  label: string;
  count: number;
  input: PayrollInput;
}

export interface TeamPayrollRow {
  id: string;
  label: string;
  count: number;
  perEmployee: PayrollBreakdown;
  totalMonthlyCost: number;
  totalMonthlyNet: number;
}

export interface TeamPayrollSummary {
  rows: TeamPayrollRow[];
  totalHeadcount: number;
  totalGrossMonthly: number;
  totalNetMonthly: number;
  totalCnssEmployeeMonthly: number;
  totalCnssEmployerMonthly: number;
  totalTfpEmployerMonthly: number;
  totalAmoEmployeeMonthly: number;
  totalAmoEmployerMonthly: number;
  totalCimrEmployeeMonthly: number;
  totalCimrEmployerMonthly: number;
  totalIrMonthly: number;
  totalEmployerChargesMonthly: number;
  totalCompanyBudgetMonthly: number;
  totalCompanyBudgetAnnual: number;
}

/**
 * Aggregates company-wide monthly & annual payroll obligations for Version Patron.
 */
export function calculateTeamPayroll(
  entries: TeamPayrollEntry[]
): TeamPayrollSummary {
  const rows: TeamPayrollRow[] = [];
  let totalHeadcount = 0;
  let totalGrossMonthly = 0;
  let totalNetMonthly = 0;
  let totalCnssEmployeeMonthly = 0;
  let totalCnssEmployerMonthly = 0;
  let totalTfpEmployerMonthly = 0;
  let totalAmoEmployeeMonthly = 0;
  let totalAmoEmployerMonthly = 0;
  let totalCimrEmployeeMonthly = 0;
  let totalCimrEmployerMonthly = 0;
  let totalIrMonthly = 0;
  let totalEmployerChargesMonthly = 0;
  let totalCompanyBudgetMonthly = 0;

  for (const entry of entries) {
    const count = Math.max(0, Math.floor(entry.count));
    const perEmployee = calculateBrutToNet(entry.input);
    const totalMonthlyCost = perEmployee.totalEmployerCostMonthly * count;
    const totalMonthlyNet = perEmployee.netMonthly * count;

    rows.push({
      id: entry.id,
      label: entry.label,
      count,
      perEmployee,
      totalMonthlyCost,
      totalMonthlyNet,
    });

    totalHeadcount += count;
    totalGrossMonthly += perEmployee.sbgMonthly * count;
    totalNetMonthly += totalMonthlyNet;
    totalCnssEmployeeMonthly += perEmployee.cnssEmployeeMonthly * count;
    totalCnssEmployerMonthly +=
      (perEmployee.cnssEmployerSocialMonthly +
        perEmployee.cnssEmployerAllocFamMonthly) *
      count;
    totalTfpEmployerMonthly += perEmployee.tfpEmployerMonthly * count;
    totalAmoEmployeeMonthly += perEmployee.amoEmployeeMonthly * count;
    totalAmoEmployerMonthly += perEmployee.amoEmployerMonthly * count;
    totalCimrEmployeeMonthly += perEmployee.cimrEmployeeMonthly * count;
    totalCimrEmployerMonthly += perEmployee.cimrEmployerMonthly * count;
    totalIrMonthly += perEmployee.irNetMonthly * count;
    totalEmployerChargesMonthly += perEmployee.totalEmployerChargesMonthly * count;
    totalCompanyBudgetMonthly += totalMonthlyCost;
  }

  return {
    rows,
    totalHeadcount,
    totalGrossMonthly,
    totalNetMonthly,
    totalCnssEmployeeMonthly,
    totalCnssEmployerMonthly,
    totalTfpEmployerMonthly,
    totalAmoEmployeeMonthly,
    totalAmoEmployerMonthly,
    totalCimrEmployeeMonthly,
    totalCimrEmployerMonthly,
    totalIrMonthly,
    totalEmployerChargesMonthly,
    totalCompanyBudgetMonthly,
    totalCompanyBudgetAnnual: totalCompanyBudgetMonthly * 12,
  };
}
