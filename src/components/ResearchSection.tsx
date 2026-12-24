import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Bookmark, X } from 'lucide-react';
import type { ResearchReport } from '../types/finance';
import { RESEARCH_REPORTS } from '../data/marketSeed';

interface ResearchSectionProps {
  bookmarkedIds: string[];
  onToggleBookmark: (id: string) => void;
}

const CATEGORIES: Array<'Tất cả' | ResearchReport['category']> = [
  'Tất cả',
  'Vĩ mô & Lãi suất',
  'Trái phiếu',
  'M&A',
  'Quản trị vốn',
];

export function ResearchSection({ bookmarkedIds, onToggleBookmark }: ResearchSectionProps) {
  const [category, setCategory] = useState<'Tất cả' | ResearchReport['category']>('Tất cả');
  const [activeReport, setActiveReport] = useState<ResearchReport | null>(null);

  const visibleReports = useMemo(() => {
    if (category === 'Tất cả') return RESEARCH_REPORTS;
    return RESEARCH_REPORTS.filter((r) => r.category === category);
  }, [category]);

  useEffect(() => {
    if (!activeReport) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveReport(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeReport]);

  return (
    <section id="bao-cao" className="scroll-mt-16 bg-white border-t border-[#E2E8F0]">
      <div className="mx-auto max-w-[1280px] px-5 lg:px-8 py-14 lg:py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#E2E8F0]">
          <div>
            <h2 className="font-display text-2xl lg:text-3xl font-semibold text-[#0F172A] tracking-tight">
              Báo cáo &amp; nhận định tài chính doanh nghiệp
            </h2>
            <p className="mt-1.5 text-sm text-[#475569]">
              Góc nhìn phân tích định kỳ từ bộ phận nghiên cứu vĩ mô, thị trường nợ và M&amp;A.
            </p>
          </div>

          <div className="flex flex-wrap gap-1" role="tablist" aria-label="Chủ đề báo cáo">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={category === cat}
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  category === cat
                    ? 'bg-[#0F2942] text-white'
                    : 'text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-[#E2E8F0]">
          {visibleReports.map((report) => {
            const saved = bookmarkedIds.includes(report.id);
            return (
              <article
                key={report.id}
                className="py-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
              >
                <div className="max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
                    <span className="font-medium text-[#0F2942]">{report.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{report.publishedDate}</span>
                    <span aria-hidden="true">·</span>
                    <span>{report.readTime}</span>
                    <span aria-hidden="true">·</span>
                    <span>{report.author}</span>
                  </div>

                  <h3 className="mt-2 font-display text-xl font-semibold text-[#0F172A] leading-snug">
                    <button
                      type="button"
                      onClick={() => setActiveReport(report)}
                      className="text-left hover:text-[#0F2942] hover:underline underline-offset-4 cursor-pointer"
                    >
                      {report.title}
                    </button>
                  </h3>

                  <p className="mt-2 text-sm text-[#475569] leading-relaxed">{report.summary}</p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleBookmark(report.id)}
                    aria-label={saved ? `Bỏ lưu báo cáo ${report.title}` : `Lưu báo cáo ${report.title}`}
                    className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                      saved
                        ? 'border-[#B45309] text-[#B45309] bg-[#FEF3C7]/40'
                        : 'border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <Bookmark className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} />
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveReport(report)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-[#0F2942] border border-[#CBD5E1] rounded-lg hover:bg-[#F8FAFC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Đọc phân tích</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Article Reader Modal */}
      {activeReport && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="report-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/60 backdrop-blur-[2px]"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveReport(null);
          }}
        >
          <div className="bg-white rounded-xl border border-[#E2E8F0] max-w-2xl w-full max-h-[88vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-[#E2E8F0] px-6 py-4 flex items-center justify-between gap-4">
              <span className="text-xs text-[#64748B]">
                {activeReport.category} · {activeReport.publishedDate} · {activeReport.readTime}
              </span>
              <button
                type="button"
                aria-label="Đóng bài viết"
                onClick={() => setActiveReport(null)}
                className="p-1.5 rounded-lg text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 lg:p-8 space-y-6">
              <div>
                <h2
                  id="report-modal-title"
                  className="font-display text-2xl font-semibold text-[#0F172A] leading-tight"
                >
                  {activeReport.title}
                </h2>
                <p className="mt-2 text-sm text-[#475569]">
                  {activeReport.author} — {activeReport.role}
                </p>
              </div>

              <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-5 space-y-2.5">
                <h3 className="text-xs font-semibold text-[#0F2942]">Điểm nhấn chính</h3>
                <ul className="space-y-2 text-sm text-[#0F172A] list-disc pl-5">
                  {activeReport.keyTakeaways.map((item, idx) => (
                    <li key={idx} className="leading-relaxed">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-4 text-[15px] leading-[1.7] text-[#334155]">
                {activeReport.body.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
