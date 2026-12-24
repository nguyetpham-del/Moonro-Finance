import assert from 'node:assert/strict';
import test from 'node:test';
import type { JournalEntry } from '../types/accounting';
import { DEFAULT_JOURNAL_ENTRIES, buildFinancialStatements } from './accountingEngine';
import { CHECKUP_PACKAGES, evaluateFinancialHealth } from './healthCheckup';

test('evaluates default FY 2026 financial statements with balanced status and 5 pillars', () => {
  const bundle = buildFinancialStatements(DEFAULT_JOURNAL_ENTRIES);
  const report = evaluateFinancialHealth(bundle);

  assert.equal(report.pillars.length, 5);
  assert.equal(report.dataBalanced, true);
  assert.equal(
    report.counts.good + report.counts.watch + report.counts.risk,
    5,
    'counts should sum to 5 pillars',
  );
  assert.ok(report.priorityActions.length >= 1);
  assert.ok(CHECKUP_PACKAGES.length === 3);
  assert.ok(CHECKUP_PACKAGES.some((p) => p.highlighted));
});

test('flags leverage and liquidity risks when adding heavy debt and supplier payables', () => {
  const stressedEntries: JournalEntry[] = [
    ...DEFAULT_JOURNAL_ENTRIES,
    {
      id: 'stress-1',
      date: '2026-12-20',
      voucherNo: 'PKT-901',
      description: 'Mua hàng tồn kho trả chậm quy mô lớn',
      debitAccount: '156',
      creditAccount: '331',
      amount: 1200,
      period: 'Q4/2026',
    },
    {
      id: 'stress-2',
      date: '2026-12-21',
      voucherNo: 'PKT-902',
      description: 'Vay thêm nợ để tài trợ tài sản cố định',
      debitAccount: '211',
      creditAccount: '341',
      amount: 2600,
      period: 'Q4/2026',
    },
    {
      id: 'stress-3',
      date: '2026-12-22',
      voucherNo: 'PKT-903',
      description: 'Ghi nhận chi phí lãi vay đột biến',
      debitAccount: '635',
      creditAccount: '112',
      amount: 360,
      period: 'Q4/2026',
    },
  ];

  const bundle = buildFinancialStatements(stressedEntries);
  const report = evaluateFinancialHealth(bundle);

  const leverage = report.pillars.find((p) => p.id === 'leverage');
  const coverage = report.pillars.find((p) => p.id === 'coverage');

  assert.equal(leverage?.status, 'risk');
  assert.equal(coverage?.status, 'risk');
  assert.equal(report.overallStatus, 'risk');
  assert.ok(report.counts.risk >= 2);
});

test('handles empty journal entries safely without NaN or Infinity', () => {
  const bundle = buildFinancialStatements([]);
  const report = evaluateFinancialHealth(bundle);

  assert.equal(report.pillars.length, 5);
  for (const pillar of report.pillars) {
    assert.ok(!pillar.headlineMetric.includes('NaN'));
    assert.ok(!pillar.headlineMetric.includes('Infinity'));
    for (const row of pillar.metrics) {
      assert.ok(!row.valueText.includes('NaN'));
      assert.ok(!row.valueText.includes('Infinity'));
    }
  }
});
