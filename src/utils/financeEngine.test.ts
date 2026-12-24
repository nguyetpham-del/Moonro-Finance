import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSensitivityMatrix,
  buildSmaSeries,
  buildValuationCsv,
  calculateDcfValuation,
  calculateFinancialHealth,
  calculateWacc,
  computeChangeMetrics,
  evaluatePriceAlerts,
  formatSignedPercent,
  generateInitialSeries,
  generateNextTick,
  validateConsultationForm,
} from './financeEngine';
import type { DcfInputs, MarketInstrument, PriceAlert } from '../types/finance';

const sampleInstrument: MarketInstrument = {
  symbol: 'VNINDEX',
  name: 'Chỉ số VN-Index',
  category: 'index',
  exchange: 'HOSE',
  unit: 'điểm',
  decimals: 2,
  basePrice: 1285.4,
  volatility: 0.0025,
  drift: 0.4,
  avgVolume: 18500000,
  sectorNote: 'Thước đo toàn thị trường cổ phiếu HOSE',
};

const sampleDcfInputs: DcfInputs = {
  companyName: 'CTCP Sản xuất Minh Phát',
  baseRevenue: 2400,
  revenueGrowthPct: 12,
  ebitdaMarginPct: 18,
  capexAndNwcPct: 6,
  taxRatePct: 20,
  riskFreeRatePct: 2.85,
  equityRiskPremiumPct: 8.5,
  beta: 1.05,
  costOfDebtPct: 7.5,
  debtToCapitalPct: 35,
  terminalGrowthPct: 3.0,
  netDebt: 450,
};

test('generateInitialSeries returns deterministic candles with valid OHLC bounds', () => {
  const s1 = generateInitialSeries(sampleInstrument, 30, 1734680000000, '1P', 1);
  const s2 = generateInitialSeries(sampleInstrument, 30, 1734680000000, '1P', 1);
  assert.equal(s1.length, 30);
  assert.deepEqual(s1, s2);
  for (const c of s1) {
    assert.ok(c.high >= Math.max(c.open, c.close));
    assert.ok(c.low <= Math.min(c.open, c.close));
    assert.ok(c.volume > 0);
  }
});

test('generateNextTick shifts window and links next open to previous close', () => {
  const initial = generateInitialSeries(sampleInstrument, 20, 1734680000000, '1P', 0);
  const prevLast = initial[initial.length - 1];
  const next = generateNextTick(sampleInstrument, initial, 1734680002000, '1P', 0.72);
  assert.equal(next.length, 20);
  assert.equal(next[next.length - 1].open, prevLast.close);
  assert.equal(next[next.length - 1].timestamp, 1734680002000);
});

test('buildSmaSeries computes exact rolling simple moving averages', () => {
  const candles = [10, 20, 30, 40, 50].map((close, idx) => ({
    timestamp: idx * 1000,
    label: `00:0${idx}`,
    open: close,
    high: close,
    low: close,
    close,
    volume: 100,
  }));
  const sma3 = buildSmaSeries(candles, 3);
  assert.deepEqual(sma3, [null, null, 20, 30, 40]);
});

test('computeChangeMetrics returns expected diff, pct, and direction', () => {
  const up = computeChangeMetrics(105, 100);
  assert.equal(up.direction, 'up');
  assert.equal(up.diff, 5);
  assert.equal(up.pct, 5);

  const down = computeChangeMetrics(98, 100);
  assert.equal(down.direction, 'down');
  assert.equal(down.diff, -2);

  const tiny = computeChangeMetrics(25414, 25415);
  assert.equal(tiny.direction, 'flat');
  assert.equal(formatSignedPercent(tiny.pct), '0,00%');
});

test('evaluatePriceAlerts triggers gte and lte alerts once and preserves already triggered', () => {
  const alerts: PriceAlert[] = [
    {
      id: 'a1',
      symbol: 'FPT',
      condition: 'gte',
      targetPrice: 150,
      createdAt: 100,
      triggered: false,
    },
    {
      id: 'a2',
      symbol: 'USDVND',
      condition: 'lte',
      targetPrice: 25300,
      createdAt: 100,
      triggered: false,
    },
    {
      id: 'a3',
      symbol: 'FPT',
      condition: 'gte',
      targetPrice: 140,
      createdAt: 90,
      triggered: true,
      triggeredAt: 95,
      triggeredPrice: 141,
    },
  ];
  const evaluated = evaluatePriceAlerts(alerts, { FPT: 152.5, USDVND: 25400 }, 200);
  assert.equal(evaluated.newlyTriggered.length, 1);
  assert.equal(evaluated.newlyTriggered[0].id, 'a1');
  assert.equal(evaluated.alerts[0].triggered, true);
  assert.equal(evaluated.alerts[1].triggered, false);
  assert.equal(evaluated.alerts[2].triggeredPrice, 141);
});

test('calculateWacc and calculateDcfValuation compute coherent enterprise and equity values', () => {
  const waccRes = calculateWacc(sampleDcfInputs);
  // Ke = 2.85 + 1.05 * 8.5 = 11.775 -> 11.78
  // Kd after tax = 7.5 * 0.8 = 6.0
  // WACC = 0.65 * 11.775 + 0.35 * 6.0 = 9.75375 -> 9.75
  assert.equal(waccRes.costOfEquityPct, 11.78);
  assert.equal(waccRes.afterTaxCostOfDebtPct, 6.0);
  assert.equal(waccRes.waccPct, 9.75);

  const dcf = calculateDcfValuation(sampleDcfInputs);
  assert.equal(dcf.valid, true);
  assert.equal(dcf.rows.length, 5);
  assert.ok(dcf.enterpriseValue > dcf.sumPvFcff);
  assert.equal(Math.round((dcf.enterpriseValue - sampleDcfInputs.netDebt) * 10) / 10, dcf.equityValue);

  const matrix = buildSensitivityMatrix(sampleDcfInputs);
  assert.equal(matrix.waccSteps.length, 5);
  assert.equal(matrix.growthSteps.length, 3);
  assert.ok(matrix.values[0][2]! > matrix.values[4][0]!);
});

test('calculateDcfValuation rejects invalid wacc <= terminal growth', () => {
  const bad = calculateDcfValuation({ ...sampleDcfInputs, terminalGrowthPct: 12 });
  assert.equal(bad.valid, false);
  assert.ok(bad.errorMessage && bad.errorMessage.includes('WACC'));
});

test('calculateFinancialHealth computes liquidity, coverage, DSCR, and CCC correctly', () => {
  const res = calculateFinancialHealth({
    currentAssets: 600,
    inventory: 150,
    currentLiabilities: 300,
    ebit: 220,
    interestExpense: 55,
    principalDue: 80,
    depreciation: 50,
    dso: 40,
    dio: 35,
    dpo: 35,
  });
  assert.equal(res.currentRatio.value, 2.0);
  assert.equal(res.currentRatio.status, 'good');
  assert.equal(res.quickRatio.value, 1.5);
  assert.equal(res.interestCoverage.value, 4.0);
  assert.equal(res.dscr.value, 2.0);
  assert.equal(res.cashConversionCycle.value, 40);
  assert.equal(res.cashConversionCycle.status, 'good');
});

test('buildValuationCsv includes summary headers and all 5 forecast rows', () => {
  const dcf = calculateDcfValuation(sampleDcfInputs);
  const csv = buildValuationCsv(sampleDcfInputs, dcf);
  assert.ok(csv.includes('CTCP Sản xuất Minh Phát'));
  assert.ok(csv.includes('Năm 1'));
  assert.ok(csv.includes('Năm 5'));
});

test('validateConsultationForm catches empty or malformed fields', () => {
  const emptyErrors = validateConsultationForm({
    fullName: '',
    companyName: '',
    email: 'invalid-email',
    phone: '123',
    service: 'Tư vấn M&A',
    revenueTier: '500 – 2.000 tỷ',
    message: 'ngắn',
  });
  assert.ok(emptyErrors.fullName);
  assert.ok(emptyErrors.companyName);
  assert.ok(emptyErrors.email);
  assert.ok(emptyErrors.phone);
  assert.ok(emptyErrors.message);

  const okErrors = validateConsultationForm({
    fullName: 'Nguyễn Minh Anh',
    companyName: 'Công ty Cổ phần Hải An',
    email: 'minhanh@haian.vn',
    phone: '0901234567',
    service: 'Tư vấn M&A',
    revenueTier: '500 – 2.000 tỷ',
    message: 'Cần tư vấn tái cấu trúc vốn lưu động và phát hành trái phiếu riêng lẻ.',
  });
  assert.deepEqual(okErrors, {});
});
