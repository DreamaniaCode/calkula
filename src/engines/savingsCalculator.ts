export interface SavingsInput {
  initialAmount: number;
  monthlyContribution: number;
  annualRatePercent: number;
  years: number;
}

export interface SavingsYearlyMilestone {
  year: number;
  contributed: number;
  interestEarned: number;
  balance: number;
}

export interface SavingsResult {
  finalAmount: number;
  totalContributed: number;
  totalInterestEarned: number;
  gainPercent: number;
  milestones: SavingsYearlyMilestone[];
}

/**
 * Simulates monthly compounded savings growth with recurring monthly contributions.
 */
export function calculateSavings(input: SavingsInput): SavingsResult {
  const initialAmount = Math.max(
    0,
    Number.isFinite(input.initialAmount) ? input.initialAmount : 0
  );
  const monthlyContribution = Math.max(
    0,
    Number.isFinite(input.monthlyContribution) ? input.monthlyContribution : 0
  );
  const annualRatePercent = Math.max(
    0,
    Number.isFinite(input.annualRatePercent) ? input.annualRatePercent : 0
  );
  const years = Math.max(
    1,
    Math.min(50, Math.round(Number.isFinite(input.years) ? input.years : 1))
  );

  const monthlyRate = annualRatePercent / 100 / 12;
  const totalMonths = years * 12;

  let balance = initialAmount;
  let totalContributed = initialAmount;
  const milestones: SavingsYearlyMilestone[] = [];

  for (let m = 1; m <= totalMonths; m++) {
    balance = balance * (1 + monthlyRate) + monthlyContribution;
    totalContributed += monthlyContribution;

    if (m % 12 === 0) {
      milestones.push({
        year: m / 12,
        contributed: totalContributed,
        interestEarned: Math.max(0, balance - totalContributed),
        balance,
      });
    }
  }

  const totalInterestEarned = Math.max(0, balance - totalContributed);
  const gainPercent =
    totalContributed > 0 ? (totalInterestEarned / totalContributed) * 100 : 0;

  return {
    finalAmount: balance,
    totalContributed,
    totalInterestEarned,
    gainPercent,
    milestones,
  };
}
