import { describe, expect, it } from 'vitest';
import {
  calculateBrutToNet,
  calculateNetToBrut,
  calculateTeamPayroll,
  compareFiscalYears,
  getSeniorityRate,
} from '../moroccanPayroll';

describe('Moroccan Payroll Engine (LF 2027 & LF 2026)', () => {
  it('computes statutory seniority rates according to Code du Travail', () => {
    expect(getSeniorityRate(0)).toBe(0);
    expect(getSeniorityRate(2)).toBe(0.05);
    expect(getSeniorityRate(5)).toBe(0.1);
    expect(getSeniorityRate(12)).toBe(0.15);
    expect(getSeniorityRate(20)).toBe(0.2);
    expect(getSeniorityRate(25)).toBe(0.25);
  });

  it('applies LF 2027 rules by default: 45% frais pro, 60k exempt RNI, 700 MAD/yr family deduction', () => {
    const res = calculateBrutToNet({
      baseSalary: 10000,
      cimrEnabled: true,
      cimrRate: 0.06,
      cimrRegime: 'al_kamil',
      dependents: 0,
    });

    expect(res.fiscalYear).toBe('2027');
    expect(res.fraisProRate).toBe(0.45);
    // 10000 * 45% = 4500, capped at 35000/12 = 2916.6667
    expect(res.fraisProMonthly).toBeCloseTo(35000 / 12, 2);
    expect(res.cnssEmployeeMonthly).toBeCloseTo(268.8, 2);
    expect(res.amoEmployeeMonthly).toBeCloseTo(226.0, 2);
    expect(res.cimrEmployeeMonthly).toBeCloseTo(600.0, 2);
    // RNI/mo = 10000 - 268.8 - 226 - 600 - 2916.6667 = 5988.5333 -> RNI/yr = 71862.4
    expect(res.rniMonthly).toBeCloseTo(5988.53, 2);
    // Bracket 60k-80k: 10% - 6000/yr => (71862.4 * 0.1 - 6000) / 12 = 98.85 MAD/mo
    expect(res.marginalIrRate).toBe(0.1);
    expect(res.irNetMonthly).toBeCloseTo(98.85, 1);
  });

  it('exempts up to 60,000 MAD annual RNI under LF 2027 and applies 700 MAD/yr per dependent', () => {
    const exemptRes = calculateBrutToNet({
      baseSalary: 8000,
      cimrEnabled: false,
      dependents: 0,
    });
    // Frais pro 45% = 3600 (capped 2916.67), CNSS 268.8, AMO 180.8 => RNI = 4633.73/mo = 55,604.8/yr <= 60,000
    expect(exemptRes.irNetMonthly).toBe(0);

    const withFamily = calculateBrutToNet({
      baseSalary: 15000,
      cimrEnabled: false,
      dependents: 3,
      fiscalYear: '2027',
    });
    expect(withFamily.familyDeductionAnnual).toBe(2100);
    expect(withFamily.familyDeductionMonthly).toBeCloseTo(175, 2);
  });

  it('preserves LF 2026 calculation accurately and shows positive LF 2027 gain', () => {
    const res2026 = calculateBrutToNet({
      baseSalary: 6500,
      cimrEnabled: true,
      cimrRate: 0.06,
      cimrRegime: 'al_kamil',
      dependents: 0,
      fiscalYear: '2026',
    });

    expect(res2026.cnssEmployeeMonthly).toBeCloseTo(268.8, 2);
    expect(res2026.amoEmployeeMonthly).toBeCloseTo(146.9, 2);
    expect(res2026.cimrEmployeeMonthly).toBeCloseTo(390.0, 2);
    expect(res2026.fraisProRate).toBe(0.35);
    expect(res2026.fraisProMonthly).toBeCloseTo(2275.0, 2);
    expect(res2026.rniMonthly).toBeCloseTo(3419.3, 2);
    expect(res2026.irNetMonthly).toBeCloseTo(8.6, 2);
    expect(res2026.netMonthly).toBeCloseTo(5685.7, 2);

    const cmp = compareFiscalYears({
      baseSalary: 15000,
      cimrEnabled: true,
      cimrRate: 0.06,
      dependents: 0,
    });
    expect(cmp.monthlyGain).toBeGreaterThan(400);
    expect(cmp.annualGain).toBeCloseTo(cmp.monthlyGain * 12, 2);
  });

  it('calculates CIMR Al Mounassib only on the salary tranche above 6,000 MAD', () => {
    const res = calculateBrutToNet({
      baseSalary: 10000,
      cimrEnabled: true,
      cimrRate: 0.06,
      cimrRegime: 'al_mounassib',
    });

    expect(res.cimrBaseMonthly).toBeCloseTo(4000, 2);
    expect(res.cimrEmployeeMonthly).toBeCloseTo(240, 2);
    expect(res.cimrEmployerMonthly).toBeCloseTo(312, 2);
  });

  it('round-trips Net -> Brut accurately under both LF 2027 and LF 2026', () => {
    const targets = [3500, 5685.7, 8000, 15000, 28000];
    for (const target of targets) {
      const r27 = calculateNetToBrut(target, {
        cimrEnabled: true,
        cimrRate: 0.06,
        fiscalYear: '2027',
      });
      expect(Math.abs(r27.netMonthly - target)).toBeLessThanOrEqual(0.05);

      const r26 = calculateNetToBrut(target, {
        cimrEnabled: true,
        cimrRate: 0.06,
        fiscalYear: '2026',
      });
      expect(Math.abs(r26.netMonthly - target)).toBeLessThanOrEqual(0.05);
    }
  });

  it('aggregates company-wide payroll for Version Patron', () => {
    const summary = calculateTeamPayroll([
      {
        id: '1',
        label: 'Développeur',
        count: 2,
        input: { baseSalary: 15000, cimrEnabled: true, cimrRate: 0.06 },
      },
      {
        id: '2',
        label: 'Commercial',
        count: 3,
        input: { baseSalary: 7000, cimrEnabled: false },
      },
    ]);

    expect(summary.totalHeadcount).toBe(5);
    expect(summary.totalGrossMonthly).toBeCloseTo(51000, 2);
    expect(summary.totalCompanyBudgetMonthly).toBeGreaterThan(51000);
    expect(summary.totalCompanyBudgetAnnual).toBeCloseTo(
      summary.totalCompanyBudgetMonthly * 12,
      2
    );
  });
});
