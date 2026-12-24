import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { MARKET_IMAGES, TREASURY_DESK_SNAPSHOT } from '../data/marketSeed';

import {
  ACCOUNTING_SERVICE_LABEL,
  HEALTH_CHECKUP_SERVICE_LABEL,
} from '../utils/healthCheckup';

interface CorporateSolutionsProps {
  onOpenConsult: (presetService: string) => void;
  onJumpToValuation: () => void;
  onJumpToAccounting: () => void;
  onJumpToHealthCheckup: () => void;
}

function EditorialImage({
  src,
  alt,
  fallbackTitle,
}: {
  src: string;
  alt: string;
  fallbackTitle: string;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div className="w-full h-full bg-gradient-to-br from-[#0F2942] to-[#334155] flex items-end p-5">
        <span className="font-display text-lg text-white">{fallbackTitle}</span>
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="w-full h-full object-cover object-center"
    />
  );
}

export function CorporateSolutions({
  onOpenConsult,
  onJumpToValuation,
  onJumpToAccounting,
  onJumpToHealthCheckup,
}: CorporateSolutionsProps) {
  return (
    <section id="giai-phap" className="scroll-mt-16 bg-white border-y border-[#E2E8F0]">
      <div className="mx-auto max-w-[1280px] px-5 lg:px-8 py-14 lg:py-20">
        <div className="max-w-2xl pb-10">
          <h2 className="font-display text-2xl lg:text-3xl font-semibold text-[#0F172A] tracking-tight">
            Giải pháp tài chính doanh nghiệp trọng tâm
          </h2>
          <p className="mt-2.5 text-[15px] leading-relaxed text-[#475569]">
            Thiết kế riêng cho doanh nghiệp sản xuất, thương mại, hạ tầng và công nghệ có quy mô
            doanh thu từ 200 tỷ VND trở lên — gắn chặt kế hoạch vốn với dữ liệu thị trường thực tế.
          </p>
        </div>

        {/* Asymmetric Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* 01. Marquee Treasury Card */}
          <article className="lg:col-span-7 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl overflow-hidden flex flex-col">
            <div className="aspect-[16/9] max-h-[260px] w-full overflow-hidden border-b border-[#E2E8F0]">
              <EditorialImage
                src={MARKET_IMAGES.treasuryBoardroom}
                alt="Phòng họp hội đồng quản trị và quản trị ngân quỹ doanh nghiệp"
                fallbackTitle="Quản trị nguồn vốn"
              />
            </div>

            <div className="p-6 lg:p-7 flex-1 flex flex-col justify-between gap-6">
              <div>
                <h3 className="text-xl font-semibold text-[#0F172A]">
                  01. Quản trị nguồn vốn &amp; thanh khoản tập trung
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                  Xây dựng bảng cân đối dòng tiền 13 tuần, tối ưu lợi suất nhàn rỗi và thiết lập hạn
                  mức dự phòng thanh khoản cho hệ thống nhiều công ty thành viên.
                </p>

                <div className="mt-5 overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-[#CBD5E1] text-[#64748B]">
                        <th className="py-2 pr-3 font-medium">Cấu trúc danh mục mẫu</th>
                        <th className="py-2 px-3 font-medium text-right">Tỷ trọng</th>
                        <th className="py-2 px-3 font-medium text-right">Lợi suất / Biên</th>
                        <th className="py-2 pl-3 font-medium text-right">Kỳ hạn</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0] text-[#0F172A]">
                      {TREASURY_DESK_SNAPSHOT.map((row) => (
                        <tr key={row.desk}>
                          <td className="py-2.5 pr-3 font-medium">{row.desk}</td>
                          <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                            {row.allocation}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono tabular-nums text-[#047857]">
                            {row.avgYield}
                          </td>
                          <td className="py-2.5 pl-3 text-right text-[#475569] whitespace-nowrap">
                            {row.tenor}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 pt-2 border-t border-[#E2E8F0]">
                <span className="text-xs text-[#475569]">
                  Kết quả tham khảo: giảm bình quân 14 ngày chu kỳ tiền mặt trong 2 quý
                </span>
                <button
                  type="button"
                  onClick={() => onOpenConsult('Quản trị nguồn vốn & Dòng tiền')}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F2942] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Nhận đề xuất</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </article>

          {/* 02. Capital Markets & Bonds */}
          <article className="lg:col-span-5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl overflow-hidden flex flex-col">
            <div className="aspect-[16/10] w-full overflow-hidden border-b border-[#E2E8F0]">
              <EditorialImage
                src={MARKET_IMAGES.capitalMarkets}
                alt="Không gian sảnh định chế tài chính và thị trường vốn"
                fallbackTitle="Thị trường vốn & Trái phiếu"
              />
            </div>

            <div className="p-6 lg:p-7 flex-1 flex flex-col justify-between gap-5">
              <div>
                <h3 className="text-xl font-semibold text-[#0F172A]">
                  02. Huy động vốn &amp; cấu trúc trái phiếu
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                  Tư vấn thu xếp khoản vay hợp vốn, phát hành trái phiếu doanh nghiệp kỳ hạn 36–60
                  tháng và thiết kế điều khoản bảo vệ dòng tiền phù hợp chuẩn tổ chức.
                </p>

                <dl className="mt-5 grid grid-cols-2 gap-4 pt-4 border-t border-[#E2E8F0]">
                  <div>
                    <dt className="text-xs text-[#64748B]">Quy mô tư vấn 2024–2026</dt>
                    <dd className="mt-1 font-mono text-xl font-semibold text-[#0F172A] tabular-nums">
                      18,4 nghìn tỷ
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#64748B]">Thương vụ hoàn tất</dt>
                    <dd className="mt-1 font-mono text-xl font-semibold text-[#0F172A] tabular-nums">
                      24 đợt phát hành
                    </dd>
                  </div>
                </dl>
              </div>

              <button
                type="button"
                onClick={() => onOpenConsult('Huy động vốn & Trái phiếu doanh nghiệp')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F2942] hover:underline underline-offset-4 whitespace-nowrap w-fit cursor-pointer"
              >
                <span>Thẩm định phương án vốn</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </article>

          {/* 03. M&A & Restructuring */}
          <article className="lg:col-span-6 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl overflow-hidden grid grid-cols-1 sm:grid-cols-12 items-stretch">
            <div className="sm:col-span-5 min-h-[180px] overflow-hidden border-b sm:border-b-0 sm:border-r border-[#E2E8F0]">
              <EditorialImage
                src={MARKET_IMAGES.maAdvisory}
                alt="Hai lãnh đạo tài chính trao đổi báo cáo phân tích M&A"
                fallbackTitle="Tư vấn M&A"
              />
            </div>
            <div className="sm:col-span-7 p-6 flex flex-col justify-between gap-4">
              <div>
                <h3 className="text-lg font-semibold text-[#0F172A]">
                  03. Mua bán, sáp nhập &amp; định giá độc lập
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                  Đồng hành cả bên mua và bên bán từ thẩm định chất lượng lợi nhuận (QoE), mô hình
                  định giá DCF/EV-EBITDA đến đàm phán cơ chế thanh toán theo hiệu quả.
                </p>
              </div>
              <button
                type="button"
                onClick={onJumpToValuation}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F2942] hover:underline underline-offset-4 whitespace-nowrap w-fit cursor-pointer"
              >
                <span>Mở công cụ định giá DCF</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </article>

          {/* 04. FX & Rate Hedging */}
          <article className="lg:col-span-6 bg-[#0F2942] text-white rounded-xl p-6 lg:p-7 flex flex-col justify-between gap-5">
            <div>
              <h3 className="text-lg font-semibold text-white">
                04. Phòng ngừa rủi ro tỷ giá &amp; lãi suất thả nổi
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-200 max-w-lg">
                Thiết lập chính sách hedging phân lớp cho doanh nghiệp xuất nhập khẩu và các dự án
                sử dụng dư nợ ngoại tệ USD, EUR hoặc JPY, giúp bảo vệ biên lợi nhuận gộp trước biến
                động vĩ mô.
              </p>
            </div>

            <div className="pt-4 border-t border-white/15 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-200 font-mono tabular-nums">
                <span>Forward USD/VND 90D: +1,08%</span>
                <span>IRS 3 năm tham chiếu: 4,95%</span>
              </div>
              <button
                type="button"
                onClick={() => onOpenConsult('Phòng ngừa rủi ro tỷ giá & Lãi suất')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-white hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Đăng ký rà soát rủi ro</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </article>

          {/* 05. Financial Accounting & VAS Reporting */}
          <article className="lg:col-span-6 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-6 lg:p-7 flex flex-col justify-between gap-5">
            <div>
              <h3 className="text-lg font-semibold text-[#0F172A]">
                05. Kế toán tài chính &amp; báo cáo tài chính (VAS)
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                Thiết lập hệ thống hạch toán kép, chuẩn hóa sổ nhật ký chung, bảng cân đối phát sinh
                và lập trọn bộ báo cáo tài chính theo Thông tư 200 (B01-DN, B02-DN, B03-DN) sẵn sàng
                kiểm toán và giải trình ngân hàng.
              </p>
              <dl className="mt-5 grid grid-cols-3 gap-3 pt-4 border-t border-[#E2E8F0] text-xs">
                <div>
                  <dt className="text-[#64748B]">Báo cáo chuẩn</dt>
                  <dd className="mt-1 font-mono font-semibold text-[#0F172A]">B01 · B02 · B03</dd>
                </div>
                <div>
                  <dt className="text-[#64748B]">Chuẩn mực</dt>
                  <dd className="mt-1 font-mono font-semibold text-[#0F172A]">TT 200 / VAS</dd>
                </div>
                <div>
                  <dt className="text-[#64748B]">Khớp quỹ &amp; CĐKT</dt>
                  <dd className="mt-1 font-mono font-semibold text-[#047857]">Đối soát kép</dd>
                </div>
              </dl>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E2E8F0]">
              <button
                type="button"
                onClick={onJumpToAccounting}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F2942] hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
              >
                <span>Mở phân hệ Kế toán BCTC</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onOpenConsult(ACCOUNTING_SERVICE_LABEL)}
                className="text-xs font-medium text-[#475569] hover:text-[#0F2942] hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
              >
                Tư vấn chuẩn hóa sổ sách
              </button>
            </div>
          </article>

          {/* Featured Special Service: Financial Health Checkup */}
          <article className="lg:col-span-6 bg-[#F1F5F9] border border-[#0F2942]/30 rounded-xl p-6 lg:p-7 flex flex-col justify-between gap-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#0F2942]">
                Dịch vụ đặc biệt · Moonro Advisory
              </p>
              <h3 className="mt-1.5 font-display text-xl font-semibold text-[#0F172A]">
                Gói khám sức khỏe tài chính doanh nghiệp
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#334155]">
                Đánh giá độc lập 5 trụ cột (thanh khoản, đòn bẩy, khả năng trả lãi, sinh lời và chất
                lượng dòng tiền) trên sổ BCTC thực tế — chỉ rõ rủi ro ẩn trước khi vay vốn hoặc gọi
                vốn cổ phần.
              </p>
              <p className="mt-4 text-xs text-[#475569] font-medium">
                3 gói linh hoạt: Khám nhanh 5 ngày · Chẩn đoán chuyên sâu CFO · Thẩm định trước vốn /
                M&amp;A
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#CBD5E1]">
              <button
                type="button"
                onClick={onJumpToHealthCheckup}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F2942] hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
              >
                <span>Xem chi tiết 3 gói khám</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onOpenConsult(HEALTH_CHECKUP_SERVICE_LABEL)}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#0F2942] rounded-lg hover:bg-[#173B5E] transition-colors whitespace-nowrap cursor-pointer"
              >
                Đăng ký gói khám
              </button>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
