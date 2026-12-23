import { AlertTriangle } from 'lucide-react';
import {
  OUTSOURCE_TEAM,
  SCHEDULE_OPTIONS,
  STAFFING_CONFIG,
  formatRuNumber,
  simulateShift,
  type LoadStatus,
  type ScheduleId,
} from '../data/novaskill';

interface StaffingSectionProps {
  managersInShift: number;
  onChangeManagersInShift: (value: number) => void;
  scheduleId: ScheduleId;
  onSelectSchedule: (schedule: ScheduleId) => void;
}

const PRESETS = [
  { value: 6, label: '6 — Стресс' },
  { value: 7, label: '7 — Баланс' },
  { value: 9, label: '9 — Как аутсорс' },
];

const STATUS_STYLES: Record<LoadStatus, { bg: string; ink: string; border: string }> = {
  deficit: {
    bg: 'bg-[var(--status-deficit-bg)]',
    ink: 'text-[var(--status-deficit-ink)]',
    border: 'border-[var(--status-deficit-border)]',
  },
  balance: {
    bg: 'bg-[var(--status-balance-bg)]',
    ink: 'text-[var(--status-balance-ink)]',
    border: 'border-[var(--status-balance-border)]',
  },
  reserve: {
    bg: 'bg-[var(--status-reserve-bg)]',
    ink: 'text-[var(--status-reserve-ink)]',
    border: 'border-[var(--status-reserve-border)]',
  },
};

export function StaffingSection({
  managersInShift,
  onChangeManagersInShift,
  scheduleId,
  onSelectSchedule,
}: StaffingSectionProps) {
  const sim = simulateShift(managersInShift, scheduleId);
  const statusStyle = STATUS_STYLES[sim.status];
  const progressPct =
    ((managersInShift - STAFFING_CONFIG.minManagersInShift) /
      (STAFFING_CONFIG.maxManagersInShift - STAFFING_CONFIG.minManagersInShift)) *
    100;

  return (
    <section
      id="staffing"
      className="border-t border-[var(--border-hairline)] py-12 sm:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-semibold tracking-[-0.025em] text-[var(--ink-primary)] sm:text-[1.75rem]">
              Калькулятор собственного штата
            </h2>
            <p className="mt-2.5 text-[15px] leading-relaxed text-[var(--ink-secondary)]">
              Исходные допущения: {STAFFING_CONFIG.usefulHoursPerDay}&nbsp;ч полезной работы в день,
              {' '}{STAFFING_CONFIG.usefulHoursPerShift}&nbsp;полезных часов на менеджера за смену,
              отдел работает {STAFFING_CONFIG.daysPerWeek}&nbsp;дней в неделю.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="График работы менеджеров"
            className="inline-flex w-full shrink-0 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-1 sm:w-auto"
          >
            {(['6_1', '5_2'] as ScheduleId[]).map((id) => {
              const option = SCHEDULE_OPTIONS[id];
              const isActive = id === scheduleId;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onSelectSchedule(id)}
                  className={`min-h-[44px] flex-1 cursor-pointer rounded-[6px] px-3 text-sm font-medium whitespace-nowrap transition-colors sm:min-h-[38px] sm:flex-none sm:px-4 ${
                    isActive
                      ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-[0_1px_2px_rgba(20,25,31,0.08)]'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <span className="sm:hidden">
                    {option.shortLabel} ({option.shiftsPerWeek}&nbsp;смен)
                  </span>
                  <span className="hidden sm:inline">
                    {option.label} ({option.shiftsPerWeek}&nbsp;смен)
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Spec contradiction transparency notice */}
        <div className="mt-6 flex items-start gap-3 rounded-xl border border-[#e6d1b8] bg-[var(--accent-warm-soft)]/70 px-4 py-3.5 text-sm text-[#613615]">
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-warm)]"
            strokeWidth={2}
            aria-hidden="true"
          />
          <p className="leading-relaxed">
            <strong className="font-semibold">Расхождение в исходном ТЗ:</strong> в абзаце с
            допущениями указано «6&nbsp;смен в неделю» (6/1), а строкой ниже — «Базовый штат при
            графике 5/2». Ниже посчитаны оба варианта, чтобы решение опиралось на прозрачные цифры.
          </p>
        </div>

        {/* Interactive simulator */}
        <div className="mt-6 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6 lg:p-7">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <label
                  htmlFor="shift-managers-slider"
                  className="text-sm font-semibold text-[var(--ink-primary)]"
                >
                  Менеджеров в смене
                </label>
                <span className="tabular-nums text-2xl font-semibold tracking-[-0.02em] text-[var(--ink-primary)]">
                  {managersInShift}{' '}
                  <span className="text-sm font-normal text-[var(--ink-tertiary)]">чел.</span>
                </span>
              </div>

              <div className="mt-2">
                <input
                  id="shift-managers-slider"
                  type="range"
                  min={STAFFING_CONFIG.minManagersInShift}
                  max={STAFFING_CONFIG.maxManagersInShift}
                  step={1}
                  value={managersInShift}
                  onChange={(e) => onChangeManagersInShift(Number(e.target.value))}
                  className="shift-slider"
                  style={
                    {
                      '--slider-track': `linear-gradient(to right, var(--accent) 0%, var(--accent) ${progressPct}%, var(--bg-muted) ${progressPct}%, var(--bg-muted) 100%)`,
                    } as React.CSSProperties
                  }
                />
                <div className="flex justify-between text-xs text-[var(--ink-tertiary)] tabular-nums">
                  <span>{STAFFING_CONFIG.minManagersInShift}</span>
                  <span>7 (оптимум)</span>
                  <span>9,2 (аутсорс)</span>
                  <span>{STAFFING_CONFIG.maxManagersInShift}</span>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {PRESETS.map((preset) => {
                  const isActive = managersInShift === preset.value;
                  return (
                    <button
                      key={preset.value}
                      type="button"
                      onClick={() => onChangeManagersInShift(preset.value)}
                      className={`min-h-[40px] cursor-pointer rounded-lg border px-3 text-xs font-medium transition-colors tabular-nums ${
                        isActive
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                          : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-[var(--ink-tertiary)] tabular-nums">
                <span>Пороги нагрузки:</span>
                <span className="text-[var(--status-deficit-ink)]">&gt;&nbsp;7,3&nbsp;ч — дефицит</span>
                <span className="text-[var(--status-balance-ink)]">6,2–7,3&nbsp;ч — баланс</span>
                <span className="text-[var(--status-reserve-ink)]">&lt;&nbsp;6,2&nbsp;ч — резерв</span>
              </div>
            </div>

            <div className="min-w-0 lg:col-span-6 lg:border-s lg:border-[var(--border-hairline)] lg:ps-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-sm font-medium text-[var(--ink-secondary)]">
                  Статус сценария
                </span>
                <span
                  data-testid="shift-status-badge"
                  className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${statusStyle.bg} ${statusStyle.ink} ${statusStyle.border}`}
                >
                  {sim.statusLabel}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
                <div>
                  <p className="text-xs text-[var(--ink-tertiary)]">Нагрузка на 1 чел.</p>
                  <p className="mt-1 tabular-nums text-2xl font-semibold text-[var(--ink-primary)]">
                    {formatRuNumber(sim.hoursPerManager, 1)}&nbsp;ч
                  </p>
                  <p className="text-xs text-[var(--ink-tertiary)] tabular-nums">
                    {formatRuNumber(sim.utilizationPct, 0)}&nbsp;% от нормы 7&nbsp;ч
                  </p>
                </div>

                <div>
                  <p className="text-xs text-[var(--ink-tertiary)]">
                    База ({SCHEDULE_OPTIONS[scheduleId].shortLabel})
                  </p>
                  <p className="mt-1 tabular-nums text-2xl font-semibold text-[var(--ink-primary)]">
                    {sim.staffNeededBase}&nbsp;чел.
                  </p>
                  <p className="text-xs text-[var(--ink-tertiary)]">без резерва</p>
                </div>

                <div className="col-span-2 sm:col-span-1">
                  <p className="text-xs text-[var(--ink-tertiary)]">
                    С резервом +20&nbsp;%
                  </p>
                  <p className="mt-1 tabular-nums text-2xl font-semibold text-[var(--accent)]">
                    {sim.staffNeededWithReserve}&nbsp;чел.
                  </p>
                  <p className="text-xs text-[var(--ink-tertiary)]">отпуска и пики</p>
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[var(--ink-secondary)]">
                {sim.statusDescription}
              </p>
            </div>
          </div>
        </div>

        {/* Comparison matrix for both schedules */}
        <div className="mt-8 overflow-x-auto rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
          <table className="w-full min-w-[540px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)]/70 text-xs font-medium text-[var(--ink-secondary)]">
                <th className="px-5 py-3">Модель графика</th>
                <th className="px-4 py-3">Смен в неделю</th>
                <th className="px-4 py-3">Расчётная база</th>
                <th className="px-4 py-3">С резервом +20&nbsp;%</th>
                <th className="px-5 py-3">К текущему аутсорсу ({OUTSOURCE_TEAM.headcount})</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)] tabular-nums">
              {(['6_1', '5_2'] as ScheduleId[]).map((id) => {
                const row = SCHEDULE_OPTIONS[id];
                const isSelected = id === scheduleId;
                const diff = row.withReserveRounded - OUTSOURCE_TEAM.headcount;
                return (
                  <tr
                    key={id}
                    className={isSelected ? 'bg-[var(--accent-soft)]/45' : 'bg-[var(--bg-surface)]'}
                  >
                    <td className="px-5 py-3.5 font-semibold text-[var(--ink-primary)]">
                      {row.label}
                      {isSelected && (
                        <span className="ms-2 inline-block rounded bg-[var(--accent)] px-1.5 py-0.5 text-[10px] font-medium text-white">
                          выбран
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-[var(--ink-secondary)]">{row.shiftsPerWeek}</td>
                    <td className="px-4 py-3.5 text-[var(--ink-primary)]">
                      <span className="font-semibold">{row.baseRounded}&nbsp;чел.</span>{' '}
                      <span className="text-xs text-[var(--ink-tertiary)]">
                        ({formatRuNumber(row.baseExact, 1)})
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-[var(--ink-primary)]">
                      <span className="font-semibold">{row.withReserveRounded}&nbsp;чел.</span>{' '}
                      <span className="text-xs text-[var(--ink-tertiary)]">
                        ({formatRuNumber(row.withReserveExact, 1)})
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-[var(--ink-secondary)]">
                      {diff === 0 ? 'Столько же (12)' : `${diff > 0 ? '+' : ''}${diff}\u00a0чел.`}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-[var(--ink-tertiary)] tabular-nums">
          Расчётная потребность в смене: 48&nbsp;/&nbsp;7&nbsp;= 6,86&nbsp;≈ 7&nbsp;чел.
          Формула базового штата: (48&nbsp;/&nbsp;7)&nbsp;×&nbsp;(7&nbsp;/&nbsp;смен в неделю).
          Если округлять смену до целого заранее (7&nbsp;чел.), то для 6/1 выйдет 7&nbsp;×&nbsp;7/6&nbsp;=
          {' '}{SCHEDULE_OPTIONS['6_1'].baseFromCeilShift}&nbsp;чел., для 5/2 результат прежний — 10&nbsp;чел.
          Допущение по резерву на отпуска, болезни и пики: +20&nbsp;%.
        </p>
      </div>
    </section>
  );
}
