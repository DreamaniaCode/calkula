import { describe, expect, it } from 'vitest';
import {
  calculateBaseSalaryFromIndex,
  calculatePublicFamilyAllowances,
  calculatePublicPayroll,
  getResidenceZoneRate,
} from '../publicSectorPayroll';

describe('Public Sector Payroll Engine (Fonctionnaire Maroc LF 2027)', () => {
  it('computes base salary from Moroccan indiciaire formula', () => {
    // Index 336 -> ((336 - 150) * 50.92 + 13866) / 12 = (9471.12 + 13866) / 12 = 1944.76
    expect(calculateBaseSalaryFromIndex(336)).toBeCloseTo(1944.76, 2);
    expect(getResidenceZoneRate('A')).toBe(0.25);
    expect(getResidenceZoneRate('B')).toBe(0.15);
    expect(getResidenceZoneRate('C')).toBe(0.1);
  });

  it('computes tax-free family allowances (300 MAD x3 + 100 MAD x3)', () => {
    expect(calculatePublicFamilyAllowances(0)).toBe(0);
    expect(calculatePublicFamilyAllowances(1)).toBe(300);
    expect(calculatePublicFamilyAllowances(3)).toBe(900);
    expect(calculatePublicFamilyAllowances(4)).toBe(1000);
    expect(calculatePublicFamilyAllowances(6)).toBe(1200);
    expect(calculatePublicFamilyAllowances(8)).toBe(1200);
  });

  it('calculates CMR 14%, CNOPS 2.5% capped at 400 MAD, Mutuelle capped at 80 MAD, and LF 2027 IR', () => {
    const res = calculatePublicPayroll({
      mode: 'gross',
      grossSalaryMonthly: 18000,
      retirementRegime: 'cmr',
      cnopsEnabled: true,
      mutuelleEnabled: true,
      mutuelleRate: 0.015,
      mutuelleCapped: true,
      childrenCount: 2,
      spouseDependent: true,
      fiscalYear: '2027',
    });

    expect(res.retirementEmployeeMonthly).toBeCloseTo(18000 * 0.14, 2);
    // 18000 * 2.5% = 450 -> capped at 400 MAD
    expect(res.cnopsCapped).toBe(true);
    expect(res.cnopsEmployeeMonthly).toBe(400);
    // 18000 * 1.5% = 270 -> capped at 80 MAD
    expect(res.mutuelleEmployeeMonthly).toBe(80);
    // 2 children * 300 = 600 MAD tax-free
    expect(res.familyAllowancesMonthly).toBe(600);
    // 3 dependents * (700/12) = 175 MAD/mo
    expect(res.dependents).toBe(3);
    expect(res.familyDeductionMonthly).toBeCloseTo(175, 2);
    expect(res.lf2027MonthlyGain).toBeGreaterThan(0);
  });

  it('supports index mode with CMR 10% residence base and RCAR 6% regime', () => {
    const cmrIndex = calculatePublicPayroll({
      mode: 'index',
      gradeIndex: 509,
      residenceZone: 'A', // 25% actual residence, CMR uses 10% base
      statutoryAllowances: 6000,
      retirementRegime: 'cmr',
      fiscalYear: '2027',
    });

    expect(cmrIndex.residenceAllowanceMonthly).toBeCloseTo(
      cmrIndex.traitementBaseMonthly * 0.25,
      2
    );
    expect(cmrIndex.retirementBaseMonthly).toBeCloseTo(
      cmrIndex.traitementBaseMonthly * 1.1 + 6000,
      2
    );

    const rcarRes = calculatePublicPayroll({
      mode: 'gross',
      grossSalaryMonthly: 10000,
      retirementRegime: 'rcar',
      cnopsEnabled: true,
      mutuelleEnabled: false,
      fiscalYear: '2027',
    });
    expect(rcarRes.retirementEmployeeMonthly).toBeCloseTo(600, 2);
    expect(rcarRes.retirementEmployerMonthly).toBeCloseTo(1200, 2);
    expect(rcarRes.cnopsEmployeeMonthly).toBeCloseTo(250, 2);
  });
});
