import { useState } from 'react';
import { ArrowDownRight, ArrowRight, ArrowUpRight } from 'lucide-react';
import type { LiveInstrumentState } from '../types/finance';
import { MARKET_IMAGES } from '../data/marketSeed';
import { computeChangeMetrics, formatNumber, formatSignedPercent } from '../utils/financeEngine';

interface HeroSectionProps {
  states: Record<string, LiveInstrumentState>;
  onSelectSymbol: (symbol: string) => void;
  onJumpToChart: () => void;
  onOpenConsult: () => void;
}

const KPI_SYMBOLS = ['VNINDEX', 'VN10Y', 'USDVND', 'VNIBOR'];

export function HeroSection({
  states,
  onSelectSymbol,
  onJumpToChart,
  onOpenConsult,
}: HeroSectionProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <section id="tong-quan" className="scroll-mt-16 bg-white border-b border-[#E2E8F0]">
      <div className="mx-auto max-w-[1280px] px-5 lg:px-8 pt-10 lg:pt-14 pb-10 lg:pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              <p className="text-sm font-medium text-[#475569]">
                moonrofinance.com · Tư vấn &amp; dữ liệu tài chính doanh nghiệp
              </p>

              <h1 className="font-display font-semibold text-[#0F172A] tracking-tight leading-[1.12] text-[clamp(2.25rem,3.8vw,3.5rem)] max-w-2xl">
                Quản trị vốn doanh nghiệp bằng dữ liệu thị trường thời gian thực
              </h1>

              <p className="text-base lg:text-[17px] leading-[1.65] text-[#475569] max-w-[60ch]">
                Moonro Finance hợp nhất biểu đồ theo dõi chỉ số, cổ phiếu doanh nghiệp, tỷ giá
                liên ngân hàng và lợi suất trái phiếu cùng bộ công cụ định giá DCF/WACC và kiểm tra
                sức khỏe thanh khoản dành cho ban điều hành tài chính.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <button
                type="button"
                onClick={onJumpToChart}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#0F2942] rounded-lg hover:bg-[#173B5E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Mở biểu đồ trực tiếp</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onOpenConsult}
                className="inline-flex items-center px-3 py-2 text-sm font-semibold text-[#0F2942] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Trao đổi với đội ngũ tư vấn
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative h-full min-h-[240px] lg:min-h-[300px] overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#E2E8F0]">
              {!imgError ? (
                <img
                  src={MARKET_IMAGES.heroSkyline}
                  alt="Trung tâm tài chính TP. Hồ Chí Minh nhìn qua sông Sài Gòn vào buổi sáng"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover object-center"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-[#0F2942] via-[#1E3A5F] to-[#334155] flex items-end p-6">
                  <span className="font-display text-xl text-white">Moonro Finance · TP.HCM</span>
                </div>
              )}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0F172A]/80 via-[#0F172A]/35 to-transparent p-5">
                <p className="text-xs font-medium text-white/90">
                  TP. Hồ Chí Minh · Hà Nội
                </p>
                <p className="text-sm font-semibold text-white mt-0.5">
                  Đồng hành cùng CFO và Hội đồng quản trị trong quyết định vốn
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width 4-column live KPI strip below hero split */}
        <div
          aria-label="Chỉ số thị trường chủ chốt"
          className="mt-10 pt-8 border-t border-[#E2E8F0] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {KPI_SYMBOLS.map((sym) => {
            const state = states[sym];
            if (!state) return null;
            const { pct, direction } = computeChangeMetrics(state.lastPrice, state.prevClose);
            const isUp = direction === 'up';
            const isDown = direction === 'down';

            return (
              <button
                key={sym}
                type="button"
                onClick={() => {
                  onSelectSymbol(sym);
                  onJumpToChart();
                }}
                className="group text-left py-2 border-b border-transparent hover:border-[#0F2942] transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#475569]">
                  <span>{state.instrument.name}</span>
                  <span>{state.instrument.exchange}</span>
                </div>
                <div className="mt-1.5 flex items-baseline justify-between gap-3">
                  <span className="font-mono text-2xl font-semibold text-[#0F172A] tabular-nums tracking-tight">
                    {formatNumber(state.lastPrice, state.instrument.decimals)}
                  </span>
                  <span
                    className={`inline-flex items-center gap-0.5 font-mono text-xs font-semibold tabular-nums whitespace-nowrap shrink-0 ${
                      isUp
                        ? 'text-[#047857]'
                        : isDown
                          ? 'text-[#B91C1C]'
                          : 'text-[#475569]'
                    }`}
                  >
                    {isUp && <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />}
                    {isDown && <ArrowDownRight className="w-3.5 h-3.5" aria-hidden="true" />}
                    {formatSignedPercent(pct)}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#64748B]">
                  Đơn vị: {state.instrument.unit} · Nhấn để xem biểu đồ
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
