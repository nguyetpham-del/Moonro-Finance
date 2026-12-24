import { ArrowRight } from 'lucide-react';

interface PhilosophySectionProps {
  onJumpToHealthCheckup: () => void;
}

export function PhilosophySection({ onJumpToHealthCheckup }: PhilosophySectionProps) {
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

            <div className="pt-5 border-t border-white/15">
              <div className="text-xs text-slate-300">
                Ngưỡng đòn bẩy ngân hàng khuyến nghị
              </div>
              <div className="mt-1 font-mono text-3xl lg:text-4xl font-semibold tracking-tight tabular-nums text-white">
                10–30%
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-300 max-w-xs">
                Không lạm dụng vốn vay để tạo cảm giác tăng trưởng giả; ưu tiên nhìn lại năng lực
                thật và giải pháp vận hành trước khi mở rộng quy mô.
              </p>
            </div>
          </div>

          {/* Right column: editorial statement */}
          <div className="lg:col-span-8 space-y-6">
            <blockquote className="space-y-5 font-display text-lg lg:text-[22px] leading-[1.65] font-normal text-slate-50">
              <p>
                &ldquo;Phương hướng của chúng tôi: doanh nghiệp lớn đến đâu thì mở rộng đến đấy về
                vốn điều lệ, thuê văn phòng — cái chúng tôi muốn nói rằng sự mở rộng phải đến từ
                thực chất bên trong của chính các con người trong doanh nghiệp.&rdquo;
              </p>
              <p className="text-slate-200">
                &ldquo;Đặc biệt không lạm dụng đòn bẩy ngân hàng, nếu dùng chỉ dùng từ 10–30% và để
                khoảng thiếu thốn đó để doanh nghiệp nhìn lại nội lực mình đang còn thiếu gì và cần
                giải pháp gì, trước khi dùng đòn bẩy làm phát sinh tâm lý ảo tưởng về sức mạnh thật
                sự của doanh nghiệp.&rdquo;
              </p>
            </blockquote>

            <div className="pt-5 border-t border-white/15 flex flex-wrap items-center justify-between gap-4">
              <span className="text-xs tracking-wide text-slate-300">
                Moonro Finance · Nguyên tắc tăng trưởng bền vững &amp; kỷ luật vốn
              </span>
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
    </section>
  );
}
