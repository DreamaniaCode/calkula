import { calculateCredit } from './creditCalculator';

export type PropertyType = 'residential' | 'land';
export type FinancingMode = 'classic' | 'mourabaha';

export interface RealEstateInput {
  propertyPrice: number;
  propertyType: PropertyType;
  financingMode: FinancingMode;
  downPayment: number;
  annualRateOrMarginPercent: number;
  years: number;
  firstTimeBuyerEligible: boolean;
}

export interface RealEstateResult {
  daamSakaneAmount: number;
  enregistrementFee: number;
  conservationFee: number;
  notaryFeeTtc: number;
  miscFee: number;
  totalNotaryAndTaxes: number;
  amountToFinance: number;
  monthlyPayment: number;
  totalFinancingCost: number;
  totalCashNeededAtSigning: number;
}

function pos(v: number | undefined): number {
  return v !== undefined && Number.isFinite(v) ? Math.max(0, v) : 0;
}

/**
 * Computes Moroccan notary fees, Daam Sakane direct housing aid (100k / 70k MAD),
 * and classic vs Mourabaha financing monthly payments.
 */
export function calculateRealEstate(input: RealEstateInput): RealEstateResult {
  const price = pos(input.propertyPrice);
  const downPayment = pos(input.downPayment);
  const years = Math.max(1, Math.round(pos(input.years) || 1));
  const rateOrMargin = pos(input.annualRateOrMarginPercent);

  let daamSakaneAmount = 0;
  if (input.propertyType === 'residential' && input.firstTimeBuyerEligible) {
    if (price > 0 && price <= 300000) {
      daamSakaneAmount = 100000;
    } else if (price > 300000 && price <= 700000) {
      daamSakaneAmount = 70000;
    }
  }

  const enregistrementRate = input.propertyType === 'residential' ? 0.04 : 0.05;
  const enregistrementFee = price * enregistrementRate;
  const conservationFee = price > 0 ? price * 0.015 + 200 : 0;
  const notaryFeeTtc =
    price > 0 ? Math.max(2500, price * 0.01) * 1.1 : 0;
  const miscFee = price > 0 ? 2000 : 0;
  const totalNotaryAndTaxes =
    enregistrementFee + conservationFee + notaryFeeTtc + miscFee;

  const amountToFinance = Math.max(0, price - downPayment - daamSakaneAmount);

  let monthlyPayment = 0;
  let totalFinancingCost = 0;

  if (amountToFinance > 0) {
    if (input.financingMode === 'classic') {
      const credit = calculateCredit({
        principal: amountToFinance,
        annualRatePercent: rateOrMargin,
        months: years * 12,
      });
      monthlyPayment = credit.mensualiteTotale;
      totalFinancingCost = credit.totalInterest;
    } else {
      // Mourabaha fixed bank margin over the duration
      totalFinancingCost =
        amountToFinance * (rateOrMargin / 100) * years * 0.55;
      monthlyPayment =
        (amountToFinance + totalFinancingCost) / (years * 12);
    }
  }

  const totalCashNeededAtSigning = downPayment + totalNotaryAndTaxes;

  return {
    daamSakaneAmount,
    enregistrementFee,
    conservationFee,
    notaryFeeTtc,
    miscFee,
    totalNotaryAndTaxes,
    amountToFinance,
    monthlyPayment,
    totalFinancingCost,
    totalCashNeededAtSigning,
  };
}

export type FuelType = 'essence' | 'diesel' | 'hybrid_electric';

export function calculateVignette(params: {
  fiscalHp: number;
  fuelType: FuelType;
}): number {
  if (params.fuelType === 'hybrid_electric') {
    return 0;
  }
  const cv = Math.max(1, Math.round(pos(params.fiscalHp) || 1));
  const isDiesel = params.fuelType === 'diesel';

  if (cv < 8) return isDiesel ? 700 : 350;
  if (cv <= 10) return isDiesel ? 1500 : 650;
  if (cv <= 14) return isDiesel ? 6000 : 3000;
  return isDiesel ? 20000 : 8000;
}

export function calculateCarBudget(params: {
  fiscalHp: number;
  fuelType: FuelType;
  monthlyKm: number;
  litersPer100Km: number;
  fuelPricePerLiter: number;
  annualInsurance: number;
  monthlyLoan: number;
}): {
  vignetteAnnual: number;
  monthlyFuelCost: number;
  monthlyTotalCost: number;
  annualTotalCost: number;
} {
  const vignetteAnnual = calculateVignette({
    fiscalHp: params.fiscalHp,
    fuelType: params.fuelType,
  });
  const monthlyFuelCost =
    (pos(params.monthlyKm) / 100) *
    pos(params.litersPer100Km) *
    pos(params.fuelPricePerLiter);

  const monthlyTotalCost =
    monthlyFuelCost +
    vignetteAnnual / 12 +
    pos(params.annualInsurance) / 12 +
    pos(params.monthlyLoan);

  return {
    vignetteAnnual,
    monthlyFuelCost,
    monthlyTotalCost,
    annualTotalCost: monthlyTotalCost * 12,
  };
}
