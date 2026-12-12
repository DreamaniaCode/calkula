import { describe, expect, it } from 'vitest';
import { DEFAULT_DOCUMENT_PROFILE } from '../../context/RoleContext';
import { generateInvoiceHtml } from '../../documents/invoiceTemplate';
import {
  calculateEcommerceCod,
  calculateInvoiceTotals,
  compareFounderCompensation,
} from '../businessFinance';
import {
  MOROCCO_HOLIDAYS_2027,
  calculateRetirement,
  calculateSeverance,
  compareJobOffers,
} from '../careerFinance';
import {
  calculateBudget,
  calculateDotationStatus,
  calculateEqualSplit,
  calculateGroupSettlement,
  calculateUtilitiesBill,
  calculateZakat,
  convertCurrency,
} from '../dailyFinance';
import {
  calculateCarBudget,
  calculateRealEstate,
  calculateVignette,
} from '../realEstateAuto';

describe('Daily Finance Engines', () => {
  it('computes 50/30/20 budget and daily disposable amount', () => {
    const res = calculateBudget({
      netIncome: 12000,
      housing: 3500,
      bills: 800,
      transport: 700,
      otherFixed: 500,
      savingsGoal: 2000,
    });
    expect(res.totalFixed).toBe(5500);
    expect(res.disposableMonthly).toBe(4500);
    expect(res.dailyBudget).toBeCloseTo(150, 2);
    expect(res.isDeficit).toBe(false);
  });

  it('converts currencies with bank fees and tracks dotation ceilings', () => {
    const fx = convertCurrency({
      amount: 100,
      from: 'EUR',
      to: 'MAD',
      bankFeePercent: 2,
    });
    expect(fx.converted).toBeCloseTo(1085, 2);
    expect(fx.netAfterFee).toBeCloseTo(1063.3, 2);

    const dot = calculateDotationStatus({
      ecommerceSpent: 16000,
      touristSpent: 40000,
    });
    expect(dot.ecommerceExceeded).toBe(true);
    expect(dot.touristRemaining).toBe(60000);
  });

  it('computes Zakat eligibility against 85g gold Nissab', () => {
    const below = calculateZakat({
      cashSavings: 20000,
      goldGrams: 0,
      goldPricePerGram: 800,
      silverGrams: 0,
      silverPricePerGram: 10,
      businessAssets: 0,
      shortTermDebts: 0,
    });
    expect(below.nissabMad).toBe(68000);
    expect(below.isEligible).toBe(false);
    expect(below.zakatDue).toBe(0);

    const above = calculateZakat({
      cashSavings: 100000,
      goldGrams: 10,
      goldPricePerGram: 800,
      silverGrams: 0,
      silverPricePerGram: 10,
      businessAssets: 0,
      shortTermDebts: 8000,
    });
    expect(above.netZakatableWealth).toBe(100000);
    expect(above.isEligible).toBe(true);
    expect(above.zakatDue).toBeCloseTo(2500, 2);
  });

  it('computes equal split, group settlement transfers, and utilities tranches', () => {
    const eq = calculateEqualSplit({
      totalBill: 400,
      tipPercent: 10,
      peopleCount: 4,
    });
    expect(eq.perPerson).toBeCloseTo(110, 2);

    const set = calculateGroupSettlement([
      { name: 'Ali', paid: 300 },
      { name: 'Sara', paid: 0 },
      { name: 'Omar', paid: 0 },
    ]);
    expect(set.perPerson).toBe(100);
    expect(set.transfers).toHaveLength(2);
    expect(set.transfers[0].to).toBe('Ali');

    const util = calculateUtilitiesBill({
      electricityKwh: 180,
      waterM3: 10,
    });
    expect(util.electricityTotal).toBeGreaterThan(0);
    expect(util.waterTotal).toBeGreaterThan(0);
    expect(util.grandTotal).toBeCloseTo(
      util.electricityTotal + util.waterTotal,
      2
    );
  });
});

describe('Career & Retirement Engines', () => {
  it('computes Moroccan Art. 53 severance across seniority brackets', () => {
    const res = calculateSeverance({
      monthlyGross: 9550, // 50 MAD/h
      yearsOfService: 12,
      employeeCategory: 'cadre',
      abusiveDismissal: true,
      unusedLeaveDays: 10,
    });
    // 5*96 + 5*144 + 2*192 = 480 + 720 + 384 = 1584h
    expect(res.legalSeveranceHours).toBe(1584);
    expect(res.legalSeverancePay).toBeCloseTo(1584 * 50, 2);
    expect(res.noticeMonthsEquivalent).toBe(3);
    expect(res.damagesPay).toBeCloseTo(12 * 1.5 * 9550, 2);
  });

  it('estimates private CNSS+CIMR and public CMR pensions', () => {
    const priv = calculateRetirement({
      sector: 'private',
      averageGrossMonthly: 12000,
      cnssDaysDeclared: 4320, // 3240 + 5*216 => 55% of 6000 = 3300
      cimrRate: 0.06,
      careerYears: 20,
    });
    expect(priv.cnssEligibleFull).toBe(true);
    expect(priv.cnssPensionMonthly).toBeCloseTo(3300, 2);
    expect(priv.cimrEstimatedPensionMonthly).toBeGreaterThan(0);

    const pub = calculateRetirement({
      sector: 'public',
      averageGrossMonthly: 15000,
      cnssDaysDeclared: 0,
      cimrRate: 0,
      careerYears: 30,
    });
    expect(pub.cmrPensionMonthly).toBeCloseTo(9000, 2);
  });

  it('compares job offers with LF 2027 net and lists 2027 Moroccan holidays', () => {
    const cmp = compareJobOffers(
      {
        label: 'A',
        monthlyGross: 12000,
        cimrEnabled: true,
        cimrRate: 0.06,
        monthsPerYear: 12,
        annualBonus: 0,
        exemptAllowances: 0,
        monthlyCommuteCost: 1000,
      },
      {
        label: 'B',
        monthlyGross: 12000,
        cimrEnabled: true,
        cimrRate: 0.06,
        monthsPerYear: 13,
        annualBonus: 5000,
        exemptAllowances: 500,
        monthlyCommuteCost: 200,
      }
    );
    expect(cmp.winner).toBe('B');
    expect(cmp.annualDifference).toBeGreaterThan(10000);
    expect(MOROCCO_HOLIDAYS_2027.length).toBeGreaterThanOrEqual(10);
  });
});

describe('Real Estate & Auto Engines', () => {
  it('computes Daam Sakane (100k / 70k / 0), notary fees, and Mourabaha', () => {
    const d100 = calculateRealEstate({
      propertyPrice: 280000,
      propertyType: 'residential',
      financingMode: 'classic',
      downPayment: 30000,
      annualRateOrMarginPercent: 4.5,
      years: 20,
      firstTimeBuyerEligible: true,
    });
    expect(d100.daamSakaneAmount).toBe(100000);
    expect(d100.amountToFinance).toBe(150000);
    expect(d100.enregistrementFee).toBeCloseTo(280000 * 0.04, 2);

    const d70 = calculateRealEstate({
      propertyPrice: 600000,
      propertyType: 'residential',
      financingMode: 'mourabaha',
      downPayment: 100000,
      annualRateOrMarginPercent: 4.2,
      years: 15,
      firstTimeBuyerEligible: true,
    });
    expect(d70.daamSakaneAmount).toBe(70000);
    expect(d70.amountToFinance).toBe(430000);
    expect(d70.monthlyPayment).toBeGreaterThan(0);
  });

  it('computes Moroccan Vignette rates and monthly car budget', () => {
    expect(calculateVignette({ fiscalHp: 6, fuelType: 'diesel' })).toBe(700);
    expect(calculateVignette({ fiscalHp: 9, fuelType: 'essence' })).toBe(650);
    expect(calculateVignette({ fiscalHp: 12, fuelType: 'diesel' })).toBe(6000);
    expect(
      calculateVignette({ fiscalHp: 10, fuelType: 'hybrid_electric' })
    ).toBe(0);

    const budget = calculateCarBudget({
      fiscalHp: 7,
      fuelType: 'diesel',
      monthlyKm: 1000,
      litersPer100Km: 6,
      fuelPricePerLiter: 12,
      annualInsurance: 3600,
      monthlyLoan: 1500,
    });
    expect(budget.monthlyFuelCost).toBeCloseTo(720, 2);
    expect(budget.monthlyTotalCost).toBeCloseTo(720 + 700 / 12 + 300 + 1500, 2);
  });
});

describe('Business Finance & Invoice PDF Engines', () => {
  it('computes invoice totals with TVA and cash timbre, and generates FR/AR HTML safely', () => {
    const totals = calculateInvoiceTotals({
      items: [{ id: '1', description: 'Dev', quantity: 2, unitPriceHt: 5000 }],
      tvaRatePercent: 20,
      cashPaymentTimbre: true,
    });
    expect(totals.subtotalHt).toBe(10000);
    expect(totals.tvaAmount).toBe(2000);
    expect(totals.timbreAmount).toBeCloseTo(30, 2);
    expect(totals.totalTtc).toBeCloseTo(12030, 2);

    const htmlAr = generateInvoiceHtml(
      {
        kind: 'facture',
        invoiceNumber: 'FAC-2027-01',
        issueDate: '12/01/2027',
        clientName: '<script>bad</script>',
        clientIce: '123456',
        clientAddress: 'Rabat',
        profile: DEFAULT_DOCUMENT_PROFILE,
        items: [{ id: '1', description: 'Audit', quantity: 1, unitPriceHt: 3000 }],
        tvaRatePercent: 20,
        cashPaymentTimbre: false,
      },
      'ar'
    );
    expect(htmlAr).toContain('dir="rtl"');
    expect(htmlAr).not.toContain('<script>');
  });

  it('computes COD e-commerce net profit and founder SARL salary vs dividends', () => {
    const cod = calculateEcommerceCod({
      sellingPrice: 250,
      productCost: 60,
      packagingCost: 10,
      deliveryFee: 35,
      adCpa: 25,
      confirmationRatePercent: 70,
      deliveryRatePercent: 70,
      monthlyLeads: 100,
    });
    expect(cod.deliveredOrders).toBeCloseTo(49, 2);
    expect(cod.netProfitMonthly).toBeGreaterThan(0);

    const comp = compareFounderCompensation({
      annualCompanyEnvelope: 300000,
      cimrEnabled: false,
      cimrRate: 0.06,
      isRatePercent: 20,
      dividendTaxRatePercent: 10,
    });
    expect(comp.dividendNetAnnual).toBeCloseTo(300000 * 0.8 * 0.9, 2);
    expect(comp.salaryNetAnnual).toBeGreaterThan(150000);
  });
});
