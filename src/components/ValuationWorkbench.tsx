import { useMemo, useState } from 'react';
import { Bookmark, Download, RefreshCw, Trash2 } from 'lucide-react';
import type { DcfInputs, LiquidityInputs, SavedScenario } from '../types/finance';
import {
  buildSensitivityMatrix,
  buildValuationCsv,
  calculateDcfValuation,
  calculateFinancialHealth,
  formatBillionVnd,
  formatNumber,
} from '../utils/financeEngine';

interface ValuationWorkbenchProps {
  dcfInputs: DcfInputs;
  onChangeDcf: (next: DcfInputs) => void;
  liquidityInputs: LiquidityInputs;
  onChangeLiquidity: (next: LiquidityInputs) => void;
  liveRiskFreeRate: number;
  savedScenarios: SavedScenario[];
  onSaveScenario: (scenario: SavedScenario) => void;
  onLoadScenario: (inputs: DcfInputs) => void;
  onDeleteScenario: (id: string) => void;
  activeTab: 'dcf' | 'liquidity';
  onChangeTab: (tab: 'dcf' | 'liquidity') => void;
}

function NumberField({
  id,
  label,
  value,
  onChange,
  step = '0.1',
  unit,
}: {
  id: string;
  label: string;
  value: number;
  onChange: (val: number) => void;
  step?: string;
  unit?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-medium text-[#475569] mb-1">
        {label} {unit ? <span className="text-[#94A3B8]">({unit})</span> : null}
      </label>
      <input
        id={id}
        type="number"
        step={step}
        value={Number.isFinite(value) ? value : 0}
        onChange={(e) => {
          const parsed = Number(e.target.value);
          onChange(Number.isFinite(parsed) ? parsed : 0);
        }}
        className="w-full h-10 px-3 text-sm font-mono tabular-nums rounded-lg border border-[#CBD5E1] bg-white text-[#0F172A]"
      />
    </div>
  );
}

export function ValuationWorkbench({
  dcfInputs,
  onChangeDcf,
  liquidityInputs,
  onChangeLiquidity,
  liveRiskFreeRate,
  savedScenarios,
  onSaveScenario,
  onLoadScenario,
  onDeleteScenario,
  activeTab,
  onChangeTab,
}: ValuationWorkbenchProps) {
  const [saveNotice, setSaveNotice] = useState('');

  const dcfResult = useMemo(() => calculateDcfValuation(dcfInputs), [dcfInputs]);
  const sensitivity = useMemo(() => buildSensitivityMatrix(dcfInputs), [dcfInputs]);
  const health = useMemo(() => calculateFinancialHealth(liquidityInputs), [liquidityInputs]);

  const maxBarFcff = useMemo(() => {
    if (!dcfResult.valid || dcfResult.rows.length === 0) return 1;
    return Math.max(...dcfResult.rows.map((r) => Math.max(r.ebitda, r.fcff, 1)));
  }, [dcfResult]);

  const handleSave = () => {
    if (!dcfResult.valid) return;
    const scenario: SavedScenario = {
      id: `sc-${Date.now()}`,
      savedAt: Date.now(),
      inputs: { ...dcfInputs },
      enterpriseValue: dcfResult.enterpriseValue,
      equityValue: dcfResult.equityValue,
      waccPct: dcfResult.waccPct,
    };
    onSaveScenario(scenario);
    setSaveNotice(`Đã lưu kịch bản "${dcfInputs.companyName || 'Doanh nghiệp mẫu'}".`);
    window.setTimeout(() => setSaveNotice(''), 3500);
  };

  const handleExportCsv = () => {
    if (!dcfResult.valid) return;
    const csv = buildValuationCsv(dcfInputs, dcfResult);
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `moonro-dcf-${Date.now()}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const healthMetrics = [
    health.currentRatio,
    health.quickRatio,
    health.interestCoverage,
    health.dscr,
    health.cashConversionCycle,
  ];

  return (
    <section id="dinh-gia" className="scroll-mt-16 mx-auto max-w-[1280px] px-5 lg:px-8 py-14 lg:py-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E2E8F0]">
        <div>
          <h2 className="font-display text-2xl lg:text-3xl font-semibold text-[#0F172A] tracking-tight">
            Bàn làm việc định giá &amp; sức khỏe tài chính
          </h2>
          <p className="mt-1.5 text-sm text-[#475569]">
            Mô hình chiết khấu dòng tiền tự do (DCF), tính chi phí vốn WACC theo lợi suất TPCP 10Y
            trực tiếp và đánh giá khả năng trả nợ doanh nghiệp.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#E2E8F0]/70 rounded-lg shrink-0" role="tablist" aria-label="Chọn công cụ phân tích">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'dcf'}
            onClick={() => onChangeTab('dcf')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'dcf'
                ? 'bg-white text-[#0F2942]'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            Định giá DCF &amp; WACC
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'liquidity'}
            onClick={() => onChangeTab('liquidity')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'liquidity'
                ? 'bg-white text-[#0F2942]'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            Thanh khoản &amp; Trả nợ
          </button>
        </div>
      </div>

      {activeTab === 'dcf' ? (
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Inputs Panel */}
          <div className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-xl p-5 lg:p-6 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#0F172A]">Tham số giả định</h3>
              <button
                type="button"
                onClick={() =>
                  onChangeDcf({
                    ...dcfInputs,
                    riskFreeRatePct: Number(liveRiskFreeRate.toFixed(3)),
                  })
                }
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F2942] hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Đồng bộ TPCP 10Y ({formatNumber(liveRiskFreeRate, 3)}%)</span>
              </button>
            </div>

            <div>
              <label htmlFor="dcf-company" className="block text-xs font-medium text-[#475569] mb-1">
                Tên doanh nghiệp / Dự án
              </label>
              <input
                id="dcf-company"
                type="text"
                value={dcfInputs.companyName}
                onChange={(e) => onChangeDcf({ ...dcfInputs, companyName: e.target.value })}
                className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1] bg-white text-[#0F172A]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <NumberField
                id="dcf-rev"
                label="Doanh thu cơ sở"
                unit="tỷ"
                step="50"
                value={dcfInputs.baseRevenue}
                onChange={(v) => onChangeDcf({ ...dcfInputs, baseRevenue: v })}
              />
              <NumberField
                id="dcf-growth"
                label="Tăng trưởng/năm"
                unit="%"
                value={dcfInputs.revenueGrowthPct}
                onChange={(v) => onChangeDcf({ ...dcfInputs, revenueGrowthPct: v })}
              />
              <NumberField
                id="dcf-ebitda"
                label="Biên EBITDA"
                unit="%"
                value={dcfInputs.ebitdaMarginPct}
                onChange={(v) => onChangeDcf({ ...dcfInputs, ebitdaMarginPct: v })}
              />
              <NumberField
                id="dcf-reinvest"
                label="CapEx & VLĐ"
                unit="% DT"
                value={dcfInputs.capexAndNwcPct}
                onChange={(v) => onChangeDcf({ ...dcfInputs, capexAndNwcPct: v })}
              />
              <NumberField
                id="dcf-rf"
                label="Lãi suất phi rủi ro"
                unit="%"
                step="0.05"
                value={dcfInputs.riskFreeRatePct}
                onChange={(v) => onChangeDcf({ ...dcfInputs, riskFreeRatePct: v })}
              />
              <NumberField
                id="dcf-erp"
                label="Phần bù rủi ro"
                unit="%"
                value={dcfInputs.equityRiskPremiumPct}
                onChange={(v) => onChangeDcf({ ...dcfInputs, equityRiskPremiumPct: v })}
              />
              <NumberField
                id="dcf-beta"
                label="Hệ số Beta"
                step="0.05"
                value={dcfInputs.beta}
                onChange={(v) => onChangeDcf({ ...dcfInputs, beta: v })}
              />
              <NumberField
                id="dcf-kd"
                label="Lãi vay trước thuế"
                unit="%"
                value={dcfInputs.costOfDebtPct}
                onChange={(v) => onChangeDcf({ ...dcfInputs, costOfDebtPct: v })}
              />
              <NumberField
                id="dcf-debt-w"
                label="Tỷ trọng Nợ/Vốn"
                unit="%"
                step="1"
                value={dcfInputs.debtToCapitalPct}
                onChange={(v) => onChangeDcf({ ...dcfInputs, debtToCapitalPct: v })}
              />
              <NumberField
                id="dcf-tax"
                label="Thuế TNDN"
                unit="%"
                step="1"
                value={dcfInputs.taxRatePct}
                onChange={(v) => onChangeDcf({ ...dcfInputs, taxRatePct: v })}
              />
              <NumberField
                id="dcf-g"
                label="Tăng trưởng dài hạn"
                unit="%"
                value={dcfInputs.terminalGrowthPct}
                onChange={(v) => onChangeDcf({ ...dcfInputs, terminalGrowthPct: v })}
              />
              <NumberField
                id="dcf-netdebt"
                label="Nợ ròng (Net Debt)"
                unit="tỷ"
                step="20"
                value={dcfInputs.netDebt}
                onChange={(v) => onChangeDcf({ ...dcfInputs, netDebt: v })}
              />
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={!dcfResult.valid}
                onClick={handleSave}
                className="flex-1 h-10 inline-flex items-center justify-center gap-1.5 px-4 text-sm font-semibold text-white bg-[#0F2942] rounded-lg hover:bg-[#173B5E] disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap cursor-pointer"
              >
                <Bookmark className="w-4 h-4" />
                <span>Lưu kịch bản</span>
              </button>

              <button
                type="button"
                disabled={!dcfResult.valid}
                onClick={handleExportCsv}
                className="h-10 inline-flex items-center justify-center gap-1.5 px-4 text-sm font-semibold text-[#0F172A] bg-white border border-[#CBD5E1] rounded-lg hover:bg-[#F1F5F9] disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Xuất CSV</span>
              </button>
            </div>

            {saveNotice && (
              <p className="text-xs font-medium text-[#047857]" role="status">
                {saveNotice}
              </p>
            )}
          </div>

          {/* Right: Results, Chart, Sensitivity & Saved Scenarios */}
          <div className="lg:col-span-7 space-y-6">
            {!dcfResult.valid ? (
              <div role="alert" className="bg-[#FEF2F2] border border-[#FECACA] rounded-xl p-6 text-sm text-[#991B1B]">
                <strong>Tham số chưa hợp lệ:</strong> {dcfResult.errorMessage}
              </div>
            ) : (
              <>
                {/* Key Valuation KPI Row */}
                <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 lg:p-6 grid grid-cols-2 sm:grid-cols-4 gap-5">
                  <div>
                    <span className="text-xs text-[#64748B]">WACC</span>
                    <p
                      data-testid="dcf-wacc-value"
                      className="mt-1 font-mono text-2xl font-semibold text-[#0F2942] tabular-nums"
                    >
                      {formatNumber(dcfResult.waccPct, 2)}%
                    </p>
                  </div>
                  <div>
                    <span className="text-xs text-[#64748B]">Giá trị DN (EV)</span>
                    <p
                      data-testid="dcf-ev-value"
                      className="mt-1 font-mono text-lg xl:text-xl font-semibold text-[#0F172A] tabular-nums whitespace-nowrap"
                    >
                      {formatBillionVnd(dcfResult.enterpriseValue)}
                    </p>
                  </div>
                  <div>
                    <span className="text-xs text-[#64748B]">Giá trị VCSH</span>
                    <p className="mt-1 font-mono text-lg xl:text-xl font-semibold text-[#047857] tabular-nums whitespace-nowrap">
                      {formatBillionVnd(dcfResult.equityValue)}
                    </p>
                  </div>
                  <div>
                    <span className="text-xs text-[#64748B]">EV / EBITDA</span>
                    <p className="mt-1 font-mono text-2xl font-semibold text-[#0F172A] tabular-nums">
                      {formatNumber(dcfResult.evToEbitda, 2)}x
                    </p>
                  </div>
                </div>

                {/* 5-Year EBITDA & FCFF Projection SVG Chart */}
                <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 lg:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                    <h3 className="text-sm font-bold text-[#0F172A]">
                      Dự phóng EBITDA &amp; dòng tiền tự do (FCFF) 5 năm
                    </h3>
                    <div className="flex items-center gap-4 text-xs text-[#475569]">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-xs bg-[#CBD5E1]" aria-hidden="true" />
                        EBITDA
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-xs bg-[#0F2942]" aria-hidden="true" />
                        FCFF
                      </span>
                    </div>
                  </div>

                  <svg
                    viewBox="0 0 600 185"
                    className="w-full h-auto block"
                    role="img"
                    aria-label="Biểu đồ dự phóng EBITDA và dòng tiền tự do FCFF 5 năm"
                  >
                    {[0, 0.5, 1].map((r) => {
                      const y = 16 + r * 130;
                      const labelVal = maxBarFcff * (1 - r);
                      return (
                        <g key={r}>
                          <line x1="48" y1={y} x2="588" y2={y} stroke="#E2E8F0" strokeDasharray="3 3" />
                          <text x="42" y={y + 4} textAnchor="end" fontSize="10" fill="#64748B" className="font-mono">
                            {formatNumber(labelVal, 0)}
                          </text>
                        </g>
                      );
                    })}

                    {dcfResult.rows.map((row, idx) => {
                      const groupX = 76 + idx * 102;
                      const ebitdaH = Math.max(2, (Math.max(row.ebitda, 0) / maxBarFcff) * 130);
                      const fcffH = Math.max(2, (Math.max(row.fcff, 0) / maxBarFcff) * 130);
                      return (
                        <g key={row.year}>
                          <rect
                            x={groupX}
                            y={146 - ebitdaH}
                            width="26"
                            height={ebitdaH}
                            rx="2"
                            fill="#CBD5E1"
                          />
                          <rect
                            x={groupX + 30}
                            y={146 - fcffH}
                            width="26"
                            height={fcffH}
                            rx="2"
                            fill="#0F2942"
                          />
                          <text
                            x={groupX + 28}
                            y="166"
                            textAnchor="middle"
                            fontSize="11"
                            fill="#475569"
                          >
                            Năm {row.year}
                          </text>
                          <text
                            x={groupX + 43}
                            y={Math.max(12, 142 - fcffH)}
                            textAnchor="middle"
                            fontSize="9.5"
                            fill="#0F2942"
                            className="font-mono font-medium"
                          >
                            {formatNumber(row.fcff, 0)}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>

                {/* Sensitivity Matrix: WACC vs Terminal Growth */}
                <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 lg:p-6 overflow-x-auto">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
                    <h3 className="text-sm font-bold text-[#0F172A]">
                      Ma trận độ nhạy Giá trị doanh nghiệp (tỷ VND)
                    </h3>
                    <span className="text-xs text-[#64748B]">WACC × Tăng trưởng dài hạn (g)</span>
                  </div>

                  <table className="w-full text-xs border-collapse font-mono tabular-nums">
                    <thead>
                      <tr className="border-b border-[#CBD5E1] text-[#475569]">
                        <th className="py-2 pr-3 text-left font-sans font-medium">WACC \ g</th>
                        {sensitivity.growthSteps.map((gVal) => (
                          <th key={gVal} className="py-2 px-3 text-right font-semibold">
                            {formatNumber(gVal, 2)}%
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F1F5F9]">
                      {sensitivity.waccSteps.map((wVal, rIdx) => (
                        <tr key={wVal}>
                          <td className="py-2.5 pr-3 font-semibold text-[#0F172A]">
                            {formatNumber(wVal, 2)}%
                          </td>
                          {sensitivity.values[rIdx].map((cell, cIdx) => {
                            const isCenter = rIdx === 2 && cIdx === 1;
                            return (
                              <td
                                key={`${rIdx}-${cIdx}`}
                                className={`py-2.5 px-3 text-right ${
                                  isCenter
                                    ? 'text-[#0F2942] font-semibold'
                                    : 'text-[#0F172A]'
                                }`}
                              >
                                {isCenter ? (
                                  <span className="inline-block px-2 py-0.5 rounded bg-[#0F2942] text-white">
                                    {cell !== null ? formatNumber(cell, 0) : '—'}
                                  </span>
                                ) : cell !== null ? (
                                  formatNumber(cell, 0)
                                ) : (
                                  '—'
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {/* Saved Scenarios List */}
            {savedScenarios.length > 0 && (
              <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
                <div className="px-5 py-3 border-b border-[#E2E8F0] flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#0F172A]">Kịch bản đã lưu</h3>
                  <span className="text-xs font-mono text-[#64748B]">
                    {savedScenarios.length} kịch bản
                  </span>
                </div>
                <ul className="divide-y divide-[#F1F5F9]">
                  {savedScenarios.map((sc) => (
                    <li
                      key={sc.id}
                      className="px-5 py-3 flex items-center justify-between gap-4 text-xs"
                    >
                      <button
                        type="button"
                        onClick={() => onLoadScenario(sc.inputs)}
                        className="text-left flex-1 min-w-0 cursor-pointer hover:underline underline-offset-2"
                      >
                        <div className="font-semibold text-[#0F172A] truncate">
                          {sc.inputs.companyName || 'Doanh nghiệp mẫu'}
                        </div>
                        <div className="mt-0.5 font-mono text-[#475569] tabular-nums">
                          EV {formatBillionVnd(sc.enterpriseValue)} · WACC{' '}
                          {formatNumber(sc.waccPct, 2)}%
                        </div>
                      </button>

                      <button
                        type="button"
                        aria-label={`Xóa kịch bản ${sc.inputs.companyName}`}
                        onClick={() => onDeleteScenario(sc.id)}
                        className="p-1.5 text-[#64748B] hover:text-[#B91C1C] rounded cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-xl p-5 lg:p-6 space-y-4">
            <h3 className="text-sm font-bold text-[#0F172A]">Số liệu báo cáo tài chính (tỷ VND)</h3>
            <div className="grid grid-cols-2 gap-3.5">
              <NumberField
                id="liq-ca"
                label="Tài sản ngắn hạn"
                step="10"
                value={liquidityInputs.currentAssets}
                onChange={(v) => onChangeLiquidity({ ...liquidityInputs, currentAssets: v })}
              />
              <NumberField
                id="liq-inv"
                label="Hàng tồn kho"
                step="10"
                value={liquidityInputs.inventory}
                onChange={(v) => onChangeLiquidity({ ...liquidityInputs, inventory: v })}
              />
              <NumberField
                id="liq-cl"
                label="Nợ ngắn hạn"
                step="10"
                value={liquidityInputs.currentLiabilities}
                onChange={(v) => onChangeLiquidity({ ...liquidityInputs, currentLiabilities: v })}
              />
              <NumberField
                id="liq-ebit"
                label="Lợi nhuận EBIT"
                step="10"
                value={liquidityInputs.ebit}
                onChange={(v) => onChangeLiquidity({ ...liquidityInputs, ebit: v })}
              />
              <NumberField
                id="liq-int"
                label="Chi phí lãi vay"
                step="5"
                value={liquidityInputs.interestExpense}
                onChange={(v) => onChangeLiquidity({ ...liquidityInputs, interestExpense: v })}
              />
              <NumberField
                id="liq-prin"
                label="Nợ gốc đến hạn"
                step="10"
                value={liquidityInputs.principalDue}
                onChange={(v) => onChangeLiquidity({ ...liquidityInputs, principalDue: v })}
              />
              <NumberField
                id="liq-dep"
                label="Khấu hao (D&A)"
                step="5"
                value={liquidityInputs.depreciation}
                onChange={(v) => onChangeLiquidity({ ...liquidityInputs, depreciation: v })}
              />
              <NumberField
                id="liq-dso"
                label="Ngày thu tiền (DSO)"
                step="1"
                value={liquidityInputs.dso}
                onChange={(v) => onChangeLiquidity({ ...liquidityInputs, dso: v })}
              />
              <NumberField
                id="liq-dio"
                label="Ngày tồn kho (DIO)"
                step="1"
                value={liquidityInputs.dio}
                onChange={(v) => onChangeLiquidity({ ...liquidityInputs, dio: v })}
              />
              <NumberField
                id="liq-dpo"
                label="Ngày trả tiền (DPO)"
                step="1"
                value={liquidityInputs.dpo}
                onChange={(v) => onChangeLiquidity({ ...liquidityInputs, dpo: v })}
              />
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-xl divide-y divide-[#E2E8F0]">
            {healthMetrics.map((m) => {
              const colorClass =
                m.status === 'good'
                  ? 'text-[#047857]'
                  : m.status === 'watch'
                    ? 'text-[#B45309]'
                    : 'text-[#B91C1C]';
              return (
                <div
                  key={m.label}
                  className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <h4 className="text-sm font-semibold text-[#0F172A]">{m.label}</h4>
                    <p className="mt-0.5 text-xs text-[#64748B]">{m.benchmark}</p>
                  </div>
                  <div className="sm:text-right">
                    <div className="font-mono text-2xl font-semibold text-[#0F172A] tabular-nums">
                      {m.value !== null ? formatNumber(m.value, m.unit === 'ngày' ? 0 : 2) : '—'}{' '}
                      <span className="text-xs font-sans font-medium text-[#64748B]">{m.unit}</span>
                    </div>
                    <p className={`text-xs font-semibold ${colorClass}`}>{m.statusText}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
