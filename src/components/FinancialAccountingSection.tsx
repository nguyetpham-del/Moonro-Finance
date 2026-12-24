import { useMemo, useState } from 'react';
import { ArrowRight, Download, Plus, RotateCcw, Trash2, X } from 'lucide-react';
import type { JournalEntry, JournalFormErrors } from '../types/accounting';
import {
  VAS_ACCOUNTS,
  buildFinancialStatements,
  buildStatementCsv,
  validateJournalEntry,
} from '../utils/accountingEngine';
import { formatNumber } from '../utils/financeEngine';

interface FinancialAccountingSectionProps {
  entries: JournalEntry[];
  onAddEntry: (entry: JournalEntry) => void;
  onDeleteEntry: (id: string) => void;
  onResetDefault: () => void;
  onSyncToLiquidity: (payload: {
    currentAssets: number;
    inventory: number;
    currentLiabilities: number;
    ebit: number;
    interestExpense: number;
    depreciation: number;
  }) => void;
}

type AccountingTab = 'balance_sheet' | 'income_statement' | 'cash_flow' | 'journal';

const STATEMENT_TABS: Array<{ key: AccountingTab; label: string }> = [
  { key: 'balance_sheet', label: 'Bảng CĐKT (B01)' },
  { key: 'income_statement', label: 'KQKD (B02)' },
  { key: 'cash_flow', label: 'Lưu chuyển tiền (B03)' },
  { key: 'journal', label: 'Nhật ký & CĐPS' },
];

export function FinancialAccountingSection({
  entries,
  onAddEntry,
  onDeleteEntry,
  onResetDefault,
  onSyncToLiquidity,
}: FinancialAccountingSectionProps) {
  const [tab, setTab] = useState<AccountingTab>('balance_sheet');
  const [showVoucherForm, setShowVoucherForm] = useState(false);

  const [date, setDate] = useState('2026-12-20');
  const [voucherNo, setVoucherNo] = useState('BT-201');
  const [description, setDescription] = useState('');
  const [debitAccount, setDebitAccount] = useState('112');
  const [creditAccount, setCreditAccount] = useState('511');
  const [amountRaw, setAmountRaw] = useState('');
  const [errors, setErrors] = useState<JournalFormErrors>({});
  const [notice, setNotice] = useState('');

  const bundle = useMemo(() => buildFinancialStatements(entries), [entries]);
  const bs = bundle.balanceSheet;
  const inc = bundle.incomeStatement;
  const cf = bundle.cashFlow;

  const handleSubmitVoucher = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateJournalEntry({
      date,
      voucherNo,
      description,
      debitAccount,
      creditAccount,
      amountRaw,
    });
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }
    setErrors({});
    const parsedAmount = Number(amountRaw.replace(/\s+/g, '').replace(',', '.'));
    const entry: JournalEntry = {
      id: `je-${Date.now()}`,
      date,
      voucherNo: voucherNo.trim(),
      description: description.trim(),
      debitAccount,
      creditAccount,
      amount: Math.round(parsedAmount * 100) / 100,
      period: 'FY 2026',
    };
    onAddEntry(entry);
    setDescription('');
    setAmountRaw('');
    setVoucherNo(`BT-${Math.floor(202 + Math.random() * 790)}`);
    setNotice(`Đã ghi sổ chứng từ ${entry.voucherNo} (${formatNumber(entry.amount, 2)} tỷ VND).`);
    window.setTimeout(() => setNotice(''), 4000);
  };

  const handleExport = () => {
    const csv = buildStatementCsv(tab, bundle, entries);
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `moonro-${tab}-fy2026.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleSyncLiquidity = () => {
    onSyncToLiquidity({
      currentAssets: Math.round(bs.totalCurrentAssets),
      inventory: Math.round(bs.inventory),
      currentLiabilities: Math.max(1, Math.round(bs.payables + bs.taxesPayable)),
      ebit: Math.round(inc.ebit),
      interestExpense: Math.max(0, Math.round(inc.financeExpense)),
      depreciation: Math.max(0, Math.round(Math.abs(bs.accumulatedDepreciation))),
    });
    setNotice('Đã đồng bộ số liệu BCTC sang tab Thanh khoản & Trả nợ.');
    window.setTimeout(() => setNotice(''), 4000);
  };

  const pctOfRev = (val: number) =>
    inc.revenue > 0 ? `${formatNumber((val / inc.revenue) * 100, 1)}%` : '0,0%';

  return (
    <section
      id="bao-cao-tai-chinh"
      className="scroll-mt-16 bg-white border-y border-[#E2E8F0]"
    >
      <div className="mx-auto max-w-[1280px] px-5 lg:px-8 py-14 lg:py-20">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[#E2E8F0]">
          <div>
            <p className="text-xs font-medium text-[#64748B]">
              Hệ thống kế toán kép VAS (Thông tư 200/2014/TT-BTC) · Đơn vị: tỷ VND
            </p>
            <h2 className="mt-1 font-display text-2xl lg:text-3xl font-semibold text-[#0F172A] tracking-tight">
              Báo cáo tài chính &amp; kế toán tài chính
            </h2>
            <p className="mt-1.5 text-sm text-[#475569] max-w-2xl">
              Toàn bộ Bảng cân đối kế toán, Kết quả kinh doanh và Lưu chuyển tiền tệ được kết xuất
              tự động từ sổ nhật ký chung định khoản Nợ/Có — hạch toán thêm bút toán sẽ cập nhật tức
              thì cả bốn báo cáo.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowVoucherForm((prev) => !prev)}
              className="h-9 inline-flex items-center gap-1.5 px-3.5 text-xs font-semibold text-white bg-[#0F2942] rounded-lg hover:bg-[#173B5E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {showVoucherForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              <span>{showVoucherForm ? 'Đóng form hạch toán' : 'Hạch toán bút toán'}</span>
            </button>

            <button
              type="button"
              onClick={handleExport}
              className="h-9 inline-flex items-center gap-1.5 px-3.5 text-xs font-semibold text-[#0F172A] bg-white border border-[#CBD5E1] rounded-lg hover:bg-[#F1F5F9] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Xuất CSV</span>
            </button>
          </div>
        </div>

        {/* Summary KPI Strip with live balance checks */}
        <div className="py-5 border-b border-[#E2E8F0] grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <span className="text-xs text-[#64748B]">Tổng Tài sản (B01-DN)</span>
            <p
              data-testid="fs-total-assets"
              className="mt-1 font-mono text-xl lg:text-2xl font-semibold text-[#0F172A] tabular-nums"
            >
              {formatNumber(bs.totalAssets, 1)} tỷ
            </p>
            <p
              className={`mt-0.5 text-xs font-medium ${
                bs.isBalanced ? 'text-[#047857]' : 'text-[#B91C1C]'
              }`}
            >
              {bs.isBalanced
                ? 'Cân đối: Tài sản = Nguồn vốn'
                : `Lệch cân đối: ${formatNumber(bs.diff, 2)} tỷ`}
            </p>
          </div>

          <div>
            <span className="text-xs text-[#64748B]">Doanh thu thuần (B02-DN)</span>
            <p
              data-testid="fs-revenue"
              className="mt-1 font-mono text-xl lg:text-2xl font-semibold text-[#0F172A] tabular-nums"
            >
              {formatNumber(inc.revenue, 1)} tỷ
            </p>
            <p className="mt-0.5 text-xs text-[#475569]">
              Biên gộp: {formatNumber(inc.grossMarginPct, 1)}%
            </p>
          </div>

          <div>
            <span className="text-xs text-[#64748B]">Lợi nhuận sau thuế</span>
            <p
              data-testid="fs-net-income"
              className={`mt-1 font-mono text-xl lg:text-2xl font-semibold tabular-nums ${
                inc.netIncome >= 0 ? 'text-[#047857]' : 'text-[#B91C1C]'
              }`}
            >
              {formatNumber(inc.netIncome, 1)} tỷ
            </p>
            <p className="mt-0.5 text-xs text-[#475569]">
              Biên ròng: {formatNumber(inc.netMarginPct, 1)}%
            </p>
          </div>

          <div>
            <span className="text-xs text-[#64748B]">Tiền cuối kỳ (B03-DN)</span>
            <p
              data-testid="fs-ending-cash"
              className="mt-1 font-mono text-xl lg:text-2xl font-semibold text-[#0F2942] tabular-nums"
            >
              {formatNumber(cf.endingCash, 1)} tỷ
            </p>
            <p
              className={`mt-0.5 text-xs font-medium ${
                cf.isReconciled ? 'text-[#047857]' : 'text-[#B91C1C]'
              }`}
            >
              {cf.isReconciled ? 'Khớp sổ quỹ 111 + 112' : 'Chưa khớp quỹ'}
            </p>
          </div>
        </div>

        {/* Collapsible Double-Entry Journal Form */}
        {showVoucherForm && (
          <form
            onSubmit={handleSubmitVoucher}
            noValidate
            className="mt-6 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-5 lg:p-6 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#0F172A]">
                Ghi sổ nhật ký chung (định khoản kép Nợ / Có)
              </h3>
              <span className="text-xs text-[#64748B]">
                Tất cả bút toán đều tự động cân đối Tài sản và Nguồn vốn
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3.5">
              <div>
                <label htmlFor="je-date" className="block text-xs font-medium text-[#475569] mb-1">
                  Ngày CT
                </label>
                <input
                  id="je-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full h-10 px-2.5 text-sm font-mono rounded-lg border border-[#CBD5E1] bg-white text-[#0F172A]"
                />
                {errors.date && <p role="alert" className="mt-1 text-xs text-[#B91C1C]">{errors.date}</p>}
              </div>

              <div>
                <label htmlFor="je-voucher" className="block text-xs font-medium text-[#475569] mb-1">
                  Số chứng từ
                </label>
                <input
                  id="je-voucher"
                  type="text"
                  value={voucherNo}
                  onChange={(e) => setVoucherNo(e.target.value)}
                  className="w-full h-10 px-3 text-sm font-mono rounded-lg border border-[#CBD5E1] bg-white text-[#0F172A]"
                  placeholder="BT-201"
                />
                {errors.voucherNo && (
                  <p role="alert" className="mt-1 text-xs text-[#B91C1C]">{errors.voucherNo}</p>
                )}
              </div>

              <div className="lg:col-span-2">
                <label htmlFor="je-debit" className="block text-xs font-medium text-[#475569] mb-1">
                  Tài khoản Nợ
                </label>
                <select
                  id="je-debit"
                  value={debitAccount}
                  onChange={(e) => setDebitAccount(e.target.value)}
                  className="w-full h-10 px-2.5 text-sm rounded-lg border border-[#CBD5E1] bg-white text-[#0F172A]"
                >
                  {VAS_ACCOUNTS.map((acc) => (
                    <option key={acc.code} value={acc.code}>
                      {acc.shortLabel}
                    </option>
                  ))}
                </select>
              </div>

              <div className="lg:col-span-2">
                <label htmlFor="je-credit" className="block text-xs font-medium text-[#475569] mb-1">
                  Tài khoản Có
                </label>
                <select
                  id="je-credit"
                  value={creditAccount}
                  onChange={(e) => setCreditAccount(e.target.value)}
                  className="w-full h-10 px-2.5 text-sm rounded-lg border border-[#CBD5E1] bg-white text-[#0F172A]"
                >
                  {VAS_ACCOUNTS.map((acc) => (
                    <option key={acc.code} value={acc.code}>
                      {acc.shortLabel}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {errors.accounts && (
              <p role="alert" className="text-xs font-medium text-[#B91C1C]">
                {errors.accounts}
              </p>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-start">
              <div className="lg:col-span-7">
                <label htmlFor="je-desc" className="block text-xs font-medium text-[#475569] mb-1">
                  Diễn giải nghiệp vụ
                </label>
                <input
                  id="je-desc"
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Ví dụ: Thu tiền bán hàng đợt cuối từ khách hàng doanh nghiệp"
                  className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1] bg-white text-[#0F172A]"
                />
                {errors.description && (
                  <p role="alert" className="mt-1 text-xs text-[#B91C1C]">{errors.description}</p>
                )}
              </div>

              <div className="lg:col-span-3">
                <label htmlFor="je-amount" className="block text-xs font-medium text-[#475569] mb-1">
                  Số tiền (tỷ VND)
                </label>
                <input
                  id="je-amount"
                  type="text"
                  inputMode="decimal"
                  value={amountRaw}
                  onChange={(e) => setAmountRaw(e.target.value)}
                  placeholder="Ví dụ: 120"
                  className="w-full h-10 px-3 text-sm font-mono tabular-nums rounded-lg border border-[#CBD5E1] bg-white text-[#0F172A]"
                />
                {errors.amount && (
                  <p role="alert" className="mt-1 text-xs text-[#B91C1C]">{errors.amount}</p>
                )}
              </div>

              <div className="lg:col-span-2 lg:pt-5">
                <button
                  type="submit"
                  className="w-full h-10 px-4 text-sm font-semibold text-white bg-[#0F2942] rounded-lg hover:bg-[#173B5E] transition-colors whitespace-nowrap cursor-pointer"
                >
                  Ghi sổ ngay
                </button>
              </div>
            </div>
          </form>
        )}

        {notice && (
          <p role="status" className="mt-4 text-xs font-semibold text-[#047857]">
            {notice}
          </p>
        )}

        {/* Statement Switcher Tabs + Sync Action */}
        <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div
            className="flex items-center gap-1 p-1 bg-[#E2E8F0]/70 rounded-lg overflow-x-auto"
            role="tablist"
            aria-label="Chọn báo cáo tài chính"
          >
            {STATEMENT_TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={tab === t.key}
                onClick={() => setTab(t.key)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  tab === t.key
                    ? 'bg-white text-[#0F2942]'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleSyncLiquidity}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F2942] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer w-fit"
          >
            <span>Đồng bộ sang phân tích thanh khoản</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Active Financial Statement View */}
        <div className="mt-5">
          {tab === 'balance_sheet' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
              {/* Assets */}
              <div className="border border-[#E2E8F0] rounded-xl overflow-hidden bg-white">
                <div className="px-5 py-3 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#0F172A]">Tài sản</h3>
                  <span className="text-xs font-mono text-[#64748B]">Tỷ VND</span>
                </div>
                <table className="w-full text-sm border-collapse">
                  <tbody className="divide-y divide-[#F1F5F9]">
                    <tr className="bg-[#F8FAFC]/60 font-semibold text-[#0F172A]">
                      <td className="py-2.5 px-5">A. Tài sản ngắn hạn</td>
                      <td className="py-2.5 px-5 text-right font-mono tabular-nums">
                        {formatNumber(bs.totalCurrentAssets, 2)}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pl-8 pr-5 text-[#334155]">Tiền và tương đương tiền (111, 112)</td>
                      <td className="py-2.5 px-5 text-right font-mono tabular-nums">
                        {formatNumber(bs.cashAndEquivalents, 2)}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pl-8 pr-5 text-[#334155]">Phải thu khách hàng (131)</td>
                      <td className="py-2.5 px-5 text-right font-mono tabular-nums">
                        {formatNumber(bs.receivables, 2)}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pl-8 pr-5 text-[#334155]">Hàng tồn kho (156)</td>
                      <td className="py-2.5 px-5 text-right font-mono tabular-nums">
                        {formatNumber(bs.inventory, 2)}
                      </td>
                    </tr>
                    <tr className="bg-[#F8FAFC]/60 font-semibold text-[#0F172A]">
                      <td className="py-2.5 px-5">B. Tài sản dài hạn</td>
                      <td className="py-2.5 px-5 text-right font-mono tabular-nums">
                        {formatNumber(bs.totalNonCurrentAssets, 2)}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pl-8 pr-5 text-[#334155]">Nguyên giá TSCĐ hữu hình (211)</td>
                      <td className="py-2.5 px-5 text-right font-mono tabular-nums">
                        {formatNumber(bs.fixedAssetsGross, 2)}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pl-8 pr-5 text-[#334155]">Hao mòn lũy kế (214)</td>
                      <td className="py-2.5 px-5 text-right font-mono tabular-nums text-[#B91C1C]">
                        ({formatNumber(Math.abs(bs.accumulatedDepreciation), 2)})
                      </td>
                    </tr>
                    <tr className="bg-[#0F2942] text-white font-semibold">
                      <td className="py-3 px-5">Tổng cộng Tài sản</td>
                      <td className="py-3 px-5 text-right font-mono tabular-nums">
                        {formatNumber(bs.totalAssets, 2)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Liabilities & Equity */}
              <div className="border border-[#E2E8F0] rounded-xl overflow-hidden bg-white">
                <div className="px-5 py-3 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#0F172A]">Nguồn vốn</h3>
                  <span className="text-xs font-mono text-[#64748B]">Tỷ VND</span>
                </div>
                <table className="w-full text-sm border-collapse">
                  <tbody className="divide-y divide-[#F1F5F9]">
                    <tr className="bg-[#F8FAFC]/60 font-semibold text-[#0F172A]">
                      <td className="py-2.5 px-5">C. Nợ phải trả</td>
                      <td className="py-2.5 px-5 text-right font-mono tabular-nums">
                        {formatNumber(bs.totalLiabilities, 2)}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pl-8 pr-5 text-[#334155]">Phải trả người bán (331)</td>
                      <td className="py-2.5 px-5 text-right font-mono tabular-nums">
                        {formatNumber(bs.payables, 2)}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pl-8 pr-5 text-[#334155]">Thuế và khoản phải nộp (333)</td>
                      <td className="py-2.5 px-5 text-right font-mono tabular-nums">
                        {formatNumber(bs.taxesPayable, 2)}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pl-8 pr-5 text-[#334155]">Vay và nợ thuê tài chính (341)</td>
                      <td className="py-2.5 px-5 text-right font-mono tabular-nums">
                        {formatNumber(bs.shortAndLongDebt, 2)}
                      </td>
                    </tr>
                    <tr className="bg-[#F8FAFC]/60 font-semibold text-[#0F172A]">
                      <td className="py-2.5 px-5">D. Vốn chủ sở hữu</td>
                      <td className="py-2.5 px-5 text-right font-mono tabular-nums">
                        {formatNumber(bs.totalEquity, 2)}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pl-8 pr-5 text-[#334155]">Vốn đầu tư của chủ sở hữu (411)</td>
                      <td className="py-2.5 px-5 text-right font-mono tabular-nums">
                        {formatNumber(bs.paidInCapital, 2)}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pl-8 pr-5 text-[#334155]">LNST chưa phân phối (421 + KQKD)</td>
                      <td className="py-2.5 px-5 text-right font-mono tabular-nums">
                        {formatNumber(bs.retainedEarnings, 2)}
                      </td>
                    </tr>
                    <tr className="bg-[#0F2942] text-white font-semibold">
                      <td className="py-3 px-5">Tổng cộng Nguồn vốn</td>
                      <td className="py-3 px-5 text-right font-mono tabular-nums">
                        {formatNumber(bs.totalLiabilitiesAndEquity, 2)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'income_statement' && (
            <div className="border border-[#E2E8F0] rounded-xl overflow-hidden bg-white overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-xs text-[#475569]">
                    <th className="py-3 px-5 text-left font-semibold">Chỉ tiêu (Mẫu B02-DN)</th>
                    <th className="py-3 px-4 text-left font-semibold">Mã TK</th>
                    <th className="py-3 px-5 text-right font-semibold">FY 2026 (tỷ VND)</th>
                    <th className="py-3 px-5 text-right font-semibold">Tỷ trọng / DT</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  <tr className="font-semibold text-[#0F172A]">
                    <td className="py-3 px-5">1. Doanh thu bán hàng và cung cấp dịch vụ</td>
                    <td className="py-3 px-4 font-mono text-xs text-[#64748B]">511</td>
                    <td className="py-3 px-5 text-right font-mono tabular-nums">{formatNumber(inc.revenue, 2)}</td>
                    <td className="py-3 px-5 text-right font-mono tabular-nums">100,0%</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-5 text-[#334155]">2. Giá vốn hàng bán</td>
                    <td className="py-2.5 px-4 font-mono text-xs text-[#64748B]">632</td>
                    <td className="py-2.5 px-5 text-right font-mono tabular-nums text-[#B91C1C]">({formatNumber(inc.cogs, 2)})</td>
                    <td className="py-2.5 px-5 text-right font-mono tabular-nums">{pctOfRev(inc.cogs)}</td>
                  </tr>
                  <tr className="bg-[#F8FAFC] font-semibold text-[#0F172A]">
                    <td className="py-2.5 px-5">3. Lợi nhuận gộp</td>
                    <td className="py-2.5 px-4 font-mono text-xs text-[#64748B]">—</td>
                    <td className="py-2.5 px-5 text-right font-mono tabular-nums">{formatNumber(inc.grossProfit, 2)}</td>
                    <td className="py-2.5 px-5 text-right font-mono tabular-nums">{formatNumber(inc.grossMarginPct, 1)}%</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-5 text-[#334155]">4. Chi phí bán hàng</td>
                    <td className="py-2.5 px-4 font-mono text-xs text-[#64748B]">641</td>
                    <td className="py-2.5 px-5 text-right font-mono tabular-nums text-[#B91C1C]">({formatNumber(inc.sellingExpense, 2)})</td>
                    <td className="py-2.5 px-5 text-right font-mono tabular-nums">{pctOfRev(inc.sellingExpense)}</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-5 text-[#334155]">5. Chi phí quản lý doanh nghiệp</td>
                    <td className="py-2.5 px-4 font-mono text-xs text-[#64748B]">642</td>
                    <td className="py-2.5 px-5 text-right font-mono tabular-nums text-[#B91C1C]">({formatNumber(inc.adminExpense, 2)})</td>
                    <td className="py-2.5 px-5 text-right font-mono tabular-nums">{pctOfRev(inc.adminExpense)}</td>
                  </tr>
                  <tr className="bg-[#F8FAFC] font-semibold text-[#0F172A]">
                    <td className="py-2.5 px-5">6. Lợi nhuận thuần từ HĐKD (EBIT)</td>
                    <td className="py-2.5 px-4 font-mono text-xs text-[#64748B]">—</td>
                    <td className="py-2.5 px-5 text-right font-mono tabular-nums">{formatNumber(inc.ebit, 2)}</td>
                    <td className="py-2.5 px-5 text-right font-mono tabular-nums">{pctOfRev(inc.ebit)}</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-5 text-[#334155]">7. Chi phí tài chính (lãi vay)</td>
                    <td className="py-2.5 px-4 font-mono text-xs text-[#64748B]">635</td>
                    <td className="py-2.5 px-5 text-right font-mono tabular-nums text-[#B91C1C]">({formatNumber(inc.financeExpense, 2)})</td>
                    <td className="py-2.5 px-5 text-right font-mono tabular-nums">{pctOfRev(inc.financeExpense)}</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-5 font-semibold text-[#0F172A]">8. Lợi nhuận trước thuế</td>
                    <td className="py-2.5 px-4 font-mono text-xs text-[#64748B]">—</td>
                    <td className="py-2.5 px-5 text-right font-mono font-semibold tabular-nums">{formatNumber(inc.profitBeforeTax, 2)}</td>
                    <td className="py-2.5 px-5 text-right font-mono tabular-nums">{pctOfRev(inc.profitBeforeTax)}</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-5 text-[#334155]">9. Chi phí thuế thu nhập doanh nghiệp</td>
                    <td className="py-2.5 px-4 font-mono text-xs text-[#64748B]">821</td>
                    <td className="py-2.5 px-5 text-right font-mono tabular-nums text-[#B91C1C]">({formatNumber(inc.incomeTax, 2)})</td>
                    <td className="py-2.5 px-5 text-right font-mono tabular-nums">{pctOfRev(inc.incomeTax)}</td>
                  </tr>
                  <tr className="bg-[#0F2942] text-white font-semibold">
                    <td className="py-3 px-5">10. Lợi nhuận sau thuế thu nhập doanh nghiệp</td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-300">421</td>
                    <td className="py-3 px-5 text-right font-mono tabular-nums">{formatNumber(inc.netIncome, 2)}</td>
                    <td className="py-3 px-5 text-right font-mono tabular-nums">{formatNumber(inc.netMarginPct, 1)}%</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}

          {tab === 'cash_flow' && (
            <div className="border border-[#E2E8F0] rounded-xl overflow-hidden bg-white">
              <div className="px-5 py-3 bg-[#F8FAFC] border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-[#0F172A]">
                  Lưu chuyển tiền tệ — Phương pháp trực tiếp (B03-DN)
                </h3>
                <span className="text-xs font-medium text-[#047857]">
                  {cf.isReconciled ? 'Đã đối chiếu khớp số dư tiền 111 + 112' : 'Cần kiểm tra đối chiếu'}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#E2E8F0] border-b border-[#E2E8F0]">
                <div className="p-5">
                  <span className="text-xs text-[#64748B]">Hoạt động kinh doanh (CFO)</span>
                  <p className={`mt-1 font-mono text-xl font-semibold tabular-nums ${cf.operatingCashFlow >= 0 ? 'text-[#047857]' : 'text-[#B91C1C]'}`}>
                    {cf.operatingCashFlow >= 0 ? '+' : ''}
                    {formatNumber(cf.operatingCashFlow, 2)} tỷ
                  </p>
                </div>
                <div className="p-5">
                  <span className="text-xs text-[#64748B]">Hoạt động đầu tư (CFI)</span>
                  <p className={`mt-1 font-mono text-xl font-semibold tabular-nums ${cf.investingCashFlow >= 0 ? 'text-[#047857]' : 'text-[#B91C1C]'}`}>
                    {cf.investingCashFlow >= 0 ? '+' : ''}
                    {formatNumber(cf.investingCashFlow, 2)} tỷ
                  </p>
                </div>
                <div className="p-5">
                  <span className="text-xs text-[#64748B]">Hoạt động tài chính (CFF)</span>
                  <p className={`mt-1 font-mono text-xl font-semibold tabular-nums ${cf.financingCashFlow >= 0 ? 'text-[#047857]' : 'text-[#B91C1C]'}`}>
                    {cf.financingCashFlow >= 0 ? '+' : ''}
                    {formatNumber(cf.financingCashFlow, 2)} tỷ
                  </p>
                </div>
              </div>

              <table className="w-full text-sm border-collapse">
                <tbody className="divide-y divide-[#F1F5F9]">
                  {cf.items.map((item) => (
                    <tr key={`${item.category}-${item.label}`}>
                      <td className="py-2.5 px-5 text-[#334155]">{item.label}</td>
                      <td className="py-2.5 px-4 text-xs text-[#64748B]">
                        {item.category === 'operating'
                          ? 'Kinh doanh'
                          : item.category === 'investing'
                            ? 'Đầu tư'
                            : 'Tài chính'}
                      </td>
                      <td
                        className={`py-2.5 px-5 text-right font-mono tabular-nums ${
                          item.amount >= 0 ? 'text-[#047857]' : 'text-[#B91C1C]'
                        }`}
                      >
                        {item.amount >= 0 ? '+' : ''}
                        {formatNumber(item.amount, 2)}
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-[#0F2942] text-white font-semibold">
                    <td className="py-3 px-5" colSpan={2}>
                      Tiền và tương đương tiền cuối kỳ (Khớp B01-DN: {formatNumber(cf.balanceSheetCash, 2)} tỷ)
                    </td>
                    <td className="py-3 px-5 text-right font-mono tabular-nums">
                      {formatNumber(cf.endingCash, 2)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}

          {tab === 'journal' && (
            <div className="space-y-6">
              {/* General Journal */}
              <div className="border border-[#E2E8F0] rounded-xl overflow-hidden bg-white">
                <div className="px-5 py-3 bg-[#F8FAFC] border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-[#0F172A]">
                    Sổ nhật ký chung ({entries.length} bút toán)
                  </h3>
                  <button
                    type="button"
                    onClick={onResetDefault}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#475569] hover:text-[#0F172A] cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Khôi phục sổ mẫu FY 2026</span>
                  </button>
                </div>

                <div className="overflow-x-auto max-h-[340px] overflow-y-auto">
                  <table className="w-full text-xs border-collapse">
                    <thead className="sticky top-0 bg-white border-b border-[#E2E8F0] text-[#475569]">
                      <tr>
                        <th className="py-2.5 px-4 text-left font-semibold whitespace-nowrap">Ngày</th>
                        <th className="py-2.5 px-3 text-left font-semibold whitespace-nowrap">Số CT</th>
                        <th className="py-2.5 px-4 text-left font-semibold">Diễn giải</th>
                        <th className="py-2.5 px-3 text-center font-semibold whitespace-nowrap">Nợ</th>
                        <th className="py-2.5 px-3 text-center font-semibold whitespace-nowrap">Có</th>
                        <th className="py-2.5 px-4 text-right font-semibold whitespace-nowrap">Số tiền (tỷ)</th>
                        <th className="py-2.5 px-3 text-right font-semibold">Xóa</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F1F5F9]">
                      {entries.map((entry) => (
                        <tr key={entry.id} className="hover:bg-[#F8FAFC]">
                          <td className="py-2.5 px-4 font-mono text-[#475569] whitespace-nowrap">{entry.date}</td>
                          <td className="py-2.5 px-3 font-mono font-medium text-[#0F172A] whitespace-nowrap">{entry.voucherNo}</td>
                          <td className="py-2.5 px-4 text-[#0F172A]">{entry.description}</td>
                          <td className="py-2.5 px-3 text-center font-mono font-semibold text-[#0F2942]">{entry.debitAccount}</td>
                          <td className="py-2.5 px-3 text-center font-mono font-semibold text-[#475569]">{entry.creditAccount}</td>
                          <td className="py-2.5 px-4 text-right font-mono font-semibold text-[#0F172A] tabular-nums whitespace-nowrap">
                            {formatNumber(entry.amount, 2)}
                          </td>
                          <td className="py-2.5 px-3 text-right">
                            {!entry.isDefault ? (
                              <button
                                type="button"
                                aria-label={`Xóa chứng từ ${entry.voucherNo}`}
                                onClick={() => onDeleteEntry(entry.id)}
                                className="p-1 text-[#64748B] hover:text-[#B91C1C] rounded cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            ) : (
                              <span className="text-[#CBD5E1]">—</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Trial Balance */}
              <div className="border border-[#E2E8F0] rounded-xl overflow-hidden bg-white overflow-x-auto">
                <div className="px-5 py-3 bg-[#F8FAFC] border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-[#0F172A]">Bảng cân đối số phát sinh</h3>
                  <span className="text-xs font-medium text-[#047857]">
                    {bundle.isTrialBalanced
                      ? 'Tổng Nợ = Tổng Có (Cân đối)'
                      : 'Cảnh báo lệch bảng cân đối'}
                  </span>
                </div>
                <table className="w-full text-xs border-collapse">
                  <thead className="border-b border-[#E2E8F0] text-[#475569]">
                    <tr>
                      <th className="py-2.5 px-4 text-left font-semibold">Số TK</th>
                      <th className="py-2.5 px-4 text-left font-semibold">Tên tài khoản</th>
                      <th className="py-2.5 px-4 text-right font-semibold">PS Nợ</th>
                      <th className="py-2.5 px-4 text-right font-semibold">PS Có</th>
                      <th className="py-2.5 px-4 text-right font-semibold">Dư cuối Nợ</th>
                      <th className="py-2.5 px-4 text-right font-semibold">Dư cuối Có</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F9] font-mono tabular-nums">
                    {bundle.trialBalance.map((row) => (
                      <tr key={row.code}>
                        <td className="py-2 px-4 font-semibold text-[#0F2942]">{row.code}</td>
                        <td className="py-2 px-4 font-sans text-[#0F172A]">{row.name}</td>
                        <td className="py-2 px-4 text-right text-[#334155]">{formatNumber(row.debitMovement, 2)}</td>
                        <td className="py-2 px-4 text-right text-[#334155]">{formatNumber(row.creditMovement, 2)}</td>
                        <td className="py-2 px-4 text-right text-[#0F172A] font-medium">{formatNumber(row.endingDebit, 2)}</td>
                        <td className="py-2 px-4 text-right text-[#0F172A] font-medium">{formatNumber(row.endingCredit, 2)}</td>
                      </tr>
                    ))}
                    <tr className="bg-[#0F2942] text-white font-semibold">
                      <td className="py-2.5 px-4 font-sans" colSpan={2}>
                        Tổng cộng
                      </td>
                      <td className="py-2.5 px-4 text-right">{formatNumber(bundle.totalDebitMovement, 2)}</td>
                      <td className="py-2.5 px-4 text-right">{formatNumber(bundle.totalCreditMovement, 2)}</td>
                      <td className="py-2.5 px-4 text-right">{formatNumber(bundle.totalEndingDebit, 2)}</td>
                      <td className="py-2.5 px-4 text-right">{formatNumber(bundle.totalEndingCredit, 2)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
