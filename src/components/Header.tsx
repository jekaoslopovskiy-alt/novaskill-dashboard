import { ArrowUpRight } from 'lucide-react';
import { REPORT_META } from '../data/novaskill';

interface HeaderProps {
  onOpenRecommendation: () => void;
}

const NAV_ITEMS = [
  { href: '#dynamics', label: 'Динамика' },
  { href: '#operations', label: 'Операции' },
  { href: '#funnel', label: 'Воронка' },
  { href: '#staffing', label: 'Штат' },
  { href: '#decision', label: 'Решение' },
];

export function Header({ onOpenRecommendation }: HeaderProps) {
  return (
    <header
      className="sticky top-0 z-40 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/95 backdrop-blur-sm"
      style={{ paddingTop: 'var(--sat)' }}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <a
          href="#top"
          className="inline-flex min-h-[44px] items-center gap-2.5 text-[var(--ink-primary)] no-underline"
        >
          <span
            aria-hidden="true"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[var(--accent)] text-white"
          >
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
              <path
                d="M2.5 12.5V3.5L8.2 10.6V3.5"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M11 6.5L13.5 3.5V12.5"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span className="text-[15px] font-semibold tracking-[-0.02em]">
            {REPORT_META.company}
          </span>
        </a>

        <nav aria-label="Разделы отчёта" className="hidden items-center gap-6 md:flex">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <button
          type="button"
          onClick={onOpenRecommendation}
          className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-hover)] active:translate-y-px sm:min-h-[40px] sm:px-4"
        >
          <span className="hidden sm:inline">Показать рекомендацию</span>
          <span className="sm:hidden">Рекомендация</span>
          <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}
