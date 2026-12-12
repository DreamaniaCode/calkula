import { describe, expect, it } from 'vitest';
import { calculateCredit } from '../creditCalculator';
import { evaluateExpression } from '../expressionEval';
import {
  calculateOvertime,
  calculatePaidLeave,
  hourlyRateFromMonthly,
} from '../overtimeCalculator';
import { calculateSavings } from '../savingsCalculator';
import {
  calculateAutoEntrepreneur,
  calculateTva,
} from '../tvaAutoEntrepreneur';

describe('Credit Calculator', () => {
  it('computes monthly payment, total interest, and debt ratio', () => {
    const res = calculateCredit({
      principal: 300000,
      annualRatePercent: 4.5,
      months: 240,
      insuranceRatePercent: 0.3,
      monthlyIncome: 10000,
    });

    expect(res.mensualiteHorsAssurance).toBeCloseTo(1897.95, 1);
    expect(res.assuranceMensuelle).toBeCloseTo(75, 2);
    expect(res.mensualiteTotale).toBeCloseTo(1972.95, 1);
    expect(res.exceeds40Percent).toBe(false);
    expect(res.yearlySchedule).toHaveLength(20);
    expect(res.yearlySchedule[19].remainingBalance).toBeCloseTo(0, 1);
  });

  it('handles 0% interest rate and flags debt ratio > 40%', () => {
    const res = calculateCredit({
      principal: 120000,
      annualRatePercent: 0,
      months: 24,
      monthlyIncome: 8000,
    });

    expect(res.mensualiteHorsAssurance).toBeCloseTo(5000, 2);
    expect(res.totalInterest).toBe(0);
    expect(res.exceeds40Percent).toBe(true);
  });
});

describe('TVA & Auto-Entrepreneur Calculators', () => {
  it('converts HT -> TTC and TTC -> HT symmetrically at 20%', () => {
    const htToTtc = calculateTva({
      amount: 1000,
      ratePercent: 20,
      mode: 'htToTtc',
    });
    expect(htToTtc.tva).toBeCloseTo(200, 2);
    expect(htToTtc.ttc).toBeCloseTo(1200, 2);

    const ttcToHt = calculateTva({
      amount: 1200,
      ratePercent: 20,
      mode: 'ttcToHt',
    });
    expect(ttcToHt.ht).toBeCloseTo(1000, 2);
    expect(ttcToHt.tva).toBeCloseTo(200, 2);
  });

  it('calculates Auto-Entrepreneur tax and ceiling usage', () => {
    const services = calculateAutoEntrepreneur({
      revenue: 50000,
      activity: 'services',
      period: 'quarterly',
    });
    expect(services.taxRate).toBe(0.01);
    expect(services.taxAmount).toBeCloseTo(500, 2);
    expect(services.annualizedRevenue).toBeCloseTo(200000, 2);
    expect(services.exceedsCeiling).toBe(false);

    const commerce = calculateAutoEntrepreneur({
      revenue: 600000,
      activity: 'commerce',
      period: 'annual',
    });
    expect(commerce.taxRate).toBe(0.005);
    expect(commerce.taxAmount).toBeCloseTo(3000, 2);
    expect(commerce.exceedsCeiling).toBe(true);
  });
});

describe('Savings Calculator', () => {
  it('compounds monthly deposits accurately', () => {
    const res = calculateSavings({
      initialAmount: 10000,
      monthlyContribution: 1000,
      annualRatePercent: 6,
      years: 5,
    });

    expect(res.totalContributed).toBeCloseTo(70000, 2);
    expect(res.totalInterestEarned).toBeGreaterThan(10000);
    expect(res.finalAmount).toBeCloseTo(
      res.totalContributed + res.totalInterestEarned,
      2
    );
    expect(res.milestones).toHaveLength(5);
  });
});

describe('Overtime & Paid Leave Calculator', () => {
  it('calculates Moroccan overtime multipliers and paid leave', () => {
    const hourly = hourlyRateFromMonthly(9550); // 9550 / 191 = 50 MAD/h
    expect(hourly).toBeCloseTo(50, 2);

    const ot = calculateOvertime({
      hourlyRate: hourly,
      hoursDay25: 4, // 4 * 50 * 1.25 = 250
      hoursNight50: 2, // 2 * 50 * 1.50 = 150
      hoursHolidayNight100: 1, // 1 * 50 * 2.0 = 100
    });
    expect(ot.totalOvertimePay).toBeCloseTo(500, 2);

    const leave = calculatePaidLeave({
      monthlySalary: 7800,
      monthsWorked: 12,
      seniorityYears: 5,
    });
    expect(leave.totalLeaveDays).toBeCloseTo(19.5, 2);
    expect(leave.estimatedLeavePay).toBeCloseTo((7800 / 26) * 19.5, 2);
  });
});

describe('Safe Expression Evaluator', () => {
  it('evaluates arithmetic expressions with precedence and parentheses', () => {
    expect(evaluateExpression('2 + 3 * 4').value).toBe(14);
    expect(evaluateExpression('(2 + 3) * 4').value).toBe(20);
    expect(evaluateExpression('1000 * 20%').value).toBe(200);
    expect(evaluateExpression('1500 / 3 - 50').value).toBe(450);
    expect(evaluateExpression('-10 + 25.5').value).toBe(15.5);
  });

  it('rejects division by zero and invalid syntax safely', () => {
    expect(evaluateExpression('10 / 0').value).toBeNull();
    expect(evaluateExpression('10 / 0').error).toBe('DIV_ZERO');
    expect(evaluateExpression('2 + * 3').value).toBeNull();
    expect(evaluateExpression('(2 + 3').value).toBeNull();
    expect(evaluateExpression('alert(1)').value).toBeNull();
  });
});
