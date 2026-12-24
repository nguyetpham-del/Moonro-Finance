interface FooterProps {
  onOpenConsult: () => void;
}

export function Footer({ onOpenConsult }: FooterProps) {
  return (
    <footer className="bg-[#0F2942] text-slate-200">
      <div className="mx-auto max-w-[1280px] px-5 lg:px-8 py-12 lg:py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-white/15">
          <div className="md:col-span-5 space-y-3">
            <a href="#tong-quan" className="font-display text-2xl font-bold text-white">
              Moonro Finance
            </a>
            <p className="text-sm text-slate-300 leading-relaxed max-w-md">
              Nền tảng tài chính doanh nghiệp, định giá và theo dõi thị trường tại Việt Nam
              (moonrofinance.com). Dành cho giám đốc tài chính, hội đồng quản trị và nhà đầu tư tổ
              chức.
            </p>
          </div>

          <div className="md:col-span-3 space-y-2.5 text-sm">
            <h3 className="font-semibold text-white">Chuyên mục</h3>
            <ul className="space-y-2 text-slate-300">
              <li>
                <a href="#phuong-huong" className="hover:text-white transition-colors">
                  Phương hướng phát triển
                </a>
              </li>
              <li>
                <a href="#bieu-do" className="hover:text-white transition-colors">
                  Biểu đồ trực tiếp
                </a>
              </li>
              <li>
                <a href="#bao-cao-tai-chinh" className="hover:text-white transition-colors">
                  Kế toán &amp; Báo cáo tài chính
                </a>
              </li>
              <li>
                <a href="#kham-suc-khoe" className="hover:text-white transition-colors">
                  Khám sức khỏe tài chính
                </a>
              </li>
              <li>
                <a href="#dinh-gia" className="hover:text-white transition-colors">
                  Định giá DCF &amp; WACC
                </a>
              </li>
              <li>
                <a href="#bao-cao" className="hover:text-white transition-colors">
                  Báo cáo phân tích
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-2.5 text-sm">
            <h3 className="font-semibold text-white">Liên hệ</h3>
            <p className="text-slate-300">
              TP. Hồ Chí Minh: Tầng 18, Quận 1
              <br />
              Hà Nội: Quận Hoàn Kiếm
              <br />
              Email: advisory@moonrofinance.com
            </p>
            <button
              type="button"
              onClick={onOpenConsult}
              className="mt-1 text-sm font-semibold text-white underline underline-offset-4 hover:text-slate-200 cursor-pointer"
            >
              Đặt lịch trao đổi tư vấn
            </button>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-400">
          <p>© 2026 Moonro Finance · moonrofinance.com</p>
          <p>
            Lưu ý: Dữ liệu biến động trên biểu đồ là nguồn mô phỏng thời gian thực phục vụ phân
            tích và minh họa giao diện.
          </p>
        </div>
      </div>
    </footer>
  );
}
