import { Calendar, TrendingUp } from 'lucide-react';
import {
  LAUNCH_PEAKS,
  PERIODS,
  REPORT_META,
  formatRuNumber,
  type PeriodId,
  type PeriodMetrics,
} from '../data/novaskill';

interface HeroSummaryProps {
  selectedPeriod: PeriodId;
  onSelectPeriod: (period: PeriodId) => void;
  currentMetrics: PeriodMetrics;
}

export function HeroSummary({
  selectedPeriod,
  onSelectPeriod,
  currentMetrics,
}: HeroSummaryProps) {
  const launchMultiplierAvg = LAUNCH_PEAKS.avgContactsPerDay / currentMetrics.warmPerDay;
  const launchMultiplierPeak = LAUNCH_PEAKS.maxContactsPerDay / currentMetrics.warmPerDay;

  return (
    <section id="top" className="mx-auto max-w-6xl px-4 pt-10 pb-10 sm:px-6 sm:pt-14 sm:pb-12 lg:px-8">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl">
          <h1 className="text-[clamp(1.75rem,3.6vw,2.65rem)] leading-[1.12] font-semibold tracking-[-0.03em] text-[var(--ink-primary)] [text-wrap:balance]">
            Переходить поэтапно: сначала собственное вечернее ядро, затем полный штат
          </h1>
          <p className="mt-4 max-w-[64ch] text-[15px] leading-relaxed text-[var(--ink-secondary)] sm:text-base">
            Собственная команда нужна не из-за нехватки голов у подрядчика, а ради скорости ответа
            в пиковом окне 18:30–22:30. По данным за {REPORT_META.observationPeriod.toLowerCase()},
            поток почти удвоился, а медиана первого касания держится на отметке 8&nbsp;ч 40&nbsp;мин.
          </p>
        </div>

        <div className="flex flex-col items-start gap-2 lg:items-end">
          <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--ink-tertiary)]">
            <Calendar className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
            <span>Период KPI</span>
          </div>
          <div
            role="tablist"
            aria-label="Выбор месяца для расчёта показателей"
            className="inline-flex w-full rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-1 sm:w-auto"
          >
            {PERIODS.map((period) => {
              const isActive = period.id === selectedPeriod;
              return (
                <button
                  key={period.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onSelectPeriod(period.id)}
                  className={`min-h-[44px] flex-1 cursor-pointer rounded-[6px] px-4 text-sm font-medium transition-colors sm:min-h-[38px] sm:flex-none ${
                    isActive
                      ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-[0_1px_2px_rgba(20,25,31,0.08)]'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {period.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--border-hairline)] sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex min-w-0 flex-col justify-between bg-[var(--bg-surface)] p-5">
          <p className="text-sm font-medium text-[var(--ink-secondary)]">
            Новые тёплые контакты в день
          </p>
          <div className="mt-3 flex items-baseline justify-between gap-2">
            <span className="tabular-nums text-3xl font-semibold tracking-[-0.03em] text-[var(--ink-primary)]">
              {formatRuNumber(currentMetrics.warmPerDay)}
            </span>
            <DeltaTag value={currentMetrics.warmVsJunePct} label="к июню" />
          </div>
        </div>

        <div className="flex min-w-0 flex-col justify-between bg-[var(--bg-surface)] p-5">
          <p className="text-sm font-medium text-[var(--ink-secondary)]">
            Горячие заявки в день
          </p>
          <div className="mt-3 flex items-baseline justify-between gap-2">
            <span className="tabular-nums text-3xl font-semibold tracking-[-0.03em] text-[var(--ink-primary)]">
              {formatRuNumber(currentMetrics.hotPerDay)}
            </span>
            <DeltaTag value={currentMetrics.hotVsJunePct} label="к июню" />
          </div>
        </div>

        <div className="flex min-w-0 flex-col justify-between bg-[var(--bg-surface)] p-5">
          <p className="text-sm font-medium text-[var(--ink-secondary)]">
            Тёплых на 1 горячую заявку
          </p>
          <div className="mt-3 flex items-baseline justify-between gap-2">
            <span className="tabular-nums text-3xl font-semibold tracking-[-0.03em] text-[var(--ink-primary)]">
              {formatRuNumber(currentMetrics.warmPerHot, 1)}
            </span>
            <span className="text-xs font-medium text-[var(--ink-tertiary)]">
              в {currentMetrics.prepositional}
            </span>
          </div>
        </div>

        <div className="flex min-w-0 flex-col justify-between bg-[var(--bg-surface)] p-5">
          <p className="text-sm font-medium text-[var(--ink-secondary)]">
            Пик в день живого запуска
          </p>
          <div className="mt-3 flex items-baseline justify-between gap-2">
            <span className="tabular-nums text-3xl font-semibold tracking-[-0.03em] text-[var(--ink-primary)]">
              {formatRuNumber(LAUNCH_PEAKS.avgContactsPerDay)}–{formatRuNumber(LAUNCH_PEAKS.maxContactsPerDay)}
            </span>
            <span className="tabular-nums text-xs font-medium text-[var(--accent-warm)]">
              ×{formatRuNumber(launchMultiplierAvg, 1)}–{formatRuNumber(launchMultiplierPeak, 1)}
            </span>
          </div>
        </div>
      </div>

      <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs leading-relaxed text-[var(--ink-tertiary)]">
        <span>{currentMetrics.note}</span>
        <span className="hidden text-[var(--border-strong)] sm:inline">|</span>
        <span>Отдел работает {REPORT_META.workDaysPerWeek}&nbsp;дней в неделю. Источники: {REPORT_META.dataSources}.</span>
      </p>
    </section>
  );
}

function DeltaTag({ value, label }: { value: number; label: string }) {
  if (value === 0) {
    return (
      <span className="text-xs font-medium text-[var(--ink-tertiary)]">
        база
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--status-balance-bg)] px-2 py-0.5 text-xs font-medium text-[var(--status-balance-ink)] tabular-nums">
      <TrendingUp className="h-3 w-3" strokeWidth={2} aria-hidden="true" />
      +{value}&nbsp;% {label}
    </span>
  );
}
