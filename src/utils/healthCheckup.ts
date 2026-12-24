import type { FinancialStatementsBundle } from '../types/accounting';

export type HealthStatus = 'good' | 'watch' | 'risk';

export const HEALTH_STATUS_LABELS: Record<HealthStatus, string> = {
  good: 'Đạt chuẩn',
  watch: 'Cần theo dõi',
  risk: 'Cảnh báo',
};

export interface HealthMetricRow {
  label: string;
  valueText: string;
  benchmarkText: string;
  formulaNote: string;
}

export interface HealthPillarResult {
  id: 'liquidity' | 'leverage' | 'coverage' | 'profitability' | 'cash_quality';
  title: string;
  source: string;
  status: HealthStatus;
  statusLabel: string;
  headlineMetric: string;
  headlineLabel: string;
  benchmark: string;
  metrics: HealthMetricRow[];
  recommendation: string;
}

export interface FinancialHealthReport {
  pillars: HealthPillarResult[];
  counts: {
    good: number;
    watch: number;
    risk: number;
  };
  overallStatus: HealthStatus;
  overallLabel: string;
  summaryNote: string;
  priorityActions: string[];
  dataBalanced: boolean;
}

export interface CheckupPackage {
  id: string;
  code: string;
  name: string;
  tagline: string;
  turnaround: string;
  dataScope: string;
  feeReference: string;
  highlighted?: boolean;
  deliverables: string[];
  idealFor: string;
  servicePreset: string;
  ctaLabel: string;
}

export const HEALTH_CHECKUP_SERVICE_LABEL = 'Gói khám sức khỏe tài chính doanh nghiệp';
export const ACCOUNTING_SERVICE_LABEL = 'Kế toán tài chính & Báo cáo tài chính';

export const CHECKUP_PACKAGES: CheckupPackage[] = [
  {
    id: 'rapid',
    code: 'GÓI 01',
    name: 'Khám nhanh định kỳ',
    tagline: 'Rà soát 5 nhóm chỉ số sức khỏe trọng yếu trên bộ BCTC kỳ gần nhất.',
    turnaround: '5 ngày làm việc',
    dataScope: '1 năm / 4 quý gần nhất',
    feeReference: 'Từ 28 triệu VND',
    deliverables: [
      'Báo cáo chẩn đoán 5 trụ cột: thanh khoản, đòn bẩy, trả lãi, sinh lời, dòng tiền',
      'Đối chiếu sai lệch bảng CĐKT (B01-DN), KQKD (B02-DN) và LCTT (B03-DN)',
      'Danh sách 5 điểm nghẽn ưu tiên xử lý kèm buổi trao đổi trực tiếp 90 phút',
    ],
    idealFor: 'Chủ doanh nghiệp và kế toán trưởng rà soát định kỳ cuối quý hoặc trước họp HĐQT.',
    servicePreset: HEALTH_CHECKUP_SERVICE_LABEL,
    ctaLabel: 'Đăng ký Khám nhanh',
  },
  {
    id: 'cfo-deep',
    code: 'GÓI 02 · ĐỀ XUẤT',
    name: 'Chẩn đoán chuyên sâu CFO',
    tagline: 'Đánh giá toàn diện kế toán tài chính, dòng tiền 13 tuần và sức chịu đựng nợ.',
    turnaround: '10–14 ngày làm việc',
    dataScope: '3 năm BCTC + Sổ chi tiết',
    feeReference: 'Từ 65 triệu VND',
    highlighted: true,
    deliverables: [
      'Toàn bộ hạng mục Gói 01 kèm chuẩn hóa bút toán & rà soát rủi ro thuế',
      'Kiểm tra áp lực lãi suất, tỷ giá và chu kỳ chuyển hóa tiền mặt theo từng mảng',
      'Bản đồ tái cấu trúc vốn lưu động và hạn mức tín dụng ngắn/dài hạn cho 12 tháng tới',
    ],
    idealFor: 'Doanh nghiệp tăng trưởng nhanh, có dư nợ vay ngân hàng hoặc đa công ty thành viên.',
    servicePreset: HEALTH_CHECKUP_SERVICE_LABEL,
    ctaLabel: 'Đặt lịch Chẩn đoán CFO',
  },
  {
    id: 'pre-deal',
    code: 'GÓI 03',
    name: 'Thẩm định trước vốn / M&A',
    tagline: 'Chuẩn bị hồ sơ chất lượng lợi nhuận (QoE) và năng lực tài chính trước khi làm việc với định chế.',
    turnaround: '3–4 tuần',
    dataScope: '3 năm BCTC + Dự phóng 5 năm',
    feeReference: 'Báo giá theo quy mô',
    deliverables: [
      'Phân tích chất lượng lợi nhuận (Quality of Earnings) và điều chỉnh khoản mục bất thường',
      'Bộ chỉ số covenant ngân hàng, trái phiếu và kịch bản stress-test doanh thu',
      'Định giá sơ bộ theo DCF / bội số ngành kèm hồ sơ giải trình cho ngân hàng hoặc nhà đầu tư',
    ],
    idealFor: 'Doanh nghiệp sắp huy động vốn vay hợp vốn, phát hành trái phiếu hoặc gọi vốn cổ phần.',
    servicePreset: HEALTH_CHECKUP_SERVICE_LABEL,
    ctaLabel: 'Yêu cầu thẩm định trước vốn',
  },
];

function fmtRatio(val: number, digits = 2): string {
  return `${val.toLocaleString('vi-VN', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })}x`;
}

function fmtPct(val: number, digits = 1): string {
  return `${val.toLocaleString('vi-VN', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })}%`;
}

function fmtTy(val: number): string {
  return `${val.toLocaleString('vi-VN', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })} tỷ`;
}

export function evaluateFinancialHealth(bundle: FinancialStatementsBundle): FinancialHealthReport {
  const { balanceSheet: bs, incomeStatement: is, cashFlow: cf } = bundle;
  const operatingCurrentLiab = bs.payables + bs.taxesPayable;

  // 1. Liquidity & Cash
  const currentRatio =
    operatingCurrentLiab > 0 ? bs.totalCurrentAssets / operatingCurrentLiab : null;
  const quickAssets = bs.cashAndEquivalents + bs.receivables;
  const quickRatio = operatingCurrentLiab > 0 ? quickAssets / operatingCurrentLiab : null;

  let liquidityStatus: HealthStatus = 'good';
  let liquidityHeadline = 'Không có nợ hoạt động';
  let liquidityRec =
    'Thanh khoản ngắn hạn đang ở mức an toàn. Nên phân bổ phần tiền nhàn rỗi vượt ngưỡng dự phòng 90 ngày sang tiền gửi kỳ hạn tối ưu lợi suất.';

  if (currentRatio !== null && quickRatio !== null) {
    liquidityHeadline = fmtRatio(currentRatio);
    if (currentRatio >= 1.5 && quickRatio >= 1.0) {
      liquidityStatus = 'good';
    } else if (currentRatio >= 1.1 && quickRatio >= 0.7) {
      liquidityStatus = 'watch';
      liquidityRec =
        'Biên an toàn thanh khoản ở mức trung bình. Cần siết chặt kỳ thu tiền bình quân (131) và xây dựng kế hoạch dòng tiền 13 tuần trước khi giải ngân đầu tư mới.';
    } else {
      liquidityStatus = 'risk';
      liquidityRec =
        'Áp lực nghĩa vụ thanh toán ngắn hạn cao. Ưu tiên đàm phán giãn kỳ hạn công nợ nhà cung cấp, giải phóng hàng tồn kho (156) và rà soát hạn mức vốn lưu động ngay.';
    }
  } else if (bs.cashAndEquivalents < 0) {
    liquidityStatus = 'risk';
    liquidityHeadline = fmtTy(bs.cashAndEquivalents);
    liquidityRec = 'Số dư tiền mặt âm, cần đối soát lại sổ quỹ (111) và tiền gửi ngân hàng (112).';
  }

  // 2. Leverage & Debt Structure
  const debtToEquity = bs.totalEquity > 0 ? bs.shortAndLongDebt / bs.totalEquity : null;
  const debtToAssets = bs.totalAssets > 0 ? bs.totalLiabilities / bs.totalAssets : null;

  let leverageStatus: HealthStatus = 'good';
  let leverageHeadline = debtToEquity !== null ? fmtRatio(debtToEquity) : 'VCSH ≤ 0';
  let leverageRec =
    'Đòn bẩy tài chính ở ngưỡng kiểm soát tốt, còn dư địa huy động thêm vốn vay trung và dài hạn cho dự án mở rộng.';

  if (bs.totalEquity <= 0 || (debtToEquity !== null && debtToEquity > 1.5) || (debtToAssets !== null && debtToAssets > 0.7)) {
    leverageStatus = 'risk';
    leverageRec =
      'Tỷ lệ nợ trên vốn chủ sở hữu vượt ngưỡng thận trọng của định chế tín dụng. Cần tạm dừng vay ngắn hạn tài trợ tài sản dài hạn và xây dựng lộ trình giảm nợ hoặc tăng vốn chủ.';
  } else if ((debtToEquity !== null && debtToEquity > 0.8) || (debtToAssets !== null && debtToAssets > 0.55)) {
    leverageStatus = 'watch';
    leverageRec =
      'Mức đòn bẩy đang tiệm cận vùng cần theo dõi. Nên khóa cố định lãi suất (IRS) cho phần dư nợ thả nổi và theo dõi sát các điều khoản covenant ngân hàng.';
  }

  // 3. Interest Coverage
  const hasFinanceExpense = is.financeExpense > 0;
  const interestCoverage = hasFinanceExpense ? is.ebit / is.financeExpense : null;

  let coverageStatus: HealthStatus = 'good';
  let coverageHeadline = 'Không phát sinh lãi vay';
  let coverageRec =
    'Lợi nhuận hoạt động đủ bù đắp chi phí tài chính với biên độ an toàn cao, đảm bảo năng lực trả nợ đúng hạn.';

  if (hasFinanceExpense && interestCoverage !== null) {
    coverageHeadline = fmtRatio(interestCoverage);
    if (interestCoverage >= 3.0) {
      coverageStatus = 'good';
    } else if (interestCoverage >= 1.5) {
      coverageStatus = 'watch';
      coverageRec =
        'Hệ số khả năng trả lãi đang mỏng dần. Cần kiểm tra kịch bản lãi suất tăng +150 bps và tối ưu chi phí bán hàng, quản lý doanh nghiệp để cải thiện EBIT.';
    } else {
      coverageStatus = 'risk';
      coverageRec =
        'EBIT không đủ tạo đệm an toàn trước chi phí lãi vay. Ưu tiên tái cấu trúc lịch trả gốc/lãi, cơ cấu lại kỳ hạn vay và rà soát biên lợi nhuận các mảng lỗ.';
    }
  } else if (is.ebit < 0) {
    coverageStatus = 'risk';
    coverageHeadline = 'EBIT âm';
    coverageRec =
      'Hoạt động cốt lõi đang ghi nhận lỗ (EBIT âm). Cần bóc tách chi phí cố định và biên gộp từng dòng sản phẩm trước khi bàn tới kế hoạch vay vốn.';
  }

  // 4. Profitability & Return
  const roePct = bs.totalEquity > 0 ? (is.netIncome / bs.totalEquity) * 100 : null;
  let profitStatus: HealthStatus = 'good';
  let profitHeadline = is.revenue > 0 ? fmtPct(is.netMarginPct) : 'Chưa có doanh thu';
  let profitRec =
    'Hiệu quả sinh lời cốt lõi tích cực. Nên giữ kỷ luật giá vốn (632) và chuẩn hóa báo cáo quản trị theo trung tâm lợi nhuận.';

  if (is.revenue <= 0) {
    profitStatus = 'watch';
    profitRec = 'Chưa ghi nhận doanh thu thuần trong kỳ; hãy bổ sung chứng từ hạch toán TK 511 để đánh giá chính xác biên sinh lời.';
  } else if (is.netMarginPct < 3 || (roePct !== null && roePct < 6)) {
    profitStatus = 'risk';
    profitRec =
      'Biên lợi nhuận ròng hoặc ROE thấp hơn chi phí vốn bình quân. Cần rà soát lại chính sách định giá, tỷ lệ chiết khấu và hiệu suất sử dụng tài sản.';
  } else if (is.netMarginPct < 8 || (roePct !== null && roePct < 12)) {
    profitStatus = 'watch';
    profitRec =
      'Sinh lời ở mức khá nhưng chưa vượt trội chi phí vốn dài hạn. Tập trung tối ưu chi phí bán hàng/quản lý (641/642) và nâng biên lợi nhuận gộp.';
  }

  // 5. Cash Flow Quality
  const cfoToNetIncome =
    is.netIncome > 0 ? cf.operatingCashFlow / is.netIncome : null;

  let cashStatus: HealthStatus = 'good';
  let cashHeadline =
    cfoToNetIncome !== null ? fmtRatio(cfoToNetIncome) : fmtTy(cf.operatingCashFlow);
  let cashRec =
    'Dòng tiền kinh doanh chuyển hóa tốt từ lợi nhuận kế toán, phản ánh chất lượng doanh thu lành mạnh và khả năng thu hồi công nợ ổn định.';

  if (is.netIncome > 0 && cfoToNetIncome !== null) {
    if (cfoToNetIncome >= 0.85) {
      cashStatus = 'good';
    } else if (cfoToNetIncome >= 0.4) {
      cashStatus = 'watch';
      cashRec =
        'Lợi nhuận chưa chuyển hóa trọn vẹn thành tiền mặt. Kiểm tra biến động khoản phải thu (131) và tồn kho (156) để tránh hụt thanh khoản dù báo cáo có lãi.';
    } else {
      cashStatus = 'risk';
      cashRec =
        'Chất lượng dòng tiền suy yếu đáng kể (CFO thấp so với LNST hoặc âm). Cần rà soát doanh thu ghi nhận sớm, công nợ quá hạn và quy trình phê duyệt tín dụng thương mại.';
    }
  } else if (cf.operatingCashFlow <= 0) {
    cashStatus = 'risk';
    cashRec =
      'Dòng tiền từ hoạt động kinh doanh âm cùng lợi nhuận chưa dương; cần kích hoạt kế hoạch bảo toàn tiền mặt và cắt giảm chi tiêu vốn không thiết yếu.';
  } else {
    cashStatus = 'watch';
    cashRec =
      'Dòng tiền kinh doanh dương nhưng lợi nhuận sau thuế chưa dương — nên đối soát các khoản chi phí phi tiền mặt (khấu hao, dự phòng) và thu nhập bất thường.';
  }

  const pillars: HealthPillarResult[] = [
    {
      id: 'liquidity',
      title: 'Thanh khoản & Tiền mặt',
      source: 'B01-DN',
      status: liquidityStatus,
      statusLabel: HEALTH_STATUS_LABELS[liquidityStatus],
      headlineMetric: liquidityHeadline,
      headlineLabel: currentRatio !== null ? 'Thanh khoản hiện hành' : 'Tiền & tương đương tiền',
      benchmark: 'Ngưỡng chuẩn ≥ 1,50x',
      metrics: [
        {
          label: 'Hệ số thanh khoản hiện hành',
          valueText: currentRatio !== null ? fmtRatio(currentRatio) : 'N/A',
          benchmarkText: '≥ 1,50x',
          formulaNote: 'Tổng TSNH / (Phải trả NB 331 + Thuế 333)',
        },
        {
          label: 'Hệ số thanh khoản nhanh',
          valueText: quickRatio !== null ? fmtRatio(quickRatio) : 'N/A',
          benchmarkText: '≥ 1,00x',
          formulaNote: '(Tiền 111+112 + Phải thu 131) / Nợ ngắn hạn HĐ',
        },
        {
          label: 'Tiền & tương đương tiền',
          valueText: fmtTy(bs.cashAndEquivalents),
          benchmarkText: 'Dương & ổn định',
          formulaNote: 'TK 111 + TK 112',
        },
      ],
      recommendation: liquidityRec,
    },
    {
      id: 'leverage',
      title: 'Cơ cấu nợ & Đòn bẩy',
      source: 'B01-DN',
      status: leverageStatus,
      statusLabel: HEALTH_STATUS_LABELS[leverageStatus],
      headlineMetric: leverageHeadline,
      headlineLabel: 'Nợ vay / VCSH (D/E)',
      benchmark: 'Ngưỡng chuẩn ≤ 0,80x',
      metrics: [
        {
          label: 'Nợ vay / Vốn chủ sở hữu (D/E)',
          valueText: debtToEquity !== null ? fmtRatio(debtToEquity) : 'VCSH ≤ 0',
          benchmarkText: '≤ 0,80x',
          formulaNote: 'Vay & nợ thuê TC (341) / Tổng VCSH',
        },
        {
          label: 'Tổng nợ phải trả / Tổng tài sản',
          valueText: debtToAssets !== null ? fmtPct(debtToAssets * 100) : 'N/A',
          benchmarkText: '≤ 55,0%',
          formulaNote: 'Tổng nợ phải trả / Tổng tài sản',
        },
        {
          label: 'Dư nợ vay (TK 341)',
          valueText: fmtTy(bs.shortAndLongDebt),
          benchmarkText: 'Khớp năng lực trả nợ',
          formulaNote: 'Số dư cuối kỳ TK 341',
        },
      ],
      recommendation: leverageRec,
    },
    {
      id: 'coverage',
      title: 'Khả năng trả lãi',
      source: 'B02-DN',
      status: coverageStatus,
      statusLabel: HEALTH_STATUS_LABELS[coverageStatus],
      headlineMetric: coverageHeadline,
      headlineLabel: hasFinanceExpense ? 'Hệ số EBIT / Lãi vay' : 'Áp lực lãi vay',
      benchmark: 'Ngưỡng chuẩn ≥ 3,00x',
      metrics: [
        {
          label: 'Hệ số bao phủ lãi vay',
          valueText: interestCoverage !== null ? fmtRatio(interestCoverage) : 'Không vay lãi',
          benchmarkText: '≥ 3,00x',
          formulaNote: 'EBIT / Chi phí tài chính (635)',
        },
        {
          label: 'Lợi nhuận trước lãi & thuế (EBIT)',
          valueText: fmtTy(is.ebit),
          benchmarkText: '> 0 tỷ',
          formulaNote: 'Lợi nhuận gộp − CP BH (641) − CP QLDN (642)',
        },
        {
          label: 'Chi phí tài chính (635)',
          valueText: fmtTy(is.financeExpense),
          benchmarkText: 'Kiểm soát theo doanh thu',
          formulaNote: 'Phát sinh Nợ TK 635 trong kỳ',
        },
      ],
      recommendation: coverageRec,
    },
    {
      id: 'profitability',
      title: 'Sinh lời & Biên lợi nhuận',
      source: 'B01-DN & B02-DN',
      status: profitStatus,
      statusLabel: HEALTH_STATUS_LABELS[profitStatus],
      headlineMetric: profitHeadline,
      headlineLabel: 'Biên lợi nhuận ròng',
      benchmark: 'Ngưỡng chuẩn ≥ 8,0%',
      metrics: [
        {
          label: 'Biên lợi nhuận gộp',
          valueText: fmtPct(is.grossMarginPct),
          benchmarkText: '≥ 25,0%',
          formulaNote: 'Lợi nhuận gộp / Doanh thu thuần (511)',
        },
        {
          label: 'Biên lợi nhuận ròng',
          valueText: fmtPct(is.netMarginPct),
          benchmarkText: '≥ 8,0%',
          formulaNote: 'LNST / Doanh thu thuần (511)',
        },
        {
          label: 'Tỷ suất sinh lời trên VCSH (ROE)',
          valueText: roePct !== null ? fmtPct(roePct) : 'N/A',
          benchmarkText: '≥ 12,0%',
          formulaNote: 'LNST / Tổng vốn chủ sở hữu cuối kỳ',
        },
      ],
      recommendation: profitRec,
    },
    {
      id: 'cash_quality',
      title: 'Chất lượng dòng tiền',
      source: 'B03-DN & B02-DN',
      status: cashStatus,
      statusLabel: HEALTH_STATUS_LABELS[cashStatus],
      headlineMetric: cashHeadline,
      headlineLabel: cfoToNetIncome !== null ? 'Tỷ lệ CFO / LNST' : 'Dòng tiền HĐKD (CFO)',
      benchmark: 'Ngưỡng chuẩn ≥ 0,85x',
      metrics: [
        {
          label: 'Tỷ lệ CFO / Lợi nhuận sau thuế',
          valueText: cfoToNetIncome !== null ? fmtRatio(cfoToNetIncome) : 'N/A',
          benchmarkText: '≥ 0,85x',
          formulaNote: 'Lưu chuyển tiền HĐKD / LNST',
        },
        {
          label: 'Dòng tiền kinh doanh (CFO)',
          valueText: fmtTy(cf.operatingCashFlow),
          benchmarkText: 'Dương & ≥ LNST',
          formulaNote: 'Tổng hợp từ B03-DN phương pháp trực tiếp',
        },
        {
          label: 'Lợi nhuận sau thuế (LNST)',
          valueText: fmtTy(is.netIncome),
          benchmarkText: '> 0 tỷ',
          formulaNote: 'Kết quả kinh doanh B02-DN',
        },
      ],
      recommendation: cashRec,
    },
  ];

  const counts = {
    good: pillars.filter((p) => p.status === 'good').length,
    watch: pillars.filter((p) => p.status === 'watch').length,
    risk: pillars.filter((p) => p.status === 'risk').length,
  };

  let overallStatus: HealthStatus = 'good';
  let overallLabel = 'Nền tảng tài chính vững vàng';
  let summaryNote =
    'Hầu hết các chỉ số trọng yếu từ sổ kế toán đều đạt chuẩn thận trọng. Doanh nghiệp có dư địa tốt để tối ưu hiệu suất vốn và đàm phán điều kiện tài trợ ưu đãi.';

  if (counts.risk >= 2 || (counts.risk === 1 && counts.watch >= 2)) {
    overallStatus = 'risk';
    overallLabel = 'Cần can thiệp tái cấu trúc sớm';
    summaryNote = `Phát hiện ${counts.risk} trụ cột ở mức Cảnh báo và ${counts.watch} trụ cột Cần theo dõi. Nên kích hoạt gói Chẩn đoán chuyên sâu CFO để khóa rủi ro thanh khoản và đòn bẩy.`;
  } else if (counts.risk >= 1 || counts.watch >= 2) {
    overallStatus = 'watch';
    overallLabel = 'Cần rà soát điểm nghẽn trọng yếu';
    summaryNote = `Có ${counts.good}/5 trụ cột đạt chuẩn; ${counts.watch} mục Cần theo dõi và ${counts.risk} mục Cảnh báo. Khuyến nghị soát xét chi tiết trước kỳ huy động vốn hoặc chốt kế hoạch năm.`;
  } else if (counts.watch === 1) {
    overallStatus = 'good';
    overallLabel = 'Sức khỏe ổn định · 1 điểm cần theo dõi';
    summaryNote =
      'Cấu trúc tài chính nhìn chung lành mạnh, chỉ có 1 chỉ tiêu nên tối ưu thêm để nâng cao biên an toàn trước biến động lãi suất và thị trường.';
  }

  const priorityActions = [
    ...pillars.filter((p) => p.status === 'risk').map((p) => `${p.title}: ${p.recommendation}`),
    ...pillars.filter((p) => p.status === 'watch').map((p) => `${p.title}: ${p.recommendation}`),
  ];

  if (priorityActions.length === 0) {
    priorityActions.push(
      'Duy trì kỷ luật đối soát B01–B02–B03 hàng tháng và xây dựng kịch bản dự phóng dòng tiền 13 tuần.',
      'Rà soát định kỳ tỷ suất sinh lời tiền mặt nhàn rỗi và phương án phòng ngừa rủi ro tỷ giá, lãi suất.',
    );
  }

  return {
    pillars,
    counts,
    overallStatus,
    overallLabel,
    summaryNote,
    priorityActions,
    dataBalanced: bs.isBalanced && cf.isReconciled,
  };
}
