import { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface HeaderProps {
  onOpenConsult: () => void;
  onOpenTools: () => void;
}

const SECTION_LINKS = [
  { href: '#tong-quan', label: 'Tổng quan' },
  { href: '#phuong-huong', label: 'Phương hướng' },
  { href: '#bao-cao-tai-chinh', label: 'Kế toán BCTC' },
  { href: '#kham-suc-khoe', label: 'Khám tài chính' },
];

export function Header({ onOpenConsult, onOpenTools }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-[#E2E8F0]">
      <div className="mx-auto max-w-[1280px] px-5 lg:px-8 h-16 flex items-center justify-between gap-8">
        <a
          href="#tong-quan"
          className="font-display text-xl font-bold tracking-tight text-[#0F2942] whitespace-nowrap shrink-0"
        >
          Moonro Finance
        </a>

        <nav
          aria-label="Điều hướng chính"
          className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#475569]"
        >
          {SECTION_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="hover:text-[#0F2942] hover:underline underline-offset-4 decoration-[#0F2942]/40 transition-colors whitespace-nowrap shrink-0"
            >
              {item.label}
            </a>
          ))}
          <button
            type="button"
            onClick={onOpenTools}
            className="hover:text-[#0F2942] hover:underline underline-offset-4 decoration-[#0F2942]/40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Công cụ &amp; Biểu đồ
          </button>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenConsult}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-[#0F2942] rounded-lg hover:bg-[#173B5E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Đăng ký tư vấn
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Đóng menu điều hướng' : 'Mở menu điều hướng'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#E2E8F0] text-[#0F172A] hover:bg-[#F1F5F9] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E2E8F0] bg-white px-5 py-4">
          <nav aria-label="Điều hướng di động" className="flex flex-col gap-1">
            {SECTION_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="py-2.5 px-2 text-sm font-medium text-[#0F172A] hover:bg-[#F1F5F9] rounded-md whitespace-nowrap"
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenTools();
              }}
              className="text-left py-2.5 px-2 text-sm font-medium text-[#0F2942] hover:bg-[#F1F5F9] rounded-md whitespace-nowrap cursor-pointer"
            >
              Công cụ &amp; Biểu đồ
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenConsult();
              }}
              className="mt-2 w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#0F2942] rounded-lg hover:bg-[#173B5E] transition-colors cursor-pointer"
            >
              Đăng ký tư vấn
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
