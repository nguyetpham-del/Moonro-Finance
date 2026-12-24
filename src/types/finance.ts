export type AssetCategory = 'index' | 'stock' | 'fx' | 'bond';

export type TimeframeKey = '1P' | '5P' | '15P' | '1G' | '1N';

export type ChartMode = 'area' | 'candle';

export interface CandlePoint {
  timestamp: number;
  label: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface MarketInstrument {
  symbol: string;
  name: string;
  category: AssetCategory;
  exchange: string;
  unit: string;
  decimals: number;
  basePrice: number;
  volatility: number;
  drift: number;
  avgVolume: number;
  sectorNote: string;
  marketCapOrSize?: string;
}

export interface LiveInstrumentState {
  instrument: MarketInstrument;
  series: CandlePoint[];
  lastPrice: number;
  prevClose: number;
  dayHigh: number;
  dayLow: number;
  totalVolume: number;
  lastDirection: 'up' | 'down' | 'flat';
}

export interface PriceAlert {
  id: string;
  symbol: string;
  condition: 'gte' | 'lte';
  targetPrice: number;
  createdAt: number;
  triggered: boolean;
  triggeredAt?: number;
  triggeredPrice?: number;
}

export interface DcfInputs {
  companyName: string;
  baseRevenue: number; // tỷ VND
  revenueGrowthPct: number; // % mỗi năm
  ebitdaMarginPct: number; // %
  capexAndNwcPct: number; // % doanh thu
  taxRatePct: number; // %
  riskFreeRatePct: number; // %
  equityRiskPremiumPct: number; // %
  beta: number;
  costOfDebtPct: number; // % trước thuế
  debtToCapitalPct: number; // %
  terminalGrowthPct: number; // %
  netDebt: number; // tỷ VND
}

export interface DcfYearRow {
  year: number;
  revenue: number;
  ebitda: number;
  nopat: number;
  fcff: number;
  discountFactor: number;
  presentValue: number;
}

export interface DcfResult {
  costOfEquityPct: number;
  afterTaxCostOfDebtPct: number;
  waccPct: number;
  valid: boolean;
  errorMessage?: string;
  rows: DcfYearRow[];
  sumPvFcff: number;
  terminalValue: number;
  pvTerminalValue: number;
  enterpriseValue: number;
  equityValue: number;
  evToEbitda: number;
}

export interface LiquidityInputs {
  currentAssets: number; // tỷ VND
  inventory: number; // tỷ VND
  currentLiabilities: number; // tỷ VND
  ebit: number; // tỷ VND
  interestExpense: number; // tỷ VND
  principalDue: number; // tỷ VND
  depreciation: number; // tỷ VND
  dso: number; // ngày
  dio: number; // ngày
  dpo: number; // ngày
}

export interface HealthMetric {
  label: string;
  value: number | null;
  unit: string;
  status: 'good' | 'watch' | 'risk';
  statusText: string;
  benchmark: string;
}

export interface LiquidityResult {
  currentRatio: HealthMetric;
  quickRatio: HealthMetric;
  interestCoverage: HealthMetric;
  dscr: HealthMetric;
  cashConversionCycle: HealthMetric;
}

export interface SavedScenario {
  id: string;
  savedAt: number;
  inputs: DcfInputs;
  enterpriseValue: number;
  equityValue: number;
  waccPct: number;
}

export interface ResearchReport {
  id: string;
  title: string;
  category: 'Vĩ mô & Lãi suất' | 'Trái phiếu' | 'M&A' | 'Quản trị vốn';
  publishedDate: string;
  readTime: string;
  author: string;
  role: string;
  summary: string;
  keyTakeaways: string[];
  body: string[];
}

export interface ConsultationFormData {
  fullName: string;
  companyName: string;
  email: string;
  phone: string;
  service: string;
  revenueTier: string;
  message: string;
}

export interface ConsultationValidationErrors {
  fullName?: string;
  companyName?: string;
  email?: string;
  phone?: string;
  message?: string;
}

export interface SubmittedConsultation extends ConsultationFormData {
  referenceCode: string;
  submittedAt: number;
}
