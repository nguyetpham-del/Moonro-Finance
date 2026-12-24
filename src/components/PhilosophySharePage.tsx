import { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Download,
  Link2,
  Plus,
  Printer,
  Trash2,
  X,
} from 'lucide-react';
import {
  PHILOSOPHY_META,
  buildPhilosophyMarkdown,
  buildPhilosophyShareUrl,
  type PhilosophyPrinciple,
} from '../data/philosophyPrinciples';

interface PhilosophySharePageProps {
  principles: PhilosophyPrinciple[];
  onAddPrinciple: (entry: Omit<PhilosophyPrinciple, 'id' | 'code' | 'isDefault'>) => void;
  onDeletePrinciple: (id: string) => void;
  onBackHome: () => void;
  onOpenConsult: () => void;
  onNotify: (msg: string) => void;
}

export function PhilosophySharePage({
  principles,
  onAddPrinciple,
  onDeletePrinciple,
  onBackHome,
  onOpenConsult,
  onNotify,
}: PhilosophySharePageProps) {
  const [composerOpen, setComposerOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [metricValue, setMetricValue] = useState('');
  const [metricLabel, setMetricLabel] = useState('');
  const [formError, setFormError] = useState('');

  const handleCopyLink = async () => {
    const url = buildPhilosophyShareUrl(window.location.href);
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      onNotify('Đã sao chép liên kết chỉ đọc mục Phương hướng để gửi khách hàng.');
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      onNotify(`Liên kết chia sẻ: ${url}`);
    }
  };

  const handleDownloadMarkdown = () => {
    const content = buildPhilosophyMarkdown(principles);
    const blob = new Blob([`\uFEFF${content}`], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'moonro-phuong-huong-phat-trien.md';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    onNotify('Đã tải tệp nội dung phương hướng (.md).');
  };

  const handleSubmitNew = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) {
      setFormError('Vui lòng nhập đầy đủ tiêu đề và nội dung phương hướng mới.');
      return;
    }
    setFormError('');
    onAddPrinciple({
      title: title.trim(),
      body: body.trim(),
      metricValue: metricValue.trim() || undefined,
      metricLabel: metricLabel.trim() || undefined,
    });
    setTitle('');
    setBody('');
    setMetricValue('');
    setMetricLabel('');
    onNotify('Đã bổ sung ý mới vào mục Phương hướng phát triển.');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      {/* Minimal top bar (hidden when printing to PDF) */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#E2E8F0] print:hidden">
        <div className="mx-auto max-w-[1040px] px-5 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#475569] hover:text-[#0F2942] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">Trang chủ</span>
            </button>
            <span className="text-[#CBD5E1] hidden sm:inline" aria-hidden="true">
              /
            </span>
            <span className="font-display text-base sm:text-lg font-bold text-[#0F2942] whitespace-nowrap">
              {PHILOSOPHY_META.brand}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#0F2942] rounded-lg hover:bg-[#173B5E] transition-colors whitespace-nowrap cursor-pointer"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">{copied ? 'Đã sao chép' : 'Sao chép liên kết'}</span>
              <span className="sm:hidden">{copied ? 'Đã chép' : 'Sao chép'}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadMarkdown}
              title="Tải xuống tệp nội dung (.md)"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#0F172A] bg-white border border-[#CBD5E1] rounded-lg hover:bg-[#F1F5F9] transition-colors whitespace-nowrap cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Tải tệp</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              title="In hoặc lưu dưới dạng PDF"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#0F172A] bg-white border border-[#CBD5E1] rounded-lg hover:bg-[#F1F5F9] transition-colors whitespace-nowrap cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>In / PDF</span>
            </button>

            <button
              type="button"
              onClick={() => setComposerOpen((prev) => !prev)}
              aria-expanded={composerOpen}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#0F2942] bg-[#F1F5F9] border border-[#CBD5E1] rounded-lg hover:bg-[#E2E8F0] transition-colors whitespace-nowrap cursor-pointer"
            >
              {composerOpen ? (
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span className="hidden md:inline">
                {composerOpen ? 'Đóng cập nhật' : 'Thêm ý mới'}
              </span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 px-5 py-8 lg:py-12 print:p-0">
        <div className="mx-auto max-w-[820px] space-y-6">
          {/* Collapsible composer for future additions */}
          {composerOpen && (
            <section
              aria-label="Bổ sung ý mới vào mục Phương hướng"
              className="bg-white border border-[#CBD5E1] rounded-xl p-6 space-y-4 print:hidden"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-base font-semibold text-[#0F172A]">
                    Bổ sung nguyên tắc / phương hướng mới
                  </h2>
                  <p className="mt-1 text-xs text-[#64748B]">
                    Các mục mới được lưu ngay trên trình duyệt này và đồng bộ sang trang chủ. Để lưu
                    cố định cho mọi khách hàng truy cập liên kết, bạn có thể cập nhật trực tiếp tệp{' '}
                    <code className="font-mono text-[#0F2942]">
                      src/data/philosophyPrinciples.ts
                    </code>
                    .
                  </p>
                </div>
              </div>

              <form onSubmit={handleSubmitNew} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                  <div className="sm:col-span-6">
                    <label
                      htmlFor="phil-title"
                      className="block text-xs font-medium text-[#0F172A] mb-1"
                    >
                      Tiêu đề ngắn *
                    </label>
                    <input
                      id="phil-title"
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Ví dụ: Quản trị minh bạch dòng tiền"
                      className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1] text-[#0F172A]"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label
                      htmlFor="phil-metric"
                      className="block text-xs font-medium text-[#0F172A] mb-1"
                    >
                      Con số nhấn mạnh
                    </label>
                    <input
                      id="phil-metric"
                      type="text"
                      value={metricValue}
                      onChange={(e) => setMetricValue(e.target.value)}
                      placeholder="VD: ≥ 6 tháng"
                      className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1] text-[#0F172A]"
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label
                      htmlFor="phil-metric-label"
                      className="block text-xs font-medium text-[#0F172A] mb-1"
                    >
                      Nhãn con số
                    </label>
                    <input
                      id="phil-metric-label"
                      type="text"
                      value={metricLabel}
                      onChange={(e) => setMetricLabel(e.target.value)}
                      placeholder="VD: Quỹ dự phòng"
                      className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1] text-[#0F172A]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="phil-body"
                    className="block text-xs font-medium text-[#0F172A] mb-1"
                  >
                    Nội dung chia sẻ *
                  </label>
                  <textarea
                    id="phil-body"
                    rows={3}
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    placeholder="Viết nguyên văn quan điểm hoặc định hướng muốn gửi tới khách hàng..."
                    className="w-full p-3 text-sm rounded-lg border border-[#CBD5E1] text-[#0F172A]"
                  />
                </div>

                {formError && (
                  <p role="alert" className="text-xs font-medium text-[#B91C1C]">
                    {formError}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setComposerOpen(false)}
                    className="px-4 py-2 text-xs font-medium text-[#475569] hover:text-[#0F172A] cursor-pointer"
                  >
                    Đóng
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs font-semibold text-white bg-[#0F2942] rounded-lg hover:bg-[#173B5E] cursor-pointer"
                  >
                    Lưu vào mục Phương hướng
                  </button>
                </div>
              </form>
            </section>
          )}

          {/* Client-facing standalone document sheet */}
          <article className="bg-white border border-[#E2E8F0] rounded-xl px-6 sm:px-10 lg:px-14 py-10 lg:py-14 print:border-0 print:rounded-none print:px-2 print:py-4">
            <header className="pb-8 border-b border-[#E2E8F0] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
                <span className="font-semibold uppercase tracking-[0.12em] text-[#0F2942]">
                  {PHILOSOPHY_META.eyebrow}
                </span>
                <span className="font-mono tabular-nums">
                  Cập nhật: {PHILOSOPHY_META.updatedDate} · {principles.length} nguyên tắc
                </span>
              </div>

              <h1 className="font-display text-3xl lg:text-[38px] font-semibold leading-[1.18] tracking-tight text-[#0F172A]">
                {PHILOSOPHY_META.title}
              </h1>

              <p className="text-[15px] leading-relaxed text-[#475569] max-w-[64ch]">
                {PHILOSOPHY_META.subtitle}
              </p>
            </header>

            <div className="divide-y divide-[#E2E8F0]">
              {principles.map((item) => (
                <section key={item.id} className="py-8 lg:py-10 space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <span className="font-mono text-xs font-semibold tracking-wider text-[#64748B]">
                        ĐIỀU {item.code}
                      </span>
                      <h2 className="font-display text-xl lg:text-2xl font-semibold text-[#0F172A]">
                        {item.title}
                      </h2>
                    </div>

                    {composerOpen && !item.isDefault && (
                      <button
                        type="button"
                        onClick={() => onDeletePrinciple(item.id)}
                        aria-label={`Xóa mục ${item.title}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#B91C1C] hover:bg-red-50 rounded-md transition-colors print:hidden cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Xóa</span>
                      </button>
                    )}
                  </div>

                  {item.metricValue && (
                    <div className="py-3 border-y border-[#E2E8F0] flex flex-wrap items-baseline gap-x-4 gap-y-1">
                      <span className="font-mono text-2xl font-semibold text-[#0F2942] tabular-nums">
                        {item.metricValue}
                      </span>
                      <span className="text-xs font-medium text-[#475569]">
                        {item.metricLabel ?? 'Ngưỡng tham chiếu'}
                      </span>
                    </div>
                  )}

                  <blockquote className="font-display text-lg lg:text-[20px] leading-[1.72] text-[#0F172A]">
                    &ldquo;{item.body}&rdquo;
                  </blockquote>
                </section>
              ))}
            </div>

            <footer className="pt-8 border-t border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-xs text-[#64748B] leading-relaxed">
                {PHILOSOPHY_META.footerNote}
              </p>
              <div className="flex items-center gap-4 shrink-0 print:hidden">
                <button
                  type="button"
                  onClick={onOpenConsult}
                  className="text-sm font-semibold text-[#0F2942] hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
                >
                  Trao đổi cùng chúng tôi →
                </button>
              </div>
            </footer>
          </article>

          {/* Quiet mobile export helpers */}
          <div className="flex sm:hidden items-center justify-center gap-3 pb-4 print:hidden">
            <button
              type="button"
              onClick={handleDownloadMarkdown}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#0F172A] bg-white border border-[#CBD5E1] rounded-lg"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Tải tệp</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#0F172A] bg-white border border-[#CBD5E1] rounded-lg"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>In / PDF</span>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
