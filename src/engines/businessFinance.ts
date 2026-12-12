import { calculateBrutToNet } from './moroccanPayroll';

export interface InvoiceLineInput {
  id: string;
  description: string;
  quantity: number;
  unitPriceHt: number;
}

export interface InvoiceTotals {
  subtotalHt: number;
  tvaAmount: number;
  timbreAmount: number;
  totalTtc: number;
}

function pos(v: number | undefined): number {
  return v !== undefined && Number.isFinite(v) ? Math.max(0, v) : 0;
}

export function calculateInvoiceTotals(params: {
  items: InvoiceLineInput[];
  tvaRatePercent: number;
  cashPaymentTimbre: boolean;
}): InvoiceTotals {
  const subtotalHt = params.items.reduce(
    (sum, item) => sum + pos(item.quantity) * pos(item.unitPriceHt),
    0
  );
  const tvaAmount = subtotalHt * (pos(params.tvaRatePercent) / 100);
  const ttcBeforeTimbre = subtotalHt + tvaAmount;
  const timbreAmount = params.cashPaymentTimbre
    ? ttcBeforeTimbre * 0.0025
    : 0;
  const totalTtc = ttcBeforeTimbre + timbreAmount;

  return {
    subtotalHt,
    tvaAmount,
    timbreAmount,
    totalTtc,
  };
}

export interface EcommerceCodInput {
  sellingPrice: number;
  productCost: number;
  packagingCost: number;
  deliveryFee: number;
  adCpa: number;
  confirmationRatePercent: number;
  deliveryRatePercent: number;
  monthlyLeads: number;
}

export interface EcommerceCodResult {
  confirmedOrders: number;
  deliveredOrders: number;
  totalRevenue: number;
  totalAdSpend: number;
  totalProductAndPack: number;
  totalDeliveryFees: number;
  netProfitMonthly: number;
  profitPerDeliveredOrder: number;
  netMarginPercent: number;
  breakEvenDeliveryRate: number;
}

export function calculateEcommerceCod(
  input: EcommerceCodInput
): EcommerceCodResult {
  const leads = pos(input.monthlyLeads);
  const confirmRate = Math.min(100, pos(input.confirmationRatePercent)) / 100;
  const deliveryRate = Math.min(100, pos(input.deliveryRatePercent)) / 100;

  const confirmedOrders = leads * confirmRate;
  const deliveredOrders = confirmedOrders * deliveryRate;

  const totalRevenue = deliveredOrders * pos(input.sellingPrice);
  const totalAdSpend = leads * pos(input.adCpa);
  const totalProductAndPack =
    deliveredOrders * (pos(input.productCost) + pos(input.packagingCost));
  const totalDeliveryFees = deliveredOrders * pos(input.deliveryFee);

  const netProfitMonthly =
    totalRevenue - totalAdSpend - totalProductAndPack - totalDeliveryFees;
  const profitPerDeliveredOrder =
    deliveredOrders > 0 ? netProfitMonthly / deliveredOrders : 0;
  const netMarginPercent =
    totalRevenue > 0 ? (netProfitMonthly / totalRevenue) * 100 : 0;

  const unitContribution =
    pos(input.sellingPrice) -
    pos(input.productCost) -
    pos(input.packagingCost) -
    pos(input.deliveryFee);
  const breakEvenDeliveryRate =
    confirmedOrders > 0 && unitContribution > 0
      ? Math.min(
          100,
          (totalAdSpend / (confirmedOrders * unitContribution)) * 100
        )
      : 100;

  return {
    confirmedOrders,
    deliveredOrders,
    totalRevenue,
    totalAdSpend,
    totalProductAndPack,
    totalDeliveryFees,
    netProfitMonthly,
    profitPerDeliveredOrder,
    netMarginPercent,
    breakEvenDeliveryRate,
  };
}

export interface FounderCompensationResult {
  annualCompanyEnvelope: number;
  salaryGrossMonthly: number;
  salaryNetAnnual: number;
  salaryTotalTaxesAndCharges: number;
  dividendIsTax: number;
  dividendTpaTax: number;
  dividendNetAnnual: number;
  recommended: 'salary' | 'dividends';
  annualAdvantage: number;
}

export function compareFounderCompensation(params: {
  annualCompanyEnvelope: number;
  cimrEnabled: boolean;
  cimrRate: number;
  isRatePercent?: number;
  dividendTaxRatePercent?: number;
}): FounderCompensationResult {
  const envelope = pos(params.annualCompanyEnvelope);
  const targetMonthlyCost = envelope / 12;

  // Binary search gross salary whose employer total cost matches envelope/12
  let low = 0;
  let high = Math.max(1000, targetMonthlyCost);
  for (let i = 0; i < 60; i++) {
    const mid = (low + high) / 2;
    const b = calculateBrutToNet({
      baseSalary: mid,
      cimrEnabled: params.cimrEnabled,
      cimrRate: params.cimrRate,
      fiscalYear: '2027',
    });
    if (b.totalEmployerCostMonthly < targetMonthlyCost) {
      low = mid;
    } else {
      high = mid;
    }
  }
  const salaryRes = calculateBrutToNet({
    baseSalary: (low + high) / 2,
    cimrEnabled: params.cimrEnabled,
    cimrRate: params.cimrRate,
    fiscalYear: '2027',
  });
  const salaryNetAnnual = salaryRes.netAnnual;
  const salaryTotalTaxesAndCharges = Math.max(0, envelope - salaryNetAnnual);

  const isRate = pos(params.isRatePercent ?? 20) / 100;
  const divTaxRate = pos(params.dividendTaxRatePercent ?? 10) / 100;

  const dividendIsTax = envelope * isRate;
  const distributable = Math.max(0, envelope - dividendIsTax);
  const dividendTpaTax = distributable * divTaxRate;
  const dividendNetAnnual = Math.max(0, distributable - dividendTpaTax);

  const diff = salaryNetAnnual - dividendNetAnnual;
  const recommended = diff >= 0 ? 'salary' : 'dividends';

  return {
    annualCompanyEnvelope: envelope,
    salaryGrossMonthly: salaryRes.baseSalaryMonthly,
    salaryNetAnnual,
    salaryTotalTaxesAndCharges,
    dividendIsTax,
    dividendTpaTax,
    dividendNetAnnual,
    recommended,
    annualAdvantage: Math.abs(diff),
  };
}
