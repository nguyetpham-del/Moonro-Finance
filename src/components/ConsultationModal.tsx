import { useEffect, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import type {
  ConsultationFormData,
  ConsultationValidationErrors,
  SubmittedConsultation,
} from '../types/finance';
import { validateConsultationForm } from '../utils/financeEngine';
import {
  ACCOUNTING_SERVICE_LABEL,
  HEALTH_CHECKUP_SERVICE_LABEL,
} from '../utils/healthCheckup';

interface ConsultationModalProps {
  open: boolean;
  presetService?: string;
  onClose: () => void;
  onSubmitted: (record: SubmittedConsultation) => void;
}

const SERVICES = [
  HEALTH_CHECKUP_SERVICE_LABEL,
  ACCOUNTING_SERVICE_LABEL,
  'Quản trị nguồn vốn & Dòng tiền',
  'Huy động vốn & Trái phiếu doanh nghiệp',
  'Tư vấn M&A & Định giá độc lập',
  'Phòng ngừa rủi ro tỷ giá & Lãi suất',
];

const REVENUE_TIERS = [
  'Dưới 200 tỷ VND/năm',
  '200 – 500 tỷ VND/năm',
  '500 – 2.000 tỷ VND/năm',
  'Trên 2.000 tỷ VND/năm',
];

export function ConsultationModal({
  open,
  presetService,
  onClose,
  onSubmitted,
}: ConsultationModalProps) {
  const [form, setForm] = useState<ConsultationFormData>({
    fullName: '',
    companyName: '',
    email: '',
    phone: '',
    service: presetService || SERVICES[0],
    revenueTier: REVENUE_TIERS[1],
    message: '',
  });
  const [errors, setErrors] = useState<ConsultationValidationErrors>({});
  const [confirmation, setConfirmation] = useState<SubmittedConsultation | null>(null);

  useEffect(() => {
    if (presetService) {
      setForm((prev) => ({ ...prev, service: presetService }));
    }
  }, [presetService]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateConsultationForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});
    const record: SubmittedConsultation = {
      ...form,
      referenceCode: `MRF-${String(Date.now()).slice(-6)}`,
      submittedAt: Date.now(),
    };
    onSubmitted(record);
    setConfirmation(record);
  };

  const handleResetAndClose = () => {
    setConfirmation(null);
    setErrors({});
    setForm({
      fullName: '',
      companyName: '',
      email: '',
      phone: '',
      service: SERVICES[0],
      revenueTier: REVENUE_TIERS[1],
      message: '',
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="consult-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/60 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleResetAndClose();
      }}
    >
      <div className="bg-white rounded-xl border border-[#E2E8F0] w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
          <div>
            <h2 id="consult-modal-title" className="font-display text-xl font-semibold text-[#0F172A]">
              Đăng ký tư vấn tài chính doanh nghiệp
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">advisory@moonrofinance.com</p>
          </div>
          <button
            type="button"
            aria-label="Đóng biểu mẫu tư vấn"
            onClick={handleResetAndClose}
            className="p-1.5 rounded-lg text-[#475569] hover:bg-[#F1F5F9] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {confirmation ? (
          <div className="p-6 lg:p-8 text-center space-y-4">
            <CheckCircle2 className="w-12 h-12 text-[#047857] mx-auto" aria-hidden="true" />
            <h3 className="font-display text-xl font-semibold text-[#0F172A]">
              Đã ghi nhận yêu cầu tư vấn
            </h3>
            <p className="text-sm text-[#475569] leading-relaxed">
              Cảm ơn <strong>{confirmation.fullName}</strong> ({confirmation.companyName}). Mã tham
              chiếu hồ sơ của Quý doanh nghiệp là{' '}
              <span className="font-mono font-semibold text-[#0F2942]">
                {confirmation.referenceCode}
              </span>
              . Đội ngũ cố vấn sẽ phản hồi qua <strong>{confirmation.email}</strong> trong 1 ngày
              làm việc.
            </p>
            <button
              type="button"
              onClick={handleResetAndClose}
              className="mt-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0F2942] rounded-lg hover:bg-[#173B5E] cursor-pointer"
            >
              Hoàn tất
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="p-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="c-name" className="block text-xs font-medium text-[#0F172A] mb-1">
                  Họ và tên *
                </label>
                <input
                  id="c-name"
                  type="text"
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1] text-[#0F172A]"
                  placeholder="Nguyễn Minh Anh"
                />
                {errors.fullName && (
                  <p role="alert" className="mt-1 text-xs text-[#B91C1C]">
                    {errors.fullName}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="c-company" className="block text-xs font-medium text-[#0F172A] mb-1">
                  Tên doanh nghiệp *
                </label>
                <input
                  id="c-company"
                  type="text"
                  value={form.companyName}
                  onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                  className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1] text-[#0F172A]"
                  placeholder="CTCP..."
                />
                {errors.companyName && (
                  <p role="alert" className="mt-1 text-xs text-[#B91C1C]">
                    {errors.companyName}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="c-email" className="block text-xs font-medium text-[#0F172A] mb-1">
                  Email doanh nghiệp *
                </label>
                <input
                  id="c-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1] text-[#0F172A]"
                  placeholder="cfo@company.vn"
                />
                {errors.email && (
                  <p role="alert" className="mt-1 text-xs text-[#B91C1C]">
                    {errors.email}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="c-phone" className="block text-xs font-medium text-[#0F172A] mb-1">
                  Số điện thoại *
                </label>
                <input
                  id="c-phone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1] text-[#0F172A]"
                  placeholder="0901 234 567"
                />
                {errors.phone && (
                  <p role="alert" className="mt-1 text-xs text-[#B91C1C]">
                    {errors.phone}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="c-service" className="block text-xs font-medium text-[#0F172A] mb-1">
                  Lĩnh vực tư vấn
                </label>
                <select
                  id="c-service"
                  value={form.service}
                  onChange={(e) => setForm({ ...form, service: e.target.value })}
                  className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1] bg-white text-[#0F172A]"
                >
                  {SERVICES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="c-tier" className="block text-xs font-medium text-[#0F172A] mb-1">
                  Quy mô doanh thu
                </label>
                <select
                  id="c-tier"
                  value={form.revenueTier}
                  onChange={(e) => setForm({ ...form, revenueTier: e.target.value })}
                  className="w-full h-10 px-3 text-sm rounded-lg border border-[#CBD5E1] bg-white text-[#0F172A]"
                >
                  {REVENUE_TIERS.map((tier) => (
                    <option key={tier} value={tier}>
                      {tier}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="c-message" className="block text-xs font-medium text-[#0F172A] mb-1">
                Mô tả nhu cầu *
              </label>
              <textarea
                id="c-message"
                rows={3}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                className="w-full p-3 text-sm rounded-lg border border-[#CBD5E1] text-[#0F172A]"
                placeholder="Chia sẻ ngắn mục tiêu huy động vốn, định giá hoặc tái cấu trúc..."
              />
              {errors.message && (
                <p role="alert" className="mt-1 text-xs text-[#B91C1C]">
                  {errors.message}
                </p>
              )}
            </div>

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={handleResetAndClose}
                className="px-4 py-2.5 text-sm font-medium text-[#475569] hover:text-[#0F172A] cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0F2942] rounded-lg hover:bg-[#173B5E] transition-colors cursor-pointer"
              >
                Gửi yêu cầu tư vấn
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
