export type TvaMode = 'htToTtc' | 'ttcToHt';

export interface TvaInput {
  amount: number;
  ratePercent: number; // Moroccan standard rates: 7, 10, 14, 20
  mode: TvaMode;
}

export interface TvaResult {
  ht: number;
  tva: number;
  ttc: number;
  ratePercent: number;
}

export const MOROCCO_TVA_RATES = [7, 10, 14, 20] as const;

export function calculateTva(input: TvaInput): TvaResult {
  const amount = Math.max(0, Number.isFinite(input.amount) ? input.amount : 0);
  const ratePercent = Math.max(
    0,
    Number.isFinite(input.ratePercent) ? input.ratePercent : 0
  );
  const rate = ratePercent / 100;

  if (input.mode === 'htToTtc') {
    const ht = amount;
    const tva = ht * rate;
    const ttc = ht + tva;
    return { ht, tva, ttc, ratePercent };
  }

  const ttc = amount;
  const ht = ttc / (1 + rate);
  const tva = ttc - ht;
  return { ht, tva, ttc, ratePercent };
}

export type AutoEntrepreneurActivity = 'commerce' | 'services';
export type AutoEntrepreneurPeriod = 'monthly' | 'quarterly' | 'annual';

export interface AutoEntrepreneurInput {
  revenue: number;
  activity: AutoEntrepreneurActivity;
  period: AutoEntrepreneurPeriod;
}

export interface AutoEntrepreneurResult {
  revenue: number;
  taxRate: number;
  taxAmount: number;
  netAfterTax: number;
  annualizedRevenue: number;
  annualCeiling: number;
  ceilingUsagePercent: number;
  exceedsCeiling: boolean;
}

export const AUTO_ENTREPRENEUR_RULES = {
  commerce: { taxRate: 0.005, annualCeiling: 500000 },
  services: { taxRate: 0.01, annualCeiling: 200000 },
} as const;

/**
 * Calculates Moroccan Auto-Entrepreneur IR tax (0.5% Commerce/Industrie/Artisanat,
 * 1% Services) and tracks usage against the statutory annual turnover ceiling.
 */
export function calculateAutoEntrepreneur(
  input: AutoEntrepreneurInput
): AutoEntrepreneurResult {
  const revenue = Math.max(0, Number.isFinite(input.revenue) ? input.revenue : 0);
  const rule = AUTO_ENTREPRENEUR_RULES[input.activity];

  const taxAmount = revenue * rule.taxRate;
  const netAfterTax = Math.max(0, revenue - taxAmount);

  const multiplier =
    input.period === 'monthly' ? 12 : input.period === 'quarterly' ? 4 : 1;
  const annualizedRevenue = revenue * multiplier;
  const ceilingUsagePercent =
    rule.annualCeiling > 0 ? (annualizedRevenue / rule.annualCeiling) * 100 : 0;

  return {
    revenue,
    taxRate: rule.taxRate,
    taxAmount,
    netAfterTax,
    annualizedRevenue,
    annualCeiling: rule.annualCeiling,
    ceilingUsagePercent,
    exceedsCeiling: annualizedRevenue > rule.annualCeiling,
  };
}
