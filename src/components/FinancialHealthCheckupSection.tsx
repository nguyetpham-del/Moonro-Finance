import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Eye,
  FileSpreadsheet,
  ShieldCheck,
} from 'lucide-react';
import type { JournalEntry } from '../types/accounting';
import { buildFinancialStatements } from '../utils/accountingEngine';
import {
  CHECKUP_PACKAGES,
  HEALTH_CHECKUP_SERVICE_LABEL,
  evaluateFinancialHealth,
  type HealthStatus,
} from '../utils/healthCheckup';

interface FinancialHealthCheckupSectionProps {
  entries: JournalEntry[];
  onOpenConsult: (presetService: string) => void;
  onJumpToAccounting: () => void;
}

function StatusIndicator({ status, label }: { status: HealthStatus; label: string }) {
  if (status === 'good') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#047857] whitespace-nowrap">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </span>
    );
  }
  if (status === 'watch') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B45309] whitespace-nowrap">
        <Eye className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B91C1C] whitespace-nowrap">
      <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}

export function FinancialHealthCheckupSection({
  entries,
  onOpenConsult,
  onJumpToAccounting,
}: FinancialHealthCheckupSectionProps) {
  const [selectedPillarId, setSelectedPillarId] = useState<string>('liquidity');

  const bundle = useMemo(() => buildFinancialStatements(entries), [entries]);
  const report = useMemo(() => evaluateFinancialHealth(bundle), [bundle]);

  const activePillar =
    report.pillars.find((p) => p.id === selectedPillarId) ?? report.pillars[0];

  return (
    <section
      id="kham-suc-khoe"
      className="scroll-mt-16 bg-white border-y border-[#E2E8F0]"
    >
      <div className="mx-auto max-w-[1280px] px-5 lg:px-8 py-14 lg:py-20 space-y-12">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0F2942]">
              Dịch vụ đặc biệt · Moonro Advisory
            </p>
            <h2 className="mt-2 font-display text-2xl lg:text-3xl font-semibold text-[#0F172A] tracking-tight">
              Gói khám sức khỏe tài chính doanh nghiệp
            </h2>
            <p className="mt-2.5 text-[15px] leading-relaxed text-[#475569]">
              Chương trình rà soát chuyên sâu kết hợp chuẩn mực kế toán tài chính (VAS), phân tích
              dòng tiền thực và kiểm tra ngưỡng an toàn nợ vay — giúp ban lãnh đạo phát hiện sớm
              điểm nghẽn trước khi mở rộng đầu tư hoặc huy động vốn.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onJumpToAccounting}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#0F2942] bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg hover:bg-[#F1F5F9] transition-colors whitespace-nowrap cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4" aria-hidden="true" />
              <span>Xem sổ kế toán &amp; BCTC</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenConsult(HEALTH_CHECKUP_SERVICE_LABEL)}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#0F2942] rounded-lg hover:bg-[#173B5E] transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>Đặt lịch khám tài chính</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* 3 Special Service Packages */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {CHECKUP_PACKAGES.map((pkg) => {
            const isHighlighted = Boolean(pkg.highlighted);
            return (
              <article
                key={pkg.id}
                className={`rounded-xl p-6 lg:p-7 flex flex-col justify-between gap-6 border ${
                  isHighlighted
                    ? 'bg-[#0F2942] text-white border-[#0F2942]'
                    : 'bg-[#F8FAFC] text-[#0F172A] border-[#E2E8F0]'
                }`}
              >
                <div className="space-y-4">
                  <div
                    className={`flex items-center justify-between gap-3 text-xs font-medium tracking-wide ${
                      isHighlighted ? 'text-slate-300' : 'text-[#64748B]'
                    }`}
                  >
                    <span className="font-mono">{pkg.code}</span>
                    <span className="whitespace-nowrap">{pkg.turnaround}</span>
                  </div>

                  <div>
                    <h3
                      className={`font-display text-xl font-semibold ${
                        isHighlighted ? 'text-white' : 'text-[#0F172A]'
                      }`}
                    >
                      {pkg.name}
                    </h3>
                    <p
                      className={`mt-2 text-sm leading-relaxed ${
                        isHighlighted ? 'text-slate-200' : 'text-[#475569]'
                      }`}
                    >
                      {pkg.tagline}
                    </p>
                  </div>

                  <dl
                    className={`grid grid-cols-2 gap-4 py-4 border-y ${
                      isHighlighted ? 'border-white/15' : 'border-[#E2E8F0]'
                    }`}
                  >
                    <div>
                      <dt
                        className={`text-xs ${
                          isHighlighted ? 'text-slate-300' : 'text-[#64748B]'
                        }`}
                      >
                        Phạm vi dữ liệu
                      </dt>
                      <dd className="mt-1 text-xs font-semibold">{pkg.dataScope}</dd>
                    </div>
                    <div>
                      <dt
                        className={`text-xs ${
                          isHighlighted ? 'text-slate-300' : 'text-[#64748B]'
                        }`}
                      >
                        Chi phí tham khảo
                      </dt>
                      <dd className="mt-1 font-mono text-xs font-semibold tabular-nums">
                        {pkg.feeReference}
                      </dd>
                    </div>
                  </dl>

                  <ul className="space-y-2.5 text-sm">
                    {pkg.deliverables.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <Check
                          className={`w-4 h-4 mt-0.5 shrink-0 ${
                            isHighlighted ? 'text-emerald-300' : 'text-[#047857]'
                          }`}
                          aria-hidden="true"
                        />
                        <span
                          className={`leading-snug ${
                            isHighlighted ? 'text-slate-100' : 'text-[#334155]'
                          }`}
                        >
                          {item}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-4 pt-2">
                  <p
                    className={`text-xs leading-relaxed ${
                      isHighlighted ? 'text-slate-300' : 'text-[#64748B]'
                    }`}
                  >
                    Phù hợp: {pkg.idealFor}
                  </p>
                  <button
                    type="button"
                    onClick={() => onOpenConsult(pkg.servicePreset)}
                    className={`w-full py-2.5 px-4 text-sm font-semibold rounded-lg transition-colors inline-flex items-center justify-center gap-2 cursor-pointer ${
                      isHighlighted
                        ? 'bg-white text-[#0F2942] hover:bg-slate-100'
                        : 'bg-[#0F2942] text-white hover:bg-[#173B5E]'
                    }`}
                  >
                    <span>{pkg.ctaLabel}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Live Diagnostic Preview tied to actual VAS BCTC */}
        <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl overflow-hidden">
          <div className="px-6 py-5 bg-white border-b border-[#E2E8F0] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <h3 className="text-lg font-semibold text-[#0F172A] inline-flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-[#0F2942] shrink-0" aria-hidden="true" />
                  <span>Bản chẩn đoán nhanh từ số liệu BCTC hiện tại</span>
                </h3>
                <span className="text-xs text-[#64748B]">
                  {report.dataBalanced
                    ? '· CĐKT cân đối & LCTT khớp quỹ'
                    : '· Cần rà soát chênh lệch sổ kế toán'}
                </span>
              </div>
              <p className="text-sm text-[#475569]">
                <strong className="text-[#0F172A]">{report.overallLabel}:</strong>{' '}
                {report.summaryNote}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-6 shrink-0 text-xs font-mono tabular-nums border-t lg:border-t-0 pt-3 lg:pt-0 border-[#E2E8F0]">
              <div>
                <div className="text-[#64748B] font-sans">Đạt chuẩn</div>
                <div className="mt-0.5 text-base font-semibold text-[#047857]">
                  {report.counts.good}/5
                </div>
              </div>
              <div>
                <div className="text-[#64748B] font-sans">Cần theo dõi</div>
                <div className="mt-0.5 text-base font-semibold text-[#B45309]">
                  {report.counts.watch}/5
                </div>
              </div>
              <div>
                <div className="text-[#64748B] font-sans">Cảnh báo</div>
                <div className="mt-0.5 text-base font-semibold text-[#B91C1C]">
                  {report.counts.risk}/5
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left: 5 diagnostic pillars list */}
            <div
              role="tablist"
              aria-label="5 trụ cột sức khỏe tài chính"
              className="lg:col-span-5 divide-y divide-[#E2E8F0] border-b lg:border-b-0 lg:border-r border-[#E2E8F0] bg-[#F8FAFC]"
            >
              {report.pillars.map((pillar) => {
                const isSelected = pillar.id === activePillar.id;
                return (
                  <button
                    key={pillar.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setSelectedPillarId(pillar.id)}
                    className={`w-full text-left px-5 py-4 transition-colors cursor-pointer flex items-center justify-between gap-4 ${
                      isSelected ? 'bg-white' : 'hover:bg-white/60'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-sm font-semibold truncate ${
                            isSelected ? 'text-[#0F2942]' : 'text-[#0F172A]'
                          }`}
                        >
                          {pillar.title}
                        </span>
                        <span className="text-[11px] font-mono text-[#64748B] shrink-0">
                          {pillar.source}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center gap-3 text-xs text-[#64748B]">
                        <StatusIndicator status={pillar.status} label={pillar.statusLabel} />
                        <span className="truncate">{pillar.benchmark}</span>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="font-mono text-base font-semibold text-[#0F172A] tabular-nums">
                        {pillar.headlineMetric}
                      </div>
                      <div className="text-[11px] text-[#64748B] whitespace-nowrap">
                        {pillar.headlineLabel}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Right: Selected pillar detail breakdown */}
            <div role="tabpanel" className="lg:col-span-7 p-6 lg:p-7 bg-white flex flex-col justify-between gap-6">
              <div className="space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#E2E8F0]">
                  <div>
                    <p className="text-xs font-mono text-[#64748B]">
                      Nguồn đối chiếu: {activePillar.source}
                    </p>
                    <h4 className="mt-1 font-display text-xl font-semibold text-[#0F172A]">
                      {activePillar.title}
                    </h4>
                  </div>
                  <StatusIndicator
                    status={activePillar.status}
                    label={activePillar.statusLabel}
                  />
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-[#CBD5E1] text-xs text-[#64748B]">
                        <th className="py-2 pr-3 font-medium">Chỉ tiêu phân tích</th>
                        <th className="py-2 px-3 font-medium text-right">Thực tế</th>
                        <th className="py-2 pl-3 font-medium text-right">Ngưỡng tham chiếu</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0]">
                      {activePillar.metrics.map((row) => (
                        <tr key={row.label}>
                          <td className="py-3 pr-3">
                            <div className="font-medium text-[#0F172A]">{row.label}</div>
                            <div className="text-xs text-[#64748B] mt-0.5">{row.formulaNote}</div>
                          </td>
                          <td className="py-3 px-3 text-right font-mono font-semibold text-[#0F172A] tabular-nums whitespace-nowrap">
                            {row.valueText}
                          </td>
                          <td className="py-3 pl-3 text-right font-mono text-xs text-[#475569] whitespace-nowrap">
                            {row.benchmarkText}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="pt-4 border-t border-[#E2E8F0]">
                  <div className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">
                    Khuyến nghị xử lý từ mô hình
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#334155]">
                    {activePillar.recommendation}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={onJumpToAccounting}
                  className="text-xs font-semibold text-[#0F2942] hover:underline underline-offset-4 cursor-pointer"
                >
                  Thêm bút toán giả định để kiểm tra lại →
                </button>
                <button
                  type="button"
                  onClick={() => onOpenConsult(HEALTH_CHECKUP_SERVICE_LABEL)}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F2942] hover:underline underline-offset-4 cursor-pointer"
                >
                  <span>Nhận đánh giá thực địa từ chuyên gia</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
