export interface PhilosophyPrinciple {
  id: string;
  code: string;
  title: string;
  body: string;
  metricValue?: string;
  metricLabel?: string;
  isDefault?: boolean;
}

export const PHILOSOPHY_VIEW_PARAM = 'phuong-huong';

export const PHILOSOPHY_META = {
  brand: 'Moonro Finance',
  eyebrow: 'Tài liệu chia sẻ · Phương hướng & Triết lý',
  title: 'Phương hướng phát triển của chúng tôi',
  subtitle:
    'Tài liệu tổng hợp các nguyên tắc cốt lõi về tăng trưởng thực chất, kỷ luật vốn và quản trị nội lực mà Moonro Finance theo đuổi và đồng hành cùng doanh nghiệp.',
  updatedDate: '12/2026',
  footerNote:
    'Moonro Finance · moonrofinance.com — Tài liệu nội bộ phục vụ chia sẻ trực tiếp với khách hàng và đối tác.',
};

/**
 * Danh sách nguyên tắc chính thức.
 * Khi muốn bổ sung ý mới trực tiếp vào mã nguồn, chỉ cần thêm một object mới vào mảng này.
 */
export const PHILOSOPHY_PRINCIPLES: PhilosophyPrinciple[] = [
  {
    id: 'organic-growth',
    code: '01',
    title: 'Mở rộng từ nội lực thực chất của con người',
    body: 'Phương hướng của chúng tôi: doanh nghiệp lớn đến đâu thì mở rộng đến đấy về vốn điều lệ, thuê văn phòng — cái chúng tôi muốn nói rằng sự mở rộng phải đến từ thực chất bên trong của chính các con người trong doanh nghiệp.',
    isDefault: true,
  },
  {
    id: 'bank-leverage-discipline',
    code: '02',
    title: 'Kỷ luật đòn bẩy ngân hàng',
    body: 'Đặc biệt không lạm dụng đòn bẩy ngân hàng, nếu dùng chỉ dùng từ 10–30% và để khoảng thiếu thốn đó để doanh nghiệp nhìn lại nội lực mình đang còn thiếu gì và cần giải pháp gì, trước khi dùng đòn bẩy làm phát sinh tâm lý ảo tưởng về sức mạnh thật sự của doanh nghiệp.',
    metricValue: '10–30%',
    metricLabel: 'Ngưỡng đòn bẩy ngân hàng khuyến nghị',
    isDefault: true,
  },
];

export function isPhilosophyOnlyView(search: string): boolean {
  const params = new URLSearchParams(search);
  return params.get('view') === PHILOSOPHY_VIEW_PARAM;
}

export function buildPhilosophyShareUrl(href: string): string {
  try {
    const url = new URL(href);
    url.search = `?view=${PHILOSOPHY_VIEW_PARAM}`;
    url.hash = '';
    return url.toString();
  } catch {
    return `?view=${PHILOSOPHY_VIEW_PARAM}`;
  }
}

export function buildHomeUrl(href: string): string {
  try {
    const url = new URL(href);
    url.search = '';
    url.hash = '';
    return url.toString();
  } catch {
    return '/';
  }
}

export function buildPhilosophyMarkdown(principles: PhilosophyPrinciple[]): string {
  const lines: string[] = [
    `# ${PHILOSOPHY_META.title}`,
    '',
    PHILOSOPHY_META.subtitle,
    '',
    `Cập nhật: ${PHILOSOPHY_META.updatedDate}`,
    '',
    '---',
    '',
  ];

  for (const item of principles) {
    lines.push(`## ${item.code}. ${item.title}`);
    if (item.metricValue) {
      lines.push(`**${item.metricLabel ?? 'Chỉ tiêu tham chiếu'}:** ${item.metricValue}`);
      lines.push('');
    }
    lines.push(`“${item.body}”`);
    lines.push('');
  }

  lines.push('---');
  lines.push(PHILOSOPHY_META.footerNote);
  return lines.join('\n');
}
