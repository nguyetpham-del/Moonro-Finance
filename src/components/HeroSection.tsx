import { useState } from 'react';
import { ArrowRight, ExternalLink } from 'lucide-react';
import { MARKET_IMAGES } from '../data/marketSeed';

interface HeroSectionProps {
  onJumpToHealthCheckup: () => void;
  onJumpToAccounting: () => void;
  onJumpToPhilosophy: () => void;
  onOpenTools: () => void;
  onOpenConsult: () => void;
}

export function HeroSection({
  onJumpToHealthCheckup,
  onJumpToAccounting,
  onJumpToPhilosophy,
  onOpenTools,
  onOpenConsult,
}: HeroSectionProps) {
  const [imgError, setImgError] = useState(false);

  const pillars = [
    {
      eyebrow: 'Kế toán & BCTC',
      tag: 'TT 200 / VAS',
      headline: 'B01 · B02 · B03',
      note: 'Hạch toán kép & đối soát quỹ minh bạch',
      onClick: onJumpToAccounting,
      external: false,
    },
    {
      eyebrow: 'Khám sức khỏe tài chính',
      tag: 'Dịch vụ đặc biệt',
      headline: '5 trụ cột',
      note: 'Chẩn đoán độc lập trước vay hoặc gọi vốn',
      onClick: onJumpToHealthCheckup,
      external: false,
    },
    {
      eyebrow: 'Kỷ luật đòn bẩy',
      tag: 'Phương hướng',
      headline: '10–30%',
      note: 'Mở rộng từ nội lực thực chất của con người',
      onClick: onJumpToPhilosophy,
      external: false,
    },
    {
      eyebrow: 'Biểu đồ & Định giá',
      tag: 'Mục riêng',
      headline: 'Mở công cụ',
      note: 'Nhấn để xem biểu đồ, DCF/WACC & thanh khoản',
      onClick: onOpenTools,
      external: true,
    },
  ];

  return (
    <section id="tong-quan" className="scroll-mt-16 bg-white border-b border-[#E2E8F0]">
      <div className="mx-auto max-w-[1280px] px-5 lg:px-8 pt-10 lg:pt-14 pb-10 lg:pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              <p className="text-sm font-medium text-[#475569]">
                moonrofinance.com · Tư vấn Tài chính Doanh nghiệp (CFO)
              </p>

              <h1 className="font-display font-semibold text-[#0F172A] tracking-tight leading-[1.12] text-[clamp(2.25rem,3.8vw,3.4rem)] max-w-2xl">
                Đồng hành cùng CFO xây dựng nền tảng tài chính thực chất
              </h1>

              <p className="text-base lg:text-[17px] leading-[1.68] text-[#475569] max-w-[60ch]">
                Chúng tôi tập trung vào kế toán tài chính chuẩn mực, quản trị dòng tiền thật, kiểm
                soát rủi ro nợ vay và rà soát sức khỏe doanh nghiệp — giúp ban lãnh đạo ra quyết
                định mở rộng dựa trên nội lực bền vững thay vì đòn bẩy ngắn hạn.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <button
                type="button"
                onClick={onJumpToHealthCheckup}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#0F2942] rounded-lg hover:bg-[#173B5E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Khám sức khỏe tài chính</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onOpenConsult}
                className="inline-flex items-center px-3 py-2 text-sm font-semibold text-[#0F2942] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Trao đổi với đội ngũ cố vấn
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
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0F172A]/82 via-[#0F172A]/40 to-transparent p-5">
                <p className="text-xs font-medium text-white/90">
                  TP. Hồ Chí Minh · Hà Nội
                </p>
                <p className="text-sm font-semibold text-white mt-0.5">
                  Chuẩn hóa kế toán, kiểm soát dòng tiền và kỷ luật vốn cho doanh nghiệp
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width 4-column CFO core pillars strip */}
        <div
          aria-label="Trụ cột đồng hành cùng CFO"
          className="mt-10 pt-8 border-t border-[#E2E8F0] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {pillars.map((item) => (
            <button
              key={item.eyebrow}
              type="button"
              onClick={item.onClick}
              className="group text-left py-2 border-b border-transparent hover:border-[#0F2942] transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#475569]">
                <span>{item.eyebrow}</span>
                <span className="text-[#64748B] whitespace-nowrap">{item.tag}</span>
              </div>
              <div className="mt-1.5 flex items-center justify-between gap-2">
                <span className="font-mono text-xl font-semibold text-[#0F172A] tabular-nums tracking-tight">
                  {item.headline}
                </span>
                {item.external ? (
                  <ExternalLink
                    className="w-4 h-4 text-[#0F2942] shrink-0 group-hover:translate-x-0.5 transition-transform"
                    aria-hidden="true"
                  />
                ) : (
                  <ArrowRight
                    className="w-4 h-4 text-[#64748B] shrink-0 group-hover:text-[#0F2942] group-hover:translate-x-0.5 transition-all"
                    aria-hidden="true"
                  />
                )}
              </div>
              <p className="mt-1 text-xs text-[#64748B] leading-snug">{item.note}</p>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
