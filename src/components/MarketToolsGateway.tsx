import { ArrowRight, BarChart3 } from 'lucide-react';

interface MarketToolsGatewayProps {
  onOpenTools: (tab?: 'dcf' | 'liquidity', hash?: string) => void;
}

export function MarketToolsGateway({ onOpenTools }: MarketToolsGatewayProps) {
  return (
    <section
      id="cong-cu-thi-truong"
      className="scroll-mt-16 bg-[#F8FAFC] border-t border-[#E2E8F0]"
    >
      <div className="mx-auto max-w-[1280px] px-5 lg:px-8 py-12 lg:py-16">
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0F2942] inline-flex items-center gap-2">
              <BarChart3 className="w-4 h-4" aria-hidden="true" />
              <span>Mục công cụ chuyên biệt · Mở khi cần sử dụng</span>
            </p>
            <h2 className="font-display text-2xl lg:text-[26px] font-semibold text-[#0F172A] tracking-tight">
              Biểu đồ theo dõi thị trường, định giá DCF/WACC &amp; thanh khoản
            </h2>
            <p className="text-[15px] leading-relaxed text-[#475569] max-w-[66ch]">
              Moonro Finance hợp nhất biểu đồ theo dõi chỉ số, cổ phiếu doanh nghiệp, tỷ giá liên
              ngân hàng và lợi suất trái phiếu cùng bộ công cụ định giá DCF/WACC và kiểm tra sức
              khỏe thanh khoản dành cho ban điều hành tài chính.
            </p>
          </div>

          <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3 lg:items-end shrink-0">
            <button
              type="button"
              onClick={() => onOpenTools('dcf', 'bieu-do')}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#0F2942] rounded-lg hover:bg-[#173B5E] transition-colors whitespace-nowrap w-full sm:w-auto lg:w-full cursor-pointer"
            >
              <span>Mở mục Biểu đồ &amp; Công cụ</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onOpenTools('dcf', 'dinh-gia')}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-medium text-[#0F2942] bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg hover:bg-[#F1F5F9] transition-colors whitespace-nowrap w-full sm:w-auto lg:w-full cursor-pointer"
            >
              <span>Vào thẳng định giá DCF/WACC</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
