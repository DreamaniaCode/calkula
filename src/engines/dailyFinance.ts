export interface BudgetInput {
  netIncome: number;
  housing: number;
  bills: number;
  transport: number;
  otherFixed: number;
  savingsGoal: number;
}

export interface BudgetResult {
  netIncome: number;
  totalFixed: number;
  savingsGoal: number;
  disposableMonthly: number;
  dailyBudget: number;
  needsShare: number;
  savingsShare: number;
  wantsShare: number;
  needsTarget: number;
  wantsTarget: number;
  savingsTarget: number;
  isDeficit: boolean;
}

function pos(v: number | undefined): number {
  return v !== undefined && Number.isFinite(v) ? Math.max(0, v) : 0;
}

export function calculateBudget(input: BudgetInput): BudgetResult {
  const netIncome = pos(input.netIncome);
  const totalFixed =
    pos(input.housing) +
    pos(input.bills) +
    pos(input.transport) +
    pos(input.otherFixed);
  const savingsGoal = pos(input.savingsGoal);
  const disposableMonthly = netIncome - totalFixed - savingsGoal;
  const dailyBudget = Math.max(0, disposableMonthly / 30);

  return {
    netIncome,
    totalFixed,
    savingsGoal,
    disposableMonthly,
    dailyBudget,
    needsShare: netIncome > 0 ? totalFixed / netIncome : 0,
    savingsShare: netIncome > 0 ? savingsGoal / netIncome : 0,
    wantsShare: netIncome > 0 ? Math.max(0, disposableMonthly) / netIncome : 0,
    needsTarget: netIncome * 0.5,
    wantsTarget: netIncome * 0.3,
    savingsTarget: netIncome * 0.2,
    isDeficit: disposableMonthly < 0,
  };
}

export type CurrencyCode = 'MAD' | 'EUR' | 'USD' | 'GBP' | 'SAR' | 'AED';

export const DEFAULT_FX_RATES: Record<CurrencyCode, number> = {
  MAD: 1,
  EUR: 10.85,
  USD: 10.0,
  GBP: 12.75,
  SAR: 2.67,
  AED: 2.72,
};

export function convertCurrency(params: {
  amount: number;
  from: CurrencyCode;
  to: CurrencyCode;
  bankFeePercent?: number;
  rates?: Record<CurrencyCode, number>;
}): {
  converted: number;
  feeAmount: number;
  netAfterFee: number;
  effectiveRate: number;
} {
  const amount = pos(params.amount);
  const rates = params.rates ?? DEFAULT_FX_RATES;
  const fromRate = rates[params.from] || 1;
  const toRate = rates[params.to] || 1;
  const effectiveRate = fromRate / toRate;
  const converted = amount * effectiveRate;
  const feeRate = pos(params.bankFeePercent) / 100;
  const feeAmount = converted * feeRate;
  const netAfterFee = Math.max(0, converted - feeAmount);
  return { converted, feeAmount, netAfterFee, effectiveRate };
}

export const DOTATION_CEILINGS = {
  ecommerce: 15000,
  tourist: 100000,
} as const;

export function calculateDotationStatus(params: {
  ecommerceSpent: number;
  touristSpent: number;
}) {
  const ecommerceSpent = pos(params.ecommerceSpent);
  const touristSpent = pos(params.touristSpent);
  const ecommerceRemaining = Math.max(
    0,
    DOTATION_CEILINGS.ecommerce - ecommerceSpent
  );
  const touristRemaining = Math.max(
    0,
    DOTATION_CEILINGS.tourist - touristSpent
  );

  return {
    ecommerceSpent,
    ecommerceRemaining,
    ecommerceUsagePercent: (ecommerceSpent / DOTATION_CEILINGS.ecommerce) * 100,
    ecommerceExceeded: ecommerceSpent > DOTATION_CEILINGS.ecommerce,
    touristSpent,
    touristRemaining,
    touristUsagePercent: (touristSpent / DOTATION_CEILINGS.tourist) * 100,
    touristExceeded: touristSpent > DOTATION_CEILINGS.tourist,
  };
}

export interface ZakatInput {
  cashSavings: number;
  goldGrams: number;
  goldPricePerGram: number;
  silverGrams: number;
  silverPricePerGram: number;
  businessAssets: number;
  shortTermDebts: number;
}

export interface ZakatResult {
  totalAssets: number;
  netZakatableWealth: number;
  nissabMad: number;
  isEligible: boolean;
  zakatDue: number;
}

export function calculateZakat(input: ZakatInput): ZakatResult {
  const goldPricePerGram = pos(input.goldPricePerGram);
  const nissabMad = 85 * goldPricePerGram;
  const totalAssets =
    pos(input.cashSavings) +
    pos(input.goldGrams) * goldPricePerGram +
    pos(input.silverGrams) * pos(input.silverPricePerGram) +
    pos(input.businessAssets);
  const netZakatableWealth = Math.max(0, totalAssets - pos(input.shortTermDebts));
  const isEligible = nissabMad > 0 && netZakatableWealth >= nissabMad;
  const zakatDue = isEligible ? netZakatableWealth * 0.025 : 0;

  return {
    totalAssets,
    netZakatableWealth,
    nissabMad,
    isEligible,
    zakatDue,
  };
}

export function calculateEqualSplit(params: {
  totalBill: number;
  tipPercent: number;
  peopleCount: number;
}) {
  const totalBill = pos(params.totalBill);
  const tipAmount = totalBill * (pos(params.tipPercent) / 100);
  const totalWithTip = totalBill + tipAmount;
  const people = Math.max(1, Math.round(pos(params.peopleCount) || 1));
  return {
    tipAmount,
    totalWithTip,
    perPerson: totalWithTip / people,
  };
}

export interface GroupParticipant {
  name: string;
  paid: number;
}

export interface SettlementTransfer {
  from: string;
  to: string;
  amount: number;
}

export function calculateGroupSettlement(participants: GroupParticipant[]): {
  total: number;
  perPerson: number;
  transfers: SettlementTransfer[];
} {
  if (participants.length === 0) {
    return { total: 0, perPerson: 0, transfers: [] };
  }
  const total = participants.reduce((sum, p) => sum + pos(p.paid), 0);
  const perPerson = total / participants.length;

  const debtors: Array<{ name: string; amount: number }> = [];
  const creditors: Array<{ name: string; amount: number }> = [];

  for (const p of participants) {
    const diff = pos(p.paid) - perPerson;
    if (diff < -0.01) {
      debtors.push({ name: p.name, amount: -diff });
    } else if (diff > 0.01) {
      creditors.push({ name: p.name, amount: diff });
    }
  }

  const transfers: SettlementTransfer[] = [];
  let i = 0;
  let j = 0;
  while (i < debtors.length && j < creditors.length) {
    const amount = Math.min(debtors[i].amount, creditors[j].amount);
    if (amount > 0.01) {
      transfers.push({
        from: debtors[i].name,
        to: creditors[j].name,
        amount,
      });
    }
    debtors[i].amount -= amount;
    creditors[j].amount -= amount;
    if (debtors[i].amount <= 0.01) i++;
    if (creditors[j].amount <= 0.01) j++;
  }

  return { total, perPerson, transfers };
}

export function calculateUtilitiesBill(params: {
  electricityKwh: number;
  waterM3: number;
}): {
  electricityHt: number;
  electricityTotal: number;
  waterHt: number;
  waterTotal: number;
  grandTotal: number;
  electricityTrancheLabel: string;
} {
  const kwh = pos(params.electricityKwh);
  const m3 = pos(params.waterM3);

  // Moroccan electricity tranches (progressive up to 150 kWh, selective above)
  let elecEnergy = 0;
  let tranche = 'T1 (0–100 kWh)';
  if (kwh <= 100) {
    elecEnergy = kwh * 0.901;
    tranche = 'T1 (0–100 kWh)';
  } else if (kwh <= 150) {
    elecEnergy = 100 * 0.901 + (kwh - 100) * 1.0732;
    tranche = 'T2 (101–150 kWh)';
  } else if (kwh <= 210) {
    elecEnergy = kwh * 1.0732;
    tranche = 'T3 (151–210 kWh)';
  } else if (kwh <= 310) {
    elecEnergy = kwh * 1.1676;
    tranche = 'T4 (211–310 kWh)';
  } else if (kwh <= 510) {
    elecEnergy = kwh * 1.3817;
    tranche = 'T5 (311–510 kWh)';
  } else {
    elecEnergy = kwh * 1.5958;
    tranche = 'T6 (> 510 kWh)';
  }

  const electricityHt = kwh > 0 ? elecEnergy + 22 : 0;
  const electricityTotal = electricityHt * 1.14; // 14% TVA

  // Moroccan water + sanitation tranches
  let waterEnergy = 0;
  if (m3 <= 6) {
    waterEnergy = m3 * 3.05;
  } else if (m3 <= 12) {
    waterEnergy = 6 * 3.05 + (m3 - 6) * 6.45;
  } else if (m3 <= 20) {
    waterEnergy = m3 * 7.8;
  } else if (m3 <= 35) {
    waterEnergy = m3 * 11.4;
  } else {
    waterEnergy = m3 * 13.9;
  }

  const waterHt = m3 > 0 ? waterEnergy + 12 : 0;
  const waterTotal = waterHt * 1.07; // 7% TVA

  return {
    electricityHt,
    electricityTotal,
    waterHt,
    waterTotal,
    grandTotal: electricityTotal + waterTotal,
    electricityTrancheLabel: tranche,
  };
}
