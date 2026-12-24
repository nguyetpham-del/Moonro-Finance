export type AccountGroup = 'asset' | 'contra_asset' | 'liability' | 'equity' | 'revenue' | 'expense';

export type CashFlowCategory = 'operating' | 'investing' | 'financing' | 'none';

export interface AccountDefinition {
  code: string;
  name: string;
  group: AccountGroup;
  normalSide: 'debit' | 'credit';
  shortLabel: string;
}

export interface JournalEntry {
  id: string;
  date: string; // YYYY-MM-DD
  voucherNo: string;
  description: string;
  debitAccount: string;
  creditAccount: string;
  amount: number; // tỷ VND
  period: string; // e.g. "Q4/2026"
  isDefault?: boolean;
}

export interface TrialBalanceRow {
  code: string;
  name: string;
  group: AccountGroup;
  debitMovement: number;
  creditMovement: number;
  endingDebit: number;
  endingCredit: number;
}

export interface BalanceSheetReport {
  cashAndEquivalents: number;
  receivables: number;
  inventory: number;
  totalCurrentAssets: number;
  fixedAssetsGross: number;
  accumulatedDepreciation: number; // stored as negative presentation value
  totalNonCurrentAssets: number;
  totalAssets: number;
  payables: number;
  taxesPayable: number;
  shortAndLongDebt: number;
  totalLiabilities: number;
  paidInCapital: number;
  retainedEarnings: number;
  totalEquity: number;
  totalLiabilitiesAndEquity: number;
  diff: number;
  isBalanced: boolean;
}

export interface IncomeStatementReport {
  revenue: number;
  cogs: number;
  grossProfit: number;
  sellingExpense: number;
  adminExpense: number;
  ebit: number;
  financeExpense: number;
  profitBeforeTax: number;
  incomeTax: number;
  netIncome: number;
  grossMarginPct: number;
  netMarginPct: number;
}

export interface CashFlowItem {
  label: string;
  amount: number;
  category: CashFlowCategory;
}

export interface CashFlowReport {
  operatingCashFlow: number;
  investingCashFlow: number;
  financingCashFlow: number;
  netCashChange: number;
  beginningCash: number;
  endingCash: number;
  balanceSheetCash: number;
  isReconciled: boolean;
  items: CashFlowItem[];
}

export interface FinancialStatementsBundle {
  trialBalance: TrialBalanceRow[];
  totalDebitMovement: number;
  totalCreditMovement: number;
  totalEndingDebit: number;
  totalEndingCredit: number;
  isTrialBalanced: boolean;
  incomeStatement: IncomeStatementReport;
  balanceSheet: BalanceSheetReport;
  cashFlow: CashFlowReport;
}

export interface JournalFormErrors {
  date?: string;
  voucherNo?: string;
  description?: string;
  accounts?: string;
  amount?: string;
}
