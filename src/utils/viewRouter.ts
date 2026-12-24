export type AppViewMode = 'home' | 'philosophy' | 'tools';

export function getAppViewFromSearch(search: string): AppViewMode {
  const view = new URLSearchParams(search).get('view');
  if (view === 'phuong-huong') return 'philosophy';
  if (view === 'cong-cu') return 'tools';
  return 'home';
}

export function buildAppViewUrl(href: string, view: AppViewMode, hash?: string): string {
  try {
    const url = new URL(href);
    if (view === 'home') {
      url.search = '';
    } else if (view === 'philosophy') {
      url.search = '?view=phuong-huong';
    } else {
      url.search = '?view=cong-cu';
    }
    url.hash = hash ? `#${hash.replace(/^#/, '')}` : '';
    return url.toString();
  } catch {
    const q =
      view === 'philosophy'
        ? '?view=phuong-huong'
        : view === 'tools'
          ? '?view=cong-cu'
          : '/';
    return hash ? `${q}#${hash.replace(/^#/, '')}` : q;
  }
}
