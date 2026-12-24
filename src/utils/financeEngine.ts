import type {
  CandlePoint,
  ConsultationFormData,
  ConsultationValidationErrors,
  DcfInputs,
  DcfResult,
  DcfYearRow,
  LiquidityInputs,
  LiquidityResult,
  MarketInstrument,
  PriceAlert,
  TimeframeKey,
} from '../types/finance';

export const TIMEFRAME_STEP_MS: Record<TimeframeKey, number> = {
  '1P': 60_000,
  '5P': 300_000,
  '15P': 900_000,
  '1G': 3_600_000,
  '1N': 86_400_000,
};

export function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

export function roundToDecimals(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

export function formatTimeLabel(timestamp: number, timeframe: TimeframeKey = '1P'): string {
  const date = new Date(timestamp);
  if (timeframe === '1N') {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    return `${day}/${month}`;
  }
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  if (timeframe === '1P') {
    const ss = String(date.getSeconds()).padStart(2, '0');
    return `${hh}:${mm}:${ss}`;
  }
  return `${hh}:${mm}`;
}

export function formatNumber(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return '—';
  return new Intl.NumberFormat('vi-VN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatSignedPercent(pct: number): string {
  if (!Number.isFinite(pct) || Math.abs(pct) < 0.005) return '0,00%';
  const sign = pct > 0 ? '+' : '';
  return `${sign}${formatNumber(pct, 2)}%`;
}

export function formatCompactVolume(vol: number): string {
  if (!Number.isFinite(vol) || vol <= 0) return '0';
  if (vol >= 1_000_000_000) return `${formatNumber(vol / 1_000_000_000, 2)} tỷ`;
  if (vol >= 1_000_000) return `${formatNumber(vol / 1_000_000, 2)} tr`;
  if (vol >= 1_000) return `${formatNumber(vol / 1_000, 1)} k`;
  return formatNumber(vol, 0);
}

export function formatBillionVnd(value: number): string {
  if (!Number.isFinite(value)) return '—';
  if (Math.abs(value) >= 1_000_000) {
    return `${formatNumber(value / 1_000_000, 2)} triệu tỷ`;
  }
  return `${formatNumber(value, 1)} tỷ`;
}

export function computeChangeMetrics(lastPrice: number, prevClose: number): {
  diff: number;
  pct: number;
  direction: 'up' | 'down' | 'flat';
} {
  const diff = lastPrice - prevClose;
  const pct = prevClose !== 0 ? (diff / prevClose) * 100 : 0;
  const direction = pct >= 0.005 ? 'up' : pct <= -0.005 ? 'down' : 'flat';
  return { diff, pct, direction };
}

export function generateInitialSeries(
  instrument: MarketInstrument,
  pointCount: number,
  endTimestamp: number,
  timeframe: TimeframeKey = '1P',
  seedOffset = 0,
): CandlePoint[] {
  const stepMs = TIMEFRAME_STEP_MS[timeframe];
  const volatilityScale =
    timeframe === '1P'
      ? 0.45
      : timeframe === '5P'
        ? 0.85
        : timeframe === '15P'
          ? 1.25
          : timeframe === '1G'
            ? 2.1
            : 3.4;

  let seed = 2166136261;
  const key = `${instrument.symbol}-${timeframe}-${seedOffset}`;
  for (let i = 0; i < key.length; i += 1) {
    seed ^= key.charCodeAt(i);
    seed = Math.imul(seed, 16777619);
  }
  const rng = createSeededRng(seed);

  const series: CandlePoint[] = [];
  let price = instrument.basePrice * (1 - 0.004 * (rng() - 0.35));

  for (let i = pointCount - 1; i >= 0; i -= 1) {
    const timestamp = endTimestamp - i * stepMs;
    const open = roundToDecimals(price, instrument.decimals);
    const shock = (rng() - 0.49) * 2 * instrument.volatility * volatilityScale;
    const closeRaw = Math.max(
      instrument.basePrice * 0.65,
      open * (1 + shock + instrument.drift * 0.0002),
    );
    const close = roundToDecimals(closeRaw, instrument.decimals);
    const wickSpread = Math.abs(close - open) + open * instrument.volatility * volatilityScale * rng() * 0.65;
    const high = roundToDecimals(Math.max(open, close) + wickSpread * 0.5, instrument.decimals);
    const low = roundToDecimals(
      Math.max(instrument.basePrice * 0.5, Math.min(open, close) - wickSpread * 0.5),
      instrument.decimals,
    );
    const volume = Math.max(
      1,
      Math.round(instrument.avgVolume * (0.55 + rng() * 1.15) * (1 + Math.abs(shock) * 40)),
    );

    series.push({
      timestamp,
      label: formatTimeLabel(timestamp, timeframe),
      open,
      high,
      low,
      close,
      volume,
    });
    price = close;
  }

  return series;
}

export function generateNextTick(
  instrument: MarketInstrument,
  series: CandlePoint[],
  nowTimestamp: number,
  timeframe: TimeframeKey = '1P',
  randomValue?: number,
): CandlePoint[] {
  if (series.length === 0) return series;
  const r1 = randomValue !== undefined ? randomValue : Math.random();
  const r2 = randomValue !== undefined ? ((randomValue * 7.3) % 1) : Math.random();

  const last = series[series.length - 1];
  const open = last.close;
  // Mild mean reversion toward basePrice keeps simulated live prices realistic over long sessions
  const reversion = (instrument.basePrice - open) / instrument.basePrice * 0.015;
  const stepVol = instrument.volatility * 0.55;
  const pctMove = (r1 - 0.5) * 2 * stepVol + reversion;
  const closeRaw = Math.max(instrument.basePrice * 0.65, open * (1 + pctMove));
  const close = roundToDecimals(closeRaw, instrument.decimals);

  const wickBase = Math.max(Math.abs(close - open) * 0.6, open * stepVol * 0.35 * r2);
  const high = roundToDecimals(Math.max(open, close) + wickBase, instrument.decimals);
  const low = roundToDecimals(Math.min(open, close) - wickBase * 0.9, instrument.decimals);
  const volume = Math.max(
    1,
    Math.round(instrument.avgVolume * (0.45 + r2 * 1.1) * (1 + Math.abs(pctMove) * 90)),
  );

  const nextPoint: CandlePoint = {
    timestamp: nowTimestamp,
    label: formatTimeLabel(nowTimestamp, timeframe),
    open,
    high,
    low,
    close,
    volume,
  };

  return [...series.slice(1), nextPoint];
}

export function buildSmaSeries(series: CandlePoint[], period: number): Array<number | null> {
  if (period <= 0) return series.map(() => null);
  const result: Array<number | null> = [];
  let rollingSum = 0;

  for (let i = 0; i < series.length; i += 1) {
    rollingSum += series[i].close;
    if (i >= period) {
      rollingSum -= series[i - period].close;
    }
    if (i >= period - 1) {
      result.push(rollingSum / period);
    } else {
      result.push(null);
    }
  }
  return result;
}

export function evaluatePriceAlerts(
  alerts: PriceAlert[],
  latestPrices: Record<string, number>,
  nowTimestamp: number,
): { alerts: PriceAlert[]; newlyTriggered: PriceAlert[] } {
  const newlyTriggered: PriceAlert[] = [];

  const updated = alerts.map((alert) => {
    if (alert.triggered) return alert;
    const price = latestPrices[alert.symbol];
    if (price === undefined || !Number.isFinite(price)) return alert;

    const hit =
      alert.condition === 'gte' ? price >= alert.targetPrice : price <= alert.targetPrice;

    if (!hit) return alert;

    const next: PriceAlert = {
      ...alert,
      triggered: true,
      triggeredAt: nowTimestamp,
      triggeredPrice: price,
    };
    newlyTriggered.push(next);
    return next;
  });

  return { alerts: updated, newlyTriggered };
}

export function calculateWacc(inputs: Pick<
  DcfInputs,
  'riskFreeRatePct' | 'equityRiskPremiumPct' | 'beta' | 'costOfDebtPct' | 'taxRatePct' | 'debtToCapitalPct'
>): { costOfEquityPct: number; afterTaxCostOfDebtPct: number; waccPct: number } {
  const debtWeight = Math.min(Math.max(inputs.debtToCapitalPct, 0), 95) / 100;
  const equityWeight = 1 - debtWeight;
  const costOfEquityPct = inputs.riskFreeRatePct + inputs.beta * inputs.equityRiskPremiumPct;
  const taxRate = Math.min(Math.max(inputs.taxRatePct, 0), 60) / 100;
  const afterTaxCostOfDebtPct = inputs.costOfDebtPct * (1 - taxRate);
  const waccPct = equityWeight * costOfEquityPct + debtWeight * afterTaxCostOfDebtPct;

  return {
    costOfEquityPct: roundToDecimals(costOfEquityPct, 2),
    afterTaxCostOfDebtPct: roundToDecimals(afterTaxCostOfDebtPct, 2),
    waccPct: roundToDecimals(waccPct, 2),
  };
}

export function calculateDcfValuation(inputs: DcfInputs): DcfResult {
  const { costOfEquityPct, afterTaxCostOfDebtPct, waccPct } = calculateWacc(inputs);
  const wacc = waccPct / 100;
  const g = inputs.terminalGrowthPct / 100;
  const growth = inputs.revenueGrowthPct / 100;
  const margin = inputs.ebitdaMarginPct / 100;
  const reinvest = inputs.capexAndNwcPct / 100;
  const tax = Math.min(Math.max(inputs.taxRatePct, 0), 60) / 100;

  if (inputs.baseRevenue <= 0) {
    return {
      costOfEquityPct,
      afterTaxCostOfDebtPct,
      waccPct,
      valid: false,
      errorMessage: 'Doanh thu cơ sở phải lớn hơn 0.',
      rows: [],
      sumPvFcff: 0,
      terminalValue: 0,
      pvTerminalValue: 0,
      enterpriseValue: 0,
      equityValue: 0,
      evToEbitda: 0,
    };
  }

  if (wacc <= g) {
    return {
      costOfEquityPct,
      afterTaxCostOfDebtPct,
      waccPct,
      valid: false,
      errorMessage: 'WACC phải lớn hơn tốc độ tăng trưởng dài hạn (g) để mô hình hội tụ.',
      rows: [],
      sumPvFcff: 0,
      terminalValue: 0,
      pvTerminalValue: 0,
      enterpriseValue: 0,
      equityValue: 0,
      evToEbitda: 0,
    };
  }

  const rows: DcfYearRow[] = [];
  let revenue = inputs.baseRevenue;
  let sumPvFcff = 0;

  for (let year = 1; year <= 5; year += 1) {
    revenue *= 1 + growth;
    const ebitda = revenue * margin;
    const nopat = ebitda * (1 - tax);
    const fcff = nopat - revenue * reinvest;
    const discountFactor = 1 / Math.pow(1 + wacc, year);
    const presentValue = fcff * discountFactor;
    sumPvFcff += presentValue;

    rows.push({
      year,
      revenue: roundToDecimals(revenue, 1),
      ebitda: roundToDecimals(ebitda, 1),
      nopat: roundToDecimals(nopat, 1),
      fcff: roundToDecimals(fcff, 1),
      discountFactor: roundToDecimals(discountFactor, 4),
      presentValue: roundToDecimals(presentValue, 1),
    });
  }

  const finalFcff = rows[rows.length - 1].fcff;
  const terminalValue = (finalFcff * (1 + g)) / (wacc - g);
  const pvTerminalValue = terminalValue / Math.pow(1 + wacc, 5);
  const enterpriseValue = sumPvFcff + pvTerminalValue;
  const equityValue = enterpriseValue - inputs.netDebt;
  const baseEbitda = inputs.baseRevenue * margin;
  const evToEbitda = baseEbitda > 0 ? enterpriseValue / baseEbitda : 0;

  return {
    costOfEquityPct,
    afterTaxCostOfDebtPct,
    waccPct,
    valid: true,
    rows,
    sumPvFcff: roundToDecimals(sumPvFcff, 1),
    terminalValue: roundToDecimals(terminalValue, 1),
    pvTerminalValue: roundToDecimals(pvTerminalValue, 1),
    enterpriseValue: roundToDecimals(enterpriseValue, 1),
    equityValue: roundToDecimals(equityValue, 1),
    evToEbitda: roundToDecimals(evToEbitda, 2),
  };
}

export function buildSensitivityMatrix(inputs: DcfInputs): {
  waccSteps: number[];
  growthSteps: number[];
  values: Array<Array<number | null>>;
} {
  const { waccPct } = calculateWacc(inputs);
  const waccSteps = [-1.0, -0.5, 0, 0.5, 1.0].map((d) => roundToDecimals(waccPct + d, 2));
  const growthSteps = [-0.5, 0, 0.5].map((d) => roundToDecimals(inputs.terminalGrowthPct + d, 2));

  const values = waccSteps.map((wPct) =>
    growthSteps.map((gPct) => {
      const w = wPct / 100;
      const g = gPct / 100;
      if (w <= g || inputs.baseRevenue <= 0) return null;

      let rev = inputs.baseRevenue;
      let sumPv = 0;
      let finalFcff = 0;
      const margin = inputs.ebitdaMarginPct / 100;
      const tax = Math.min(Math.max(inputs.taxRatePct, 0), 60) / 100;
      const reinvest = inputs.capexAndNwcPct / 100;
      const revG = inputs.revenueGrowthPct / 100;

      for (let yr = 1; yr <= 5; yr += 1) {
        rev *= 1 + revG;
        const fcff = rev * margin * (1 - tax) - rev * reinvest;
        sumPv += fcff / Math.pow(1 + w, yr);
        finalFcff = fcff;
      }
      const tv = (finalFcff * (1 + g)) / (w - g);
      return roundToDecimals(sumPv + tv / Math.pow(1 + w, 5), 0);
    }),
  );

  return { waccSteps, growthSteps, values };
}

export function calculateFinancialHealth(inputs: LiquidityInputs): LiquidityResult {
  const currentRatioVal =
    inputs.currentLiabilities > 0 ? inputs.currentAssets / inputs.currentLiabilities : null;
  const quickRatioVal =
    inputs.currentLiabilities > 0
      ? (inputs.currentAssets - inputs.inventory) / inputs.currentLiabilities
      : null;
  const interestCoverageVal =
    inputs.interestExpense > 0 ? inputs.ebit / inputs.interestExpense : null;
  const debtService = inputs.interestExpense + inputs.principalDue;
  const dscrVal = debtService > 0 ? (inputs.ebit + inputs.depreciation) / debtService : null;
  const cccVal = inputs.dso + inputs.dio - inputs.dpo;

  return {
    currentRatio: {
      label: 'Hệ số thanh toán hiện hành',
      value: currentRatioVal !== null ? roundToDecimals(currentRatioVal, 2) : null,
      unit: 'lần',
      status:
        currentRatioVal === null
          ? 'watch'
          : currentRatioVal >= 1.5
            ? 'good'
            : currentRatioVal >= 1.0
              ? 'watch'
              : 'risk',
      statusText:
        currentRatioVal === null
          ? 'Thiếu dữ liệu nợ ngắn hạn'
          : currentRatioVal >= 1.5
            ? 'An toàn thanh khoản'
            : currentRatioVal >= 1.0
              ? 'Cần theo dõi vốn lưu động'
              : 'Rủi ro thanh khoản ngắn hạn',
      benchmark: 'Chuẩn khuyến nghị ≥ 1,50 lần',
    },
    quickRatio: {
      label: 'Hệ số thanh toán nhanh',
      value: quickRatioVal !== null ? roundToDecimals(quickRatioVal, 2) : null,
      unit: 'lần',
      status:
        quickRatioVal === null
          ? 'watch'
          : quickRatioVal >= 1.0
            ? 'good'
            : quickRatioVal >= 0.7
              ? 'watch'
              : 'risk',
      statusText:
        quickRatioVal === null
          ? 'Thiếu dữ liệu nợ ngắn hạn'
          : quickRatioVal >= 1.0
            ? 'Đệm tiền mặt tốt'
            : quickRatioVal >= 0.7
              ? 'Phụ thuộc hàng tồn kho'
              : 'Áp lực chi trả tức thời',
      benchmark: 'Chuẩn khuyến nghị ≥ 1,00 lần',
    },
    interestCoverage: {
      label: 'Khả năng thanh toán lãi vay',
      value: interestCoverageVal !== null ? roundToDecimals(interestCoverageVal, 2) : null,
      unit: 'lần',
      status:
        interestCoverageVal === null
          ? 'watch'
          : interestCoverageVal >= 3.0
            ? 'good'
            : interestCoverageVal >= 1.5
              ? 'watch'
              : 'risk',
      statusText:
        interestCoverageVal === null
          ? 'Không có chi phí lãi vay'
          : interestCoverageVal >= 3.0
            ? 'Năng lực trả lãi vững vàng'
            : interestCoverageVal >= 1.5
              ? 'Biên an toàn trung bình'
              : 'Cảnh báo gánh nặng lãi vay',
      benchmark: 'Chuẩn khuyến nghị ≥ 3,00 lần',
    },
    dscr: {
      label: 'Hệ số bao phủ nợ (DSCR)',
      value: dscrVal !== null ? roundToDecimals(dscrVal, 2) : null,
      unit: 'lần',
      status:
        dscrVal === null
          ? 'watch'
          : dscrVal >= 1.35
            ? 'good'
            : dscrVal >= 1.05
              ? 'watch'
              : 'risk',
      statusText:
        dscrVal === null
          ? 'Chưa ghi nhận nghĩa vụ nợ'
          : dscrVal >= 1.35
            ? 'Đạt chuẩn tín dụng ngân hàng'
            : dscrVal >= 1.05
              ? 'Dư địa trả nợ gốc mỏng'
              : 'Cần tái cơ cấu kỳ hạn nợ',
      benchmark: 'Chuẩn vay doanh nghiệp ≥ 1,35 lần',
    },
    cashConversionCycle: {
      label: 'Chu kỳ chuyển đổi tiền mặt (CCC)',
      value: roundToDecimals(cccVal, 0),
      unit: 'ngày',
      status: cccVal <= 45 ? 'good' : cccVal <= 85 ? 'watch' : 'risk',
      statusText:
        cccVal <= 45
          ? 'Vòng quay tiền mặt hiệu quả'
          : cccVal <= 85
            ? 'Trung bình ngành sản xuất'
            : 'Vốn bị ứ đọng dài ngày',
      benchmark: 'Mục tiêu tối ưu ≤ 45 ngày',
    },
  };
}

export function buildValuationCsv(inputs: DcfInputs, result: DcfResult): string {
  const escape = (val: string | number) => `"${String(val).replace(/"/g, '""')}"`;
  const lines: string[] = [
    ['Chỉ tiêu', 'Giá trị', 'Đơn vị'].map(escape).join(','),
    ['Doanh nghiệp', inputs.companyName || 'Doanh nghiệp mẫu', ''].map(escape).join(','),
    ['WACC', result.waccPct, '%'].map(escape).join(','),
    ['Chi phí vốn chủ sở hữu (Ke)', result.costOfEquityPct, '%'].map(escape).join(','),
    ['Chi phí nợ sau thuế (Kd)', result.afterTaxCostOfDebtPct, '%'].map(escape).join(','),
    ['Giá trị doanh nghiệp (EV)', result.enterpriseValue, 'Tỷ VND'].map(escape).join(','),
    ['Giá trị vốn chủ sở hữu', result.equityValue, 'Tỷ VND'].map(escape).join(','),
    ['Bội số EV/EBITDA', result.evToEbitda, 'x'].map(escape).join(','),
    '',
    ['Năm', 'Doanh thu', 'EBITDA', 'NOPAT', 'FCFF', 'Hệ số chiết khấu', 'Hiện giá (PV)'].map(escape).join(','),
  ];

  for (const row of result.rows) {
    lines.push(
      [
        `Năm ${row.year}`,
        row.revenue,
        row.ebitda,
        row.nopat,
        row.fcff,
        row.discountFactor,
        row.presentValue,
      ]
        .map(escape)
        .join(','),
    );
  }

  return lines.join('\n');
}

export function validateConsultationForm(
  form: ConsultationFormData,
): ConsultationValidationErrors {
  const errors: ConsultationValidationErrors = {};
  if (!form.fullName.trim()) {
    errors.fullName = 'Vui lòng nhập họ và tên người liên hệ.';
  }
  if (!form.companyName.trim()) {
    errors.companyName = 'Vui lòng nhập tên doanh nghiệp.';
  }
  const emailTrimmed = form.email.trim();
  if (!emailTrimmed) {
    errors.email = 'Vui lòng nhập email doanh nghiệp.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) {
    errors.email = 'Địa chỉ email chưa đúng định dạng.';
  }
  const digitsOnly = form.phone.replace(/[^\d]/g, '');
  if (!form.phone.trim()) {
    errors.phone = 'Vui lòng nhập số điện thoại liên hệ.';
  } else if (digitsOnly.length < 9 || digitsOnly.length > 12) {
    errors.phone = 'Số điện thoại cần có từ 9 đến 12 chữ số.';
  }
  if (form.message.trim().length < 10) {
    errors.message = 'Vui lòng mô tả ngắn nhu cầu tư vấn (tối thiểu 10 ký tự).';
  }
  return errors;
}
