import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_JOURNAL_ENTRIES,
  buildFinancialStatements,
  buildStatementCsv,
  validateJournalEntry,
} from './accountingEngine';
import type { JournalEntry } from '../types/accounting';

test('default FY 2026 journal produces strictly balanced trial balance, balance sheet, and cash flow', () => {
  const bundle = buildFinancialStatements(DEFAULT_JOURNAL_ENTRIES);

  assert.equal(bundle.isTrialBalanced, true);
  assert.equal(bundle.totalDebitMovement, bundle.totalCreditMovement);
  assert.equal(bundle.totalEndingDebit, bundle.totalEndingCredit);

  assert.equal(bundle.balanceSheet.isBalanced, true);
  assert.equal(bundle.balanceSheet.diff, 0);
  assert.equal(bundle.balanceSheet.totalAssets, bundle.balanceSheet.totalLiabilitiesAndEquity);

  assert.equal(bundle.cashFlow.isReconciled, true);
  assert.equal(bundle.cashFlow.endingCash, bundle.balanceSheet.cashAndEquivalents);
});

test('posting a new balanced journal entry keeps balance sheet and cash flow reconciled', () => {
  const added: JournalEntry = {
    id: 'je-custom-1',
    date: '2026-12-20',
    voucherNo: 'HD-700',
    description: 'Thu doanh thu hợp đồng dịch vụ mới qua ngân hàng',
    debitAccount: '112',
    creditAccount: '511',
    amount: 120,
    period: 'FY 2026',
  };
  const before = buildFinancialStatements(DEFAULT_JOURNAL_ENTRIES);
  const after = buildFinancialStatements([...DEFAULT_JOURNAL_ENTRIES, added]);

  assert.equal(after.balanceSheet.isBalanced, true);
  assert.equal(after.cashFlow.isReconciled, true);
  assert.equal(after.incomeStatement.revenue, before.incomeStatement.revenue + 120);
  assert.equal(after.incomeStatement.netIncome, before.incomeStatement.netIncome + 120);
  assert.equal(
    after.balanceSheet.cashAndEquivalents,
    before.balanceSheet.cashAndEquivalents + 120,
  );
});

test('income statement calculates gross profit, EBIT, and net income accurately', () => {
  const bundle = buildFinancialStatements(DEFAULT_JOURNAL_ENTRIES);
  const inc = bundle.incomeStatement;
  assert.equal(inc.revenue, 2300); // 1840 + 460
  assert.equal(inc.cogs, 1460);
  assert.equal(inc.grossProfit, 840);
  assert.equal(inc.ebit, 840 - 145 - (168 + 85)); // 442
  assert.equal(inc.profitBeforeTax, 442 - 52); // 390
  assert.equal(inc.netIncome, 390 - 78); // 312
});

test('validateJournalEntry rejects duplicate accounts, empty text, and non-positive amounts', () => {
  const errs = validateJournalEntry({
    date: '',
    voucherNo: '',
    description: 'abc',
    debitAccount: '112',
    creditAccount: '112',
    amountRaw: '-10',
  });
  assert.ok(errs.date);
  assert.ok(errs.voucherNo);
  assert.ok(errs.description);
  assert.ok(errs.accounts);
  assert.ok(errs.amount);

  const ok = validateJournalEntry({
    date: '2026-12-20',
    voucherNo: 'PT-200',
    description: 'Thu tiền khách hàng theo hợp đồng',
    debitAccount: '112',
    creditAccount: '131',
    amountRaw: '50,5',
  });
  assert.deepEqual(ok, {});
});

test('buildStatementCsv emits properly labeled VAS rows for each report tab', () => {
  const bundle = buildFinancialStatements(DEFAULT_JOURNAL_ENTRIES);
  const bsCsv = buildStatementCsv('balance_sheet', bundle, DEFAULT_JOURNAL_ENTRIES);
  assert.ok(bsCsv.includes('TỔNG CỘNG TÀI SẢN'));
  assert.ok(bsCsv.includes('TỔNG CỘNG NGUỒN VỐN'));

  const incCsv = buildStatementCsv('income_statement', bundle, DEFAULT_JOURNAL_ENTRIES);
  assert.ok(incCsv.includes('LỢI NHUẬN SAU THUẾ'));

  const cfCsv = buildStatementCsv('cash_flow', bundle, DEFAULT_JOURNAL_ENTRIES);
  assert.ok(cfCsv.includes('CFO'));
});
