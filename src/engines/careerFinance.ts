import { calculateBrutToNet } from './moroccanPayroll';

export type EmployeeCategory = 'cadre' | 'employe' | 'ouvrier';

export interface SeveranceInput {
  monthlyGross: number;
  yearsOfService: number;
  employeeCategory: EmployeeCategory;
  abusiveDismissal: boolean;
  unusedLeaveDays: number;
}

export interface SeveranceResult {
  hourlyRate: number;
  legalSeveranceHours: number;
  legalSeverancePay: number;
  noticeMonthsEquivalent: number;
  noticePay: number;
  damagesPay: number;
  unusedLeavePay: number;
  totalSettlement: number;
}

function pos(v: number | undefined): number {
  return v !== undefined && Number.isFinite(v) ? Math.max(0, v) : 0;
}

/**
 * Moroccan Code du Travail Art. 53 severance, Art. 41 damages, and notice calculation.
 */
export function calculateSeverance(input: SeveranceInput): SeveranceResult {
  const monthlyGross = pos(input.monthlyGross);
  const years = pos(input.yearsOfService);
  const hourlyRate = monthlyGross / 191;

  // Art. 53: 96h (1-5y), 144h (6-10y), 192h (11-15y), 240h (>15y)
  const y1to5 = Math.min(5, years);
  const y6to10 = Math.max(0, Math.min(5, years - 5));
  const y11to15 = Math.max(0, Math.min(5, years - 10));
  const yOver15 = Math.max(0, years - 15);

  const legalSeveranceHours =
    y1to5 * 96 + y6to10 * 144 + y11to15 * 192 + yOver15 * 240;
  const legalSeverancePay = legalSeveranceHours * hourlyRate;

  // Notice period (Préavis)
  let noticeMonthsEquivalent = 0;
  if (input.employeeCategory === 'cadre') {
    noticeMonthsEquivalent = years < 1 ? 1 : years < 5 ? 2 : 3;
  } else {
    noticeMonthsEquivalent = years < 1 ? 8 / 26 : years < 5 ? 1 : 2;
  }
  const noticePay = monthlyGross * noticeMonthsEquivalent;

  // Art. 41 Damages (1.5 months/year capped at 36 months)
  const damagesMonths = input.abusiveDismissal
    ? Math.min(36, years * 1.5)
    : 0;
  const damagesPay = monthlyGross * damagesMonths;

  const unusedLeavePay = (monthlyGross / 26) * pos(input.unusedLeaveDays);
  const totalSettlement =
    legalSeverancePay + noticePay + damagesPay + unusedLeavePay;

  return {
    hourlyRate,
    legalSeveranceHours,
    legalSeverancePay,
    noticeMonthsEquivalent,
    noticePay,
    damagesPay,
    unusedLeavePay,
    totalSettlement,
  };
}

export interface RetirementInput {
  sector: 'private' | 'public';
  averageGrossMonthly: number;
  cnssDaysDeclared: number;
  cimrRate: number; // decimal e.g. 0.06
  careerYears: number;
}

export interface RetirementResult {
  cnssPensionMonthly: number;
  cimrEstimatedPensionMonthly: number;
  cmrPensionMonthly: number;
  totalMonthlyPension: number;
  replacementRate: number;
  cnssEligibleFull: boolean;
}

export function calculateRetirement(input: RetirementInput): RetirementResult {
  const gross = pos(input.averageGrossMonthly);
  const years = pos(input.careerYears);

  if (input.sector === 'public') {
    const rate = Math.min(1, years * 0.02);
    const cmrPensionMonthly = gross * rate;
    return {
      cnssPensionMonthly: 0,
      cimrEstimatedPensionMonthly: 0,
      cmrPensionMonthly,
      totalMonthlyPension: cmrPensionMonthly,
      replacementRate: gross > 0 ? cmrPensionMonthly / gross : 0,
      cnssEligibleFull: true,
    };
  }

  const days = pos(input.cnssDaysDeclared);
  const cnssBase = Math.min(gross, 6000);
  let cnssPensionMonthly = 0;
  let cnssEligibleFull = false;

  if (days >= 3240) {
    cnssEligibleFull = true;
    const extraBlocks = Math.floor((days - 3240) / 216);
    const rate = Math.min(0.7, 0.5 + extraBlocks * 0.01);
    cnssPensionMonthly = cnssBase * rate;
  } else if (days >= 1320) {
    // Proportional reduced pension estimate
    cnssPensionMonthly = cnssBase * 0.5 * (days / 3240);
  }

  const cimrRate = Math.min(0.12, pos(input.cimrRate));
  const cimrEstimatedPensionMonthly = gross * cimrRate * years * 0.0165;
  const totalMonthlyPension = cnssPensionMonthly + cimrEstimatedPensionMonthly;

  return {
    cnssPensionMonthly,
    cimrEstimatedPensionMonthly,
    cmrPensionMonthly: 0,
    totalMonthlyPension,
    replacementRate: gross > 0 ? totalMonthlyPension / gross : 0,
    cnssEligibleFull,
  };
}

export interface JobOfferInput {
  label: string;
  monthlyGross: number;
  cimrEnabled: boolean;
  cimrRate: number;
  monthsPerYear: number; // 12, 13, 14
  annualBonus: number;
  exemptAllowances: number;
  monthlyCommuteCost: number;
}

export interface JobOfferEvaluated {
  label: string;
  monthlyNet: number;
  trueAnnualNet: number;
  effectiveMonthlyNet: number;
}

export function compareJobOffers(
  offerA: JobOfferInput,
  offerB: JobOfferInput
): {
  a: JobOfferEvaluated;
  b: JobOfferEvaluated;
  winner: 'A' | 'B' | 'tie';
  annualDifference: number;
} {
  const evalOffer = (o: JobOfferInput): JobOfferEvaluated => {
    const months = Math.max(12, pos(o.monthsPerYear));
    const bonusMonthlySpread = pos(o.annualBonus) / months;
    const res = calculateBrutToNet({
      baseSalary: pos(o.monthlyGross),
      taxableBonuses: bonusMonthlySpread,
      exemptAllowances: pos(o.exemptAllowances),
      cimrEnabled: o.cimrEnabled,
      cimrRate: pos(o.cimrRate),
      fiscalYear: '2027',
    });
    const trueAnnualNet =
      res.netMonthly * months - pos(o.monthlyCommuteCost) * 12;
    return {
      label: o.label,
      monthlyNet: res.netMonthly,
      trueAnnualNet,
      effectiveMonthlyNet: trueAnnualNet / 12,
    };
  };

  const a = evalOffer(offerA);
  const b = evalOffer(offerB);
  const diff = a.trueAnnualNet - b.trueAnnualNet;
  const winner = Math.abs(diff) < 1 ? 'tie' : diff > 0 ? 'A' : 'B';

  return {
    a,
    b,
    winner,
    annualDifference: Math.abs(diff),
  };
}

export interface MoroccoHoliday {
  id: string;
  date: string;
  nameFr: string;
  nameAr: string;
  type: 'national' | 'religious';
  weekdayFr: string;
  weekdayAr: string;
  bridgeTipFr: string;
  bridgeTipAr: string;
}

export const MOROCCO_HOLIDAYS_2027: MoroccoHoliday[] = [
  {
    id: 'jan1',
    date: '2027-01-01',
    nameFr: 'Nouvel An',
    nameAr: 'رأس السنة الميلادية',
    type: 'national',
    weekdayFr: 'Vendredi',
    weekdayAr: 'الجمعة',
    bridgeTipFr: 'Week-end prolongé naturel de 3 jours (Ven–Dim).',
    bridgeTipAr: 'عطلة نهاية أسبوع طويلة تلقائيا (3 أيام).',
  },
  {
    id: 'jan11',
    date: '2027-01-11',
    nameFr: 'Manifeste de l’Indépendance',
    nameAr: 'ذكرى تقديم وثيقة الاستقلال',
    type: 'national',
    weekdayFr: 'Lundi',
    weekdayAr: 'الإثنين',
    bridgeTipFr: 'Week-end de 3 jours (Sam–Lun) sans poser de congé.',
    bridgeTipAr: 'عطلة 3 أيام (السبت–الإثنين) بدون رصيد.',
  },
  {
    id: 'jan14',
    date: '2027-01-14',
    nameFr: 'Nouvel An Amazigh (Yennayer)',
    nameAr: 'رأس السنة الأمازيغية (إيض يناير)',
    type: 'national',
    weekdayFr: 'Jeudi',
    weekdayAr: 'الخميس',
    bridgeTipFr: 'Posez le Vendredi 15 (1 jour) → 4 jours de repos !',
    bridgeTipAr: 'اطلب الجمعة 15 (يوم واحد) ← 4 أيام راحة!',
  },
  {
    id: 'fitr',
    date: '2027-03-10',
    nameFr: 'Aïd El Fitr (estimé, 2 jours)',
    nameAr: 'عيد الفطر (تقديري، يومان)',
    type: 'religious',
    weekdayFr: 'Mercredi–Jeudi',
    weekdayAr: 'الأربعاء–الخميس',
    bridgeTipFr: 'Posez Vendredi 12 (1 jour) → 5 jours de suite !',
    bridgeTipAr: 'اطلب الجمعة 12 (يوم واحد) ← 5 أيام متواصلة!',
  },
  {
    id: 'may1',
    date: '2027-05-01',
    nameFr: 'Fête du Travail',
    nameAr: 'عيد الشغل',
    type: 'national',
    weekdayFr: 'Samedi',
    weekdayAr: 'السبت',
    bridgeTipFr: 'Tombe un Samedi (pas de pont nécessaire).',
    bridgeTipAr: 'يصادف يوم السبت.',
  },
  {
    id: 'adha',
    date: '2027-05-17',
    nameFr: 'Aïd El Adha (estimé, 2 jours)',
    nameAr: 'عيد الأضحى (تقديري، يومان)',
    type: 'religious',
    weekdayFr: 'Lundi–Mardi',
    weekdayAr: 'الإثنين–الثلاثاء',
    bridgeTipFr: '4 jours naturels (Sam–Mar) ; posez Mer–Ven (3j) → 9 jours !',
    bridgeTipAr: '4 أيام تلقائيا، أو اطلب 3 أيام ← 9 أيام متصلة!',
  },
  {
    id: 'trone',
    date: '2027-07-30',
    nameFr: 'Fête du Trône',
    nameAr: 'عيد العرش',
    type: 'national',
    weekdayFr: 'Vendredi',
    weekdayAr: 'الجمعة',
    bridgeTipFr: 'Week-end prolongé naturel de 3 jours (Ven–Dim).',
    bridgeTipAr: 'عطلة 3 أيام تلقائيا (الجمعة–الأحد).',
  },
  {
    id: 'oued',
    date: '2027-08-14',
    nameFr: 'Oued Ed-Dahab & Mawlid (estimé)',
    nameAr: 'استرجاع وادي الذهب والمولد (تقديري)',
    type: 'national',
    weekdayFr: 'Samedi–Lundi',
    weekdayAr: 'السبت–الإثنين',
    bridgeTipFr: 'Week-end prolongé autour du 14–16 août.',
    bridgeTipAr: 'عطلة نهاية أسبوع ممتدة في منتصف غشت.',
  },
  {
    id: 'aug20',
    date: '2027-08-20',
    nameFr: 'Révolution du Roi et du Peuple / Jeunesse',
    nameAr: 'ثورة الملك والشعب وعيد الشباب',
    type: 'national',
    weekdayFr: 'Ven–Sam',
    weekdayAr: 'الجمعة–السبت',
    bridgeTipFr: 'Week-end de 3 jours (20–22 août).',
    bridgeTipAr: 'عطلة 3 أيام (20–22 غشت).',
  },
  {
    id: 'nov6',
    date: '2027-11-06',
    nameFr: 'Marche Verte',
    nameAr: 'ذكرى المسيرة الخضراء',
    type: 'national',
    weekdayFr: 'Samedi',
    weekdayAr: 'السبت',
    bridgeTipFr: 'Tombe un Samedi.',
    bridgeTipAr: 'يصادف يوم السبت.',
  },
  {
    id: 'nov18',
    date: '2027-11-18',
    nameFr: 'Fête de l’Indépendance',
    nameAr: 'عيد الاستقلال',
    type: 'national',
    weekdayFr: 'Jeudi',
    weekdayAr: 'الخميس',
    bridgeTipFr: 'Posez le Vendredi 19 (1 jour) → 4 jours de repos !',
    bridgeTipAr: 'اطلب الجمعة 19 (يوم واحد) ← 4 أيام راحة!',
  },
];
