export interface CreditInput {
  principal: number;
  annualRatePercent: number;
  months: number;
  insuranceRatePercent?: number;
  monthlyIncome?: number;
}

export interface CreditYearlyRow {
  year: number;
  principalPaid: number;
  interestPaid: number;
  insurancePaid: number;
  remainingBalance: number;
}

export interface CreditResult {
  principal: number;
  annualRatePercent: number;
  months: number;
  mensualiteHorsAssurance: number;
  assuranceMensuelle: number;
  mensualiteTotale: number;
  totalInterest: number;
  totalInsurance: number;
  totalPaid: number;
  totalCostOfCredit: number;
  debtRatio: number | null;
  exceeds40Percent: boolean;
  yearlySchedule: CreditYearlyRow[];
}

/**
 * Calculates monthly loan payment, total interest/insurance cost,
 * debt-to-income ratio (40% Moroccan banking guideline), and yearly amortization summary.
 */
export function calculateCredit(input: CreditInput): CreditResult {
  const principal = Math.max(0, Number.isFinite(input.principal) ? input.principal : 0);
  const annualRatePercent = Math.max(
    0,
    Number.isFinite(input.annualRatePercent) ? input.annualRatePercent : 0
  );
  const months = Math.max(
    1,
    Math.round(Number.isFinite(input.months) ? input.months : 1)
  );
  const insuranceRatePercent = Math.max(
    0,
    Number.isFinite(input.insuranceRatePercent ?? 0)
      ? (input.insuranceRatePercent ?? 0)
      : 0
  );
  const monthlyIncome =
    input.monthlyIncome !== undefined && Number.isFinite(input.monthlyIncome)
      ? Math.max(0, input.monthlyIncome)
      : 0;

  const monthlyRate = annualRatePercent / 100 / 12;
  const mensualiteHorsAssurance =
    principal === 0
      ? 0
      : monthlyRate === 0
        ? principal / months
        : (principal * (monthlyRate * Math.pow(1 + monthlyRate, months))) /
          (Math.pow(1 + monthlyRate, months) - 1);

  const assuranceMensuelle = principal * (insuranceRatePercent / 100 / 12);
  const mensualiteTotale = mensualiteHorsAssurance + assuranceMensuelle;

  const totalPaidNoInsurance = mensualiteHorsAssurance * months;
  const totalInterest = Math.max(0, totalPaidNoInsurance - principal);
  const totalInsurance = assuranceMensuelle * months;
  const totalPaid = totalPaidNoInsurance + totalInsurance;
  const totalCostOfCredit = totalInterest + totalInsurance;

  const debtRatio =
    monthlyIncome > 0 ? mensualiteTotale / monthlyIncome : null;
  const exceeds40Percent = debtRatio !== null && debtRatio > 0.4;

  // Build yearly amortization summary
  const yearlySchedule: CreditYearlyRow[] = [];
  let balance = principal;
  let yearPrincipal = 0;
  let yearInterest = 0;
  let yearInsurance = 0;

  for (let m = 1; m <= months; m++) {
    const interest = balance * monthlyRate;
    const principalPayment = Math.min(
      balance,
      Math.max(0, mensualiteHorsAssurance - interest)
    );
    balance = Math.max(0, balance - principalPayment);

    yearPrincipal += principalPayment;
    yearInterest += interest;
    yearInsurance += assuranceMensuelle;

    if (m % 12 === 0 || m === months) {
      yearlySchedule.push({
        year: Math.ceil(m / 12),
        principalPaid: yearPrincipal,
        interestPaid: yearInterest,
        insurancePaid: yearInsurance,
        remainingBalance: balance,
      });
      yearPrincipal = 0;
      yearInterest = 0;
      yearInsurance = 0;
    }
  }

  return {
    principal,
    annualRatePercent,
    months,
    mensualiteHorsAssurance,
    assuranceMensuelle,
    mensualiteTotale,
    totalInterest,
    totalInsurance,
    totalPaid,
    totalCostOfCredit,
    debtRatio,
    exceeds40Percent,
    yearlySchedule,
  };
}
