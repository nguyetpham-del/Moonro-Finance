import { ArrowRight, ExternalLink } from 'lucide-react';
import type { PhilosophyPrinciple } from '../data/philosophyPrinciples';

interface PhilosophySectionProps {
  principles: PhilosophyPrinciple[];
  onJumpToHealthCheckup: () => void;
  onOpenSharePage: () => void;
}

export function PhilosophySection({
  principles,
  onJumpToHealthCheckup,
  onOpenSharePage,
}: PhilosophySectionProps) {
  const leverageHighlight = principles.find((item) => item.metricValue);

  return (
    <section
      id="phuong-huong"
      aria-labelledby="philosophy-heading"
      className="scroll-mt-16 bg-[#0F2942] text-white"
    >
      <div className="mx-auto max-w-[1280px] px-5 lg:px-8 py-14 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
          {/* Left column: title & core leverage principle */}
          <div className="lg:col-span-4 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-300">
              Phương hướng của chúng tôi
            </p>
            <h2
              id="philosophy-heading"
              className="font-display text-2xl lg:text-[28px] font-semibold leading-[1.2] tracking-tight text-white"
            >
              Mở rộng từ nội lực thực chất của con người
            </h2>

            {leverageHighlight?.metricValue && (
              <div className="pt-5 border-t border-white/15">
                <div className="text-xs text-slate-300">
                  {leverageHighlight.metricLabel ?? 'Ngưỡng đòn bẩy ngân hàng khuyến nghị'}
                </div>
                <div className="mt-1 font-mono text-3xl lg:text-4xl font-semibold tracking-tight tabular-nums text-white">
                  {leverageHighlight.metricValue}
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-300 max-w-xs">
                  Không lạm dụng vốn vay để tạo cảm giác tăng trưởng giả; ưu tiên nhìn lại năng lực
                  thật và giải pháp vận hành trước khi mở rộng quy mô.
                </p>
              </div>
            )}

            <div className="pt-2">
              <button
                type="button"
                onClick={onOpenSharePage}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#0F2942] bg-white rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Mở trang chia sẻ riêng</span>
              </button>
            </div>
          </div>

          {/* Right column: editorial statement loaded from standalone file */}
          <div className="lg:col-span-8 space-y-6">
            <blockquote className="space-y-5 font-display text-lg lg:text-[22px] leading-[1.65] font-normal text-slate-50">
              {principles.map((item, idx) => (
                <p key={item.id} className={idx > 0 ? 'text-slate-200' : 'text-slate-50'}>
                  &ldquo;{item.body}&rdquo;
                </p>
              ))}
            </blockquote>

            <div className="pt-5 border-t border-white/15 flex flex-wrap items-center justify-between gap-4">
              <span className="text-xs tracking-wide text-slate-300">
                Moonro Finance · {principles.length} nguyên tắc cốt lõi
              </span>
              <div className="flex flex-wrap items-center gap-5">
                <button
                  type="button"
                  onClick={onOpenSharePage}
                  className="text-xs font-medium text-slate-200 hover:text-white hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
                >
                  Chỉ đọc &amp; chia sẻ mục này
                </button>
                <button
                  type="button"
                  onClick={onJumpToHealthCheckup}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-white hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
                >
                  <span>Kiểm tra tỷ lệ đòn bẩy trên BCTC</span>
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
