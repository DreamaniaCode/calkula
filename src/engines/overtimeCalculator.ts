export interface OvertimeInput {
  hourlyRate: number;
  hoursDay25?: number;
  hoursNight50?: number;
  hoursHolidayDay50?: number;
  hoursHolidayNight100?: number;
}

export interface OvertimeResult {
  hourlyRate: number;
  amountDay25: number;
  amountNight50: number;
  amountHolidayDay50: number;
  amountHolidayNight100: number;
  totalHours: number;
  totalOvertimePay: number;
}

export const MOROCCO_MONTHLY_LEGAL_HOURS = 191;

export function hourlyRateFromMonthly(monthlySalary: number): number {
  const safe = Math.max(0, Number.isFinite(monthlySalary) ? monthlySalary : 0);
  return safe / MOROCCO_MONTHLY_LEGAL_HOURS;
}

/**
 * Calculates Moroccan Code du Travail overtime pay:
 * +25% (jour ouvrable 6h-21h), +50% (nuit 21h-6h ou repos/férié jour), +100% (repos/férié nuit).
 */
export function calculateOvertime(input: OvertimeInput): OvertimeResult {
  const hourlyRate = Math.max(
    0,
    Number.isFinite(input.hourlyRate) ? input.hourlyRate : 0
  );
  const hoursDay25 = Math.max(0, input.hoursDay25 ?? 0);
  const hoursNight50 = Math.max(0, input.hoursNight50 ?? 0);
  const hoursHolidayDay50 = Math.max(0, input.hoursHolidayDay50 ?? 0);
  const hoursHolidayNight100 = Math.max(0, input.hoursHolidayNight100 ?? 0);

  const amountDay25 = hoursDay25 * hourlyRate * 1.25;
  const amountNight50 = hoursNight50 * hourlyRate * 1.5;
  const amountHolidayDay50 = hoursHolidayDay50 * hourlyRate * 1.5;
  const amountHolidayNight100 = hoursHolidayNight100 * hourlyRate * 2.0;

  return {
    hourlyRate,
    amountDay25,
    amountNight50,
    amountHolidayDay50,
    amountHolidayNight100,
    totalHours:
      hoursDay25 + hoursNight50 + hoursHolidayDay50 + hoursHolidayNight100,
    totalOvertimePay:
      amountDay25 + amountNight50 + amountHolidayDay50 + amountHolidayNight100,
  };
}

export interface PaidLeaveInput {
  monthlySalary: number;
  monthsWorked: number;
  seniorityYears?: number;
}

export interface PaidLeaveResult {
  baseDaysEarned: number;
  seniorityBonusDays: number;
  totalLeaveDays: number;
  dailyValue: number;
  estimatedLeavePay: number;
}

/**
 * Estimates Moroccan paid leave entitlement (1.5 days/month + 1.5 days per 5 years
 * of seniority, capped at 30 working days/year) and cash equivalent (salary / 26).
 */
export function calculatePaidLeave(input: PaidLeaveInput): PaidLeaveResult {
  const monthlySalary = Math.max(
    0,
    Number.isFinite(input.monthlySalary) ? input.monthlySalary : 0
  );
  const monthsWorked = Math.max(
    0,
    Math.min(12, Number.isFinite(input.monthsWorked) ? input.monthsWorked : 0)
  );
  const seniorityYears = Math.max(
    0,
    Number.isFinite(input.seniorityYears ?? 0) ? (input.seniorityYears ?? 0) : 0
  );

  const baseDaysEarned = monthsWorked * 1.5;
  const fiveYearPeriods = Math.floor(seniorityYears / 5);
  const annualBonus = fiveYearPeriods * 1.5;
  const seniorityBonusDays = annualBonus * (monthsWorked / 12);
  const totalLeaveDays = Math.min(30, baseDaysEarned + seniorityBonusDays);

  const dailyValue = monthlySalary / 26;
  const estimatedLeavePay = dailyValue * totalLeaveDays;

  return {
    baseDaysEarned,
    seniorityBonusDays,
    totalLeaveDays,
    dailyValue,
    estimatedLeavePay,
  };
}
