import type {
  AccountDefinition,
  BalanceSheetReport,
  CashFlowCategory,
  CashFlowItem,
  CashFlowReport,
  FinancialStatementsBundle,
  IncomeStatementReport,
  JournalEntry,
  JournalFormErrors,
  TrialBalanceRow,
} from '../types/accounting';
import { roundToDecimals } from './financeEngine';

export const VAS_ACCOUNTS: AccountDefinition[] = [
  { code: '111', name: 'Tiền mặt', group: 'asset', normalSide: 'debit', shortLabel: '111 - Tiền mặt' },
  { code: '112', name: 'Tiền gửi ngân hàng', group: 'asset', normalSide: 'debit', shortLabel: '112 - Tiền gửi NH' },
  { code: '131', name: 'Phải thu khách hàng', group: 'asset', normalSide: 'debit', shortLabel: '131 - Phải thu KH' },
  { code: '156', name: 'Hàng tồn kho', group: 'asset', normalSide: 'debit', shortLabel: '156 - Hàng tồn kho' },
  { code: '211', name: 'Tài sản cố định hữu hình', group: 'asset', normalSide: 'debit', shortLabel: '211 - TSCĐ hữu hình' },
  { code: '214', name: 'Hao mòn tài sản cố định', group: 'contra_asset', normalSide: 'credit', shortLabel: '214 - Hao mòn TSCĐ' },
  { code: '331', name: 'Phải trả người bán', group: 'liability', normalSide: 'credit', shortLabel: '331 - Phải trả NB' },
  { code: '333', name: 'Thuế và các khoản phải nộp', group: 'liability', normalSide: 'credit', shortLabel: '333 - Thuế phải nộp' },
  { code: '341', name: 'Vay và nợ thuê tài chính', group: 'liability', normalSide: 'credit', shortLabel: '341 - Vay tài chính' },
  { code: '411', name: 'Vốn đầu tư của chủ sở hữu', group: 'equity', normalSide: 'credit', shortLabel: '411 - Vốn góp CSH' },
  { code: '421', name: 'LNST chưa phân phối kỳ trước', group: 'equity', normalSide: 'credit', shortLabel: '421 - LN chưa phân phối' },
  { code: '511', name: 'Doanh thu bán hàng & dịch vụ', group: 'revenue', normalSide: 'credit', shortLabel: '511 - Doanh thu' },
  { code: '632', name: 'Giá vốn hàng bán', group: 'expense', normalSide: 'debit', shortLabel: '632 - Giá vốn' },
  { code: '635', name: 'Chi phí tài chính (lãi vay)', group: 'expense', normalSide: 'debit', shortLabel: '635 - CP lãi vay' },
  { code: '641', name: 'Chi phí bán hàng', group: 'expense', normalSide: 'debit', shortLabel: '641 - CP bán hàng' },
  { code: '642', name: 'Chi phí quản lý doanh nghiệp', group: 'expense', normalSide: 'debit', shortLabel: '642 - CP QLDN' },
  { code: '821', name: 'Chi phí thuế TNDN', group: 'expense', normalSide: 'debit', shortLabel: '821 - Thuế TNDN' },
];

export const ACCOUNT_MAP: Record<string, AccountDefinition> = Object.fromEntries(
  VAS_ACCOUNTS.map((acc) => [acc.code, acc]),
);

const CASH_CODES = new Set(['111', '112']);

// Realistic FY 2026 corporate double-entry journal (unit: tỷ VND)
export const DEFAULT_JOURNAL_ENTRIES: JournalEntry[] = [
  {
    id: 'je-001',
    date: '2026-01-02',
    voucherNo: 'DK-001',
    description: 'Góp vốn điều lệ thành lập & bổ sung quỹ bằng chuyển khoản',
    debitAccount: '112',
    creditAccount: '411',
    amount: 1200,
    period: 'FY 2026',
    isDefault: true,
  },
  {
    id: 'je-002',
    date: '2026-01-10',
    voucherNo: 'DK-002',
    description: 'Kết chuyển lợi nhuận chưa phân phối lũy kế đầu kỳ',
    debitAccount: '112',
    creditAccount: '421',
    amount: 180,
    period: 'FY 2026',
    isDefault: true,
  },
  {
    id: 'je-003',
    date: '2026-01-15',
    voucherNo: 'KU-001',
    description: 'Giải ngân khoản vay trung hạn tài trợ nhà xưởng & máy móc',
    debitAccount: '112',
    creditAccount: '341',
    amount: 650,
    period: 'FY 2026',
    isDefault: true,
  },
  {
    id: 'je-004',
    date: '2026-02-05',
    voucherNo: 'PC-014',
    description: 'Đầu tư mua sắm dây chuyền sản xuất và kho vận (TSCĐ)',
    debitAccount: '211',
    creditAccount: '112',
    amount: 1420,
    period: 'FY 2026',
    isDefault: true,
  },
  {
    id: 'je-005',
    date: '2026-03-18',
    voucherNo: 'HD-102',
    description: 'Nhập kho nguyên vật liệu công nghiệp chưa thanh toán nhà cung cấp',
    debitAccount: '156',
    creditAccount: '331',
    amount: 1180,
    period: 'FY 2026',
    isDefault: true,
  },
  {
    id: 'je-006',
    date: '2026-06-20',
    voucherNo: 'PC-088',
    description: 'Thanh toán tiền hàng cho nhà cung cấp nguyên vật liệu',
    debitAccount: '331',
    creditAccount: '112',
    amount: 910,
    period: 'FY 2026',
    isDefault: true,
  },
  {
    id: 'je-007',
    date: '2026-09-25',
    voucherNo: 'HD-418',
    description: 'Ghi nhận doanh thu bán hàng & cung cấp dịch vụ (đã thu qua NH)',
    debitAccount: '112',
    creditAccount: '511',
    amount: 1840,
    period: 'FY 2026',
    isDefault: true,
  },
  {
    id: 'je-008',
    date: '2026-10-15',
    voucherNo: 'HD-509',
    description: 'Xuất bán hàng cho khách hàng doanh nghiệp (trả chậm 45 ngày)',
    debitAccount: '131',
    creditAccount: '511',
    amount: 460,
    period: 'FY 2026',
    isDefault: true,
  },
  {
    id: 'je-009',
    date: '2026-11-30',
    voucherNo: 'KC-011',
    description: 'Kết chuyển giá vốn hàng bán tương ứng doanh thu năm 2026',
    debitAccount: '632',
    creditAccount: '156',
    amount: 1460,
    period: 'FY 2026',
    isDefault: true,
  },
  {
    id: 'je-010',
    date: '2026-12-05',
    voucherNo: 'HD-612',
    description: 'Mua bổ sung hàng tồn kho dự phòng quý I/2027 bằng tiền gửi NH',
    debitAccount: '156',
    creditAccount: '112',
    amount: 520,
    period: 'FY 2026',
    isDefault: true,
  },
  {
    id: 'je-011',
    date: '2026-12-10',
    voucherNo: 'PC-142',
    description: 'Chi phí bán hàng, phân phối và vận chuyển năm 2026',
    debitAccount: '641',
    creditAccount: '112',
    amount: 145,
    period: 'FY 2026',
    isDefault: true,
  },
  {
    id: 'je-012',
    date: '2026-12-12',
    voucherNo: 'PC-148',
    description: 'Chi phí nhân sự và quản lý doanh nghiệp năm 2026',
    debitAccount: '642',
    creditAccount: '112',
    amount: 168,
    period: 'FY 2026',
    isDefault: true,
  },
  {
    id: 'je-013',
    date: '2026-12-14',
    voucherNo: 'KH-012',
    description: 'Trích khấu hao TSCĐ hữu hình trong kỳ (tính vào chi phí QLDN)',
    debitAccount: '642',
    creditAccount: '214',
    amount: 85,
    period: 'FY 2026',
    isDefault: true,
  },
  {
    id: 'je-014',
    date: '2026-12-16',
    voucherNo: 'PC-153',
    description: 'Thanh toán chi phí lãi vay ngân hàng năm 2026',
    debitAccount: '635',
    creditAccount: '112',
    amount: 52,
    period: 'FY 2026',
    isDefault: true,
  },
  {
    id: 'je-015',
    date: '2026-12-18',
    voucherNo: 'PC-155',
    description: 'Trả nợ gốc vay trung hạn đến hạn trong năm',
    debitAccount: '341',
    creditAccount: '112',
    amount: 110,
    period: 'FY 2026',
    isDefault: true,
  },
  {
    id: 'je-016',
    date: '2026-12-19',
    voucherNo: 'KC-019',
    description: 'Trích lập chi phí thuế thu nhập doanh nghiệp phải nộp (20%)',
    debitAccount: '821',
    creditAccount: '333',
    amount: 78,
    period: 'FY 2026',
    isDefault: true,
  },
  {
    id: 'je-017',
    date: '2026-12-20',
    voucherNo: 'TM-009',
    description: 'Rút tiền gửi ngân hàng nhập quỹ tiền mặt dự phòng chi tiêu',
    debitAccount: '111',
    creditAccount: '112',
    amount: 45,
    period: 'FY 2026',
    isDefault: true,
  },
];

function classifyCounterpartyCashFlow(accountCode: string): CashFlowCategory {
  if (accountCode === '211') return 'investing';
  if (accountCode === '341' || accountCode === '411' || accountCode === '421') return 'financing';
  if (CASH_CODES.has(accountCode)) return 'none';
  return 'operating';
}

export function validateJournalEntry(input: {
  date: string;
  voucherNo: string;
  description: string;
  debitAccount: string;
  creditAccount: string;
  amountRaw: string;
}): JournalFormErrors {
  const errors: JournalFormErrors = {};
  if (!input.date.trim()) {
    errors.date = 'Vui lòng chọn ngày hạch toán.';
  }
  if (!input.voucherNo.trim()) {
    errors.voucherNo = 'Vui lòng nhập số chứng từ.';
  }
  if (input.description.trim().length < 5) {
    errors.description = 'Diễn giải cần tối thiểu 5 ký tự.';
  }
  if (input.debitAccount === input.creditAccount) {
    errors.accounts = 'Tài khoản Nợ và Tài khoản Có không được trùng nhau.';
  }
  const normalized = input.amountRaw.replace(/\s+/g, '').replace(',', '.');
  const amt = Number(normalized);
  if (!normalized || !Number.isFinite(amt) || amt <= 0) {
    errors.amount = 'Số tiền phải lớn hơn 0.';
  }
  return errors;
}

export function buildFinancialStatements(entries: JournalEntry[]): FinancialStatementsBundle {
  const debitSums: Record<string, number> = {};
  const creditSums: Record<string, number> = {};
  for (const acc of VAS_ACCOUNTS) {
    debitSums[acc.code] = 0;
    creditSums[acc.code] = 0;
  }

  let operatingCashFlow = 0;
  let investingCashFlow = 0;
  let financingCashFlow = 0;
  const cfGroupMap = new Map<string, { label: string; amount: number; category: CashFlowCategory }>();

  for (const entry of entries) {
    if (!Number.isFinite(entry.amount) || entry.amount <= 0) continue;
    debitSums[entry.debitAccount] = (debitSums[entry.debitAccount] ?? 0) + entry.amount;
    creditSums[entry.creditAccount] = (creditSums[entry.creditAccount] ?? 0) + entry.amount;

    const debitIsCash = CASH_CODES.has(entry.debitAccount);
    const creditIsCash = CASH_CODES.has(entry.creditAccount);

    if (debitIsCash && !creditIsCash) {
      const cat = classifyCounterpartyCashFlow(entry.creditAccount);
      if (cat !== 'none') {
        if (cat === 'operating') operatingCashFlow += entry.amount;
        if (cat === 'investing') investingCashFlow += entry.amount;
        if (cat === 'financing') financingCashFlow += entry.amount;
        const cpName = ACCOUNT_MAP[entry.creditAccount]?.name ?? entry.creditAccount;
        const key = `${cat}-in-${entry.creditAccount}`;
        const existing = cfGroupMap.get(key);
        cfGroupMap.set(key, {
          label: `Tiền thu từ ${cpName}`,
          amount: (existing?.amount ?? 0) + entry.amount,
          category: cat,
        });
      }
    } else if (!debitIsCash && creditIsCash) {
      const cat = classifyCounterpartyCashFlow(entry.debitAccount);
      if (cat !== 'none') {
        if (cat === 'operating') operatingCashFlow -= entry.amount;
        if (cat === 'investing') investingCashFlow -= entry.amount;
        if (cat === 'financing') financingCashFlow -= entry.amount;
        const cpName = ACCOUNT_MAP[entry.debitAccount]?.name ?? entry.debitAccount;
        const key = `${cat}-out-${entry.debitAccount}`;
        const existing = cfGroupMap.get(key);
        cfGroupMap.set(key, {
          label: `Tiền chi cho ${cpName}`,
          amount: (existing?.amount ?? 0) - entry.amount,
          category: cat,
        });
      }
    }
  }

  let totalDebitMovement = 0;
  let totalCreditMovement = 0;
  let totalEndingDebit = 0;
  let totalEndingCredit = 0;

  const trialBalance: TrialBalanceRow[] = VAS_ACCOUNTS.map((acc) => {
    const dm = roundToDecimals(debitSums[acc.code] ?? 0, 2);
    const cm = roundToDecimals(creditSums[acc.code] ?? 0, 2);
    const net = dm - cm;
    const endingDebit = net > 0 ? roundToDecimals(net, 2) : 0;
    const endingCredit = net < 0 ? roundToDecimals(Math.abs(net), 2) : 0;

    totalDebitMovement += dm;
    totalCreditMovement += cm;
    totalEndingDebit += endingDebit;
    totalEndingCredit += endingCredit;

    return {
      code: acc.code,
      name: acc.name,
      group: acc.group,
      debitMovement: dm,
      creditMovement: cm,
      endingDebit,
      endingCredit,
    };
  });

  const netDebit = (code: string) => (debitSums[code] ?? 0) - (creditSums[code] ?? 0);
  const netCredit = (code: string) => (creditSums[code] ?? 0) - (debitSums[code] ?? 0);

  // B02-DN: Income Statement
  const revenue = roundToDecimals(netCredit('511'), 2);
  const cogs = roundToDecimals(netDebit('632'), 2);
  const grossProfit = roundToDecimals(revenue - cogs, 2);
  const sellingExpense = roundToDecimals(netDebit('641'), 2);
  const adminExpense = roundToDecimals(netDebit('642'), 2);
  const ebit = roundToDecimals(grossProfit - sellingExpense - adminExpense, 2);
  const financeExpense = roundToDecimals(netDebit('635'), 2);
  const profitBeforeTax = roundToDecimals(ebit - financeExpense, 2);
  const incomeTax = roundToDecimals(netDebit('821'), 2);
  const netIncome = roundToDecimals(profitBeforeTax - incomeTax, 2);

  const incomeStatement: IncomeStatementReport = {
    revenue,
    cogs,
    grossProfit,
    sellingExpense,
    adminExpense,
    ebit,
    financeExpense,
    profitBeforeTax,
    incomeTax,
    netIncome,
    grossMarginPct: revenue > 0 ? roundToDecimals((grossProfit / revenue) * 100, 2) : 0,
    netMarginPct: revenue > 0 ? roundToDecimals((netIncome / revenue) * 100, 2) : 0,
  };

  // B01-DN: Balance Sheet
  const cashAndEquivalents = roundToDecimals(netDebit('111') + netDebit('112'), 2);
  const receivables = roundToDecimals(netDebit('131'), 2);
  const inventory = roundToDecimals(netDebit('156'), 2);
  const totalCurrentAssets = roundToDecimals(cashAndEquivalents + receivables + inventory, 2);

  const fixedAssetsGross = roundToDecimals(netDebit('211'), 2);
  const accumulatedDepreciation = roundToDecimals(-netCredit('214'), 2);
  const totalNonCurrentAssets = roundToDecimals(fixedAssetsGross + accumulatedDepreciation, 2);
  const totalAssets = roundToDecimals(totalCurrentAssets + totalNonCurrentAssets, 2);

  const payables = roundToDecimals(netCredit('331'), 2);
  const taxesPayable = roundToDecimals(netCredit('333'), 2);
  const shortAndLongDebt = roundToDecimals(netCredit('341'), 2);
  const totalLiabilities = roundToDecimals(payables + taxesPayable + shortAndLongDebt, 2);

  const paidInCapital = roundToDecimals(netCredit('411'), 2);
  const retainedEarnings = roundToDecimals(netCredit('421') + netIncome, 2);
  const totalEquity = roundToDecimals(paidInCapital + retainedEarnings, 2);
  const totalLiabilitiesAndEquity = roundToDecimals(totalLiabilities + totalEquity, 2);
  const diff = roundToDecimals(totalAssets - totalLiabilitiesAndEquity, 2);

  const balanceSheet: BalanceSheetReport = {
    cashAndEquivalents,
    receivables,
    inventory,
    totalCurrentAssets,
    fixedAssetsGross,
    accumulatedDepreciation,
    totalNonCurrentAssets,
    totalAssets,
    payables,
    taxesPayable,
    shortAndLongDebt,
    totalLiabilities,
    paidInCapital,
    retainedEarnings,
    totalEquity,
    totalLiabilitiesAndEquity,
    diff,
    isBalanced: Math.abs(diff) < 0.05,
  };

  // B03-DN: Cash Flow Statement (Direct method derived from cash vouchers)
  const items: CashFlowItem[] = Array.from(cfGroupMap.values()).map((item) => ({
    ...item,
    amount: roundToDecimals(item.amount, 2),
  }));

  const op = roundToDecimals(operatingCashFlow, 2);
  const inv = roundToDecimals(investingCashFlow, 2);
  const fin = roundToDecimals(financingCashFlow, 2);
  const netCashChange = roundToDecimals(op + inv + fin, 2);

  const cashFlow: CashFlowReport = {
    operatingCashFlow: op,
    investingCashFlow: inv,
    financingCashFlow: fin,
    netCashChange,
    beginningCash: 0,
    endingCash: netCashChange,
    balanceSheetCash: cashAndEquivalents,
    isReconciled: Math.abs(netCashChange - cashAndEquivalents) < 0.05,
    items,
  };

  return {
    trialBalance,
    totalDebitMovement: roundToDecimals(totalDebitMovement, 2),
    totalCreditMovement: roundToDecimals(totalCreditMovement, 2),
    totalEndingDebit: roundToDecimals(totalEndingDebit, 2),
    totalEndingCredit: roundToDecimals(totalEndingCredit, 2),
    isTrialBalanced:
      Math.abs(totalDebitMovement - totalCreditMovement) < 0.05 &&
      Math.abs(totalEndingDebit - totalEndingCredit) < 0.05,
    incomeStatement,
    balanceSheet,
    cashFlow,
  };
}

export function buildStatementCsv(
  tab: 'balance_sheet' | 'income_statement' | 'cash_flow' | 'journal',
  bundle: FinancialStatementsBundle,
  entries: JournalEntry[],
): string {
  const esc = (val: string | number) => `"${String(val).replace(/"/g, '""')}"`;

  if (tab === 'balance_sheet') {
    const bs = bundle.balanceSheet;
    return [
      ['Chỉ tiêu (B01-DN)', 'Số tiền (tỷ VND)'].map(esc).join(','),
      ['Tiền và tương đương tiền', bs.cashAndEquivalents].map(esc).join(','),
      ['Phải thu khách hàng', bs.receivables].map(esc).join(','),
      ['Hàng tồn kho', bs.inventory].map(esc).join(','),
      ['TỔNG TÀI SẢN NGẮN HẠN', bs.totalCurrentAssets].map(esc).join(','),
      ['Nguyên giá TSCĐ hữu hình', bs.fixedAssetsGross].map(esc).join(','),
      ['Hao mòn TSCĐ lũy kế', bs.accumulatedDepreciation].map(esc).join(','),
      ['TỔNG TÀI SẢN DÀI HẠN', bs.totalNonCurrentAssets].map(esc).join(','),
      ['TỔNG CỘNG TÀI SẢN', bs.totalAssets].map(esc).join(','),
      ['Phải trả người bán', bs.payables].map(esc).join(','),
      ['Thuế phải nộp', bs.taxesPayable].map(esc).join(','),
      ['Vay và nợ thuê tài chính', bs.shortAndLongDebt].map(esc).join(','),
      ['TỔNG NỢ PHẢI TRẢ', bs.totalLiabilities].map(esc).join(','),
      ['Vốn góp chủ sở hữu', bs.paidInCapital].map(esc).join(','),
      ['LNST chưa phân phối', bs.retainedEarnings].map(esc).join(','),
      ['TỔNG VỐN CHỦ SỞ HỮU', bs.totalEquity].map(esc).join(','),
      ['TỔNG CỘNG NGUỒN VỐN', bs.totalLiabilitiesAndEquity].map(esc).join(','),
    ].join('\n');
  }

  if (tab === 'income_statement') {
    const inc = bundle.incomeStatement;
    return [
      ['Chỉ tiêu (B02-DN)', 'Số tiền (tỷ VND)'].map(esc).join(','),
      ['Doanh thu bán hàng và cung cấp dịch vụ', inc.revenue].map(esc).join(','),
      ['Giá vốn hàng bán', inc.cogs].map(esc).join(','),
      ['Lợi nhuận gộp', inc.grossProfit].map(esc).join(','),
      ['Chi phí bán hàng', inc.sellingExpense].map(esc).join(','),
      ['Chi phí quản lý doanh nghiệp', inc.adminExpense].map(esc).join(','),
      ['Lợi nhuận thuần HĐKD (EBIT)', inc.ebit].map(esc).join(','),
      ['Chi phí tài chính (lãi vay)', inc.financeExpense].map(esc).join(','),
      ['Lợi nhuận trước thuế', inc.profitBeforeTax].map(esc).join(','),
      ['Chi phí thuế TNDN', inc.incomeTax].map(esc).join(','),
      ['LỢI NHUẬN SAU THUẾ', inc.netIncome].map(esc).join(','),
    ].join('\n');
  }

  if (tab === 'cash_flow') {
    const cf = bundle.cashFlow;
    const lines = [
      ['Khoản mục (B03-DN)', 'Nhóm', 'Số tiền (tỷ VND)'].map(esc).join(','),
      ...cf.items.map((it) => [it.label, it.category, it.amount].map(esc).join(',')),
      ['Lưu chuyển tiền thuần HĐKD (CFO)', 'operating', cf.operatingCashFlow].map(esc).join(','),
      ['Lưu chuyển tiền thuần HĐĐT (CFI)', 'investing', cf.investingCashFlow].map(esc).join(','),
      ['Lưu chuyển tiền thuần HĐTC (CFF)', 'financing', cf.financingCashFlow].map(esc).join(','),
      ['Tiền và tương đương tiền cuối kỳ', 'summary', cf.endingCash].map(esc).join(','),
    ];
    return lines.join('\n');
  }

  return [
    ['Ngày', 'Số CT', 'Diễn giải', 'TK Nợ', 'TK Có', 'Số tiền (tỷ VND)'].map(esc).join(','),
    ...entries.map((e) =>
      [e.date, e.voucherNo, e.description, e.debitAccount, e.creditAccount, e.amount]
        .map(esc)
        .join(','),
    ),
  ].join('\n');
}
