import { Clock, Layers, Users } from 'lucide-react';
import {
  OUTSOURCE_TEAM,
  RESPONSE_SPEED,
  STAFFING_CONFIG,
  TRAFFIC_WINDOW,
  formatRuNumber,
} from '../data/novaskill';

const OUTSOURCE_ROWS = [
  { label: 'Менеджеров в штате подрядчика', value: `${OUTSOURCE_TEAM.headcount} чел.` },
  { label: 'Среднее количество в смене', value: `${formatRuNumber(OUTSOURCE_TEAM.avgInShift, 1)} чел.` },
  { label: 'Попыток звонка на менеджера в день', value: `${OUTSOURCE_TEAM.callAttemptsPerManager}` },
  { label: 'Сообщений на менеджера в день', value: `${OUTSOURCE_TEAM.messagesPerManager}` },
  { label: 'Телефон с гудками', value: `${OUTSOURCE_TEAM.phoneMinutesWithRinging} мин/день` },
  {
    label: 'Зафиксированная активность на менеджера',
    value: `${formatRuNumber(OUTSOURCE_TEAM.recordedHoursPerManager, 1)} ч/день`,
  },
];

const SPEED_METERS = [
  {
    label: 'Получают ответ за 15 минут',
    pct: RESPONSE_SPEED.within15MinPct,
    color: 'bg-[#9f2d2d]',
    caption: 'Критически низко для горячих заявок',
  },
  {
    label: 'Получают ответ за 3 рабочих часа',
    pct: RESPONSE_SPEED.within3HoursPct,
    color: 'bg-[var(--accent-warm)]',
    caption: 'Две трети лидов ждут дольше 3 часов',
  },
  {
    label: 'Сначала отвечает только автоматика',
    pct: RESPONSE_SPEED.autoReplyOnlyPct,
    color: 'bg-[var(--accent)]',
    caption: 'Человек подключается позже или не подключается',
  },
];

export function OperationsSection() {
  return (
    <section
      id="operations"
      className="border-t border-[var(--border-hairline)] py-12 sm:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-semibold tracking-[-0.025em] text-[var(--ink-primary)] sm:text-[1.75rem]">
            Узкое горлышко — вечернее окно и скорость реакции
          </h2>
          <p className="mt-2.5 text-[15px] leading-relaxed text-[var(--ink-secondary)]">
            У подрядчика формально достаточно людей и суммарной активности, но график смен не
            попадает в вечерний пик спроса — из-за этого клиенты ждут живого ответа часами.
          </p>
        </div>

        {/* 24-hour concentration strip */}
        <div className="mt-8 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
              Когда приходит поток обращений
            </h3>
            <span className="text-xs text-[var(--ink-tertiary)] tabular-nums">
              {TRAFFIC_WINDOW.daysPerWeek}&nbsp;дней в неделю · пик запуска {TRAFFIC_WINDOW.peakDurationDays}&nbsp;дня
            </span>
          </div>

          <div
            className="mt-4 flex h-12 w-full overflow-hidden rounded-lg border border-[var(--border-hairline)]"
            role="img"
            aria-label="64 процента обращений приходят с 18:30 до 22:30, 36 процентов в остальное время"
          >
            <div
              className="flex items-center justify-center bg-[var(--bg-subtle)] px-2 text-xs font-medium text-[var(--ink-secondary)] tabular-nums"
              style={{ width: `${TRAFFIC_WINDOW.restSharePct}%` }}
            >
              <span className="sm:hidden">{TRAFFIC_WINDOW.restSharePct}&nbsp;%</span>
              <span className="hidden truncate sm:inline">
                {TRAFFIC_WINDOW.restSharePct}&nbsp;% остальной день
              </span>
            </div>
            <div
              className="flex items-center justify-center bg-[var(--accent)] px-2 text-xs font-semibold text-white tabular-nums sm:px-3 sm:text-sm"
              style={{ width: `${TRAFFIC_WINDOW.eveningSharePct}%` }}
            >
              <span className="sm:hidden">
                {TRAFFIC_WINDOW.eveningSharePct}&nbsp;% · {TRAFFIC_WINDOW.eveningRange}
              </span>
              <span className="hidden truncate sm:inline">
                {TRAFFIC_WINDOW.eveningSharePct}&nbsp;% потока · {TRAFFIC_WINDOW.eveningRange}
              </span>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-xs text-[var(--ink-secondary)]">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-[var(--accent)]" strokeWidth={1.9} aria-hidden="true" />
              4-часовое вечернее окно даёт почти две трети лидов
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 text-[var(--accent)]" strokeWidth={1.9} aria-hidden="true" />
              Смены нужно концентрировать вокруг 18:30–22:30
            </span>
          </div>
        </div>

        {/* Asymmetric two-column breakdown */}
        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-6">
            <div className="flex items-center gap-2 pb-3">
              <Users className="h-4 w-4 text-[var(--accent)]" strokeWidth={1.9} aria-hidden="true" />
              <h3 className="text-base font-semibold text-[var(--ink-primary)]">
                Текущая аутсорсинговая команда
              </h3>
            </div>

            <dl className="divide-y divide-[var(--border-hairline)] border-t border-b border-[var(--border-hairline)]">
              {OUTSOURCE_ROWS.map((row) => (
                <div
                  key={row.label}
                  className="flex items-baseline justify-between gap-4 py-3 text-sm"
                >
                  <dt className="text-[var(--ink-secondary)]">{row.label}</dt>
                  <dd className="shrink-0 font-semibold text-[var(--ink-primary)] tabular-nums">
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>

            <p className="mt-3 text-xs leading-relaxed text-[var(--ink-tertiary)] tabular-nums">
              Суммарная зафиксированная активность: 9,2 × 6,2&nbsp;= {formatRuNumber(OUTSOURCE_TEAM.totalRecordedHoursPerDay, 1)}&nbsp;ч/день
              при расчётной полезной нагрузке {STAFFING_CONFIG.usefulHoursPerDay}&nbsp;ч/день.
              Разрыв указывает на нецелевое распределение времени и ожидание на линии.
            </p>
          </div>

          <div className="min-w-0 lg:col-span-6">
            <div className="flex items-center gap-2 pb-3">
              <Layers className="h-4 w-4 text-[var(--accent-warm)]" strokeWidth={1.9} aria-hidden="true" />
              <h3 className="text-base font-semibold text-[var(--ink-primary)]">
                Скорость обработки заявок
              </h3>
            </div>

            <div className="rounded-xl border border-[var(--status-deficit-border)] bg-[var(--status-deficit-bg)]/55 px-5 py-4">
              <p className="text-xs font-medium text-[var(--status-deficit-ink)]">
                Медиана первого касания
              </p>
              <p className="mt-1 tabular-nums text-3xl font-semibold tracking-[-0.03em] text-[var(--status-deficit-ink)]">
                {RESPONSE_SPEED.medianFirstTouch}
              </p>
            </div>

            <div className="mt-6 space-y-5">
              {SPEED_METERS.map((meter) => (
                <div key={meter.label}>
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-sm font-medium text-[var(--ink-primary)]">
                      {meter.label}
                    </span>
                    <span className="tabular-nums text-sm font-semibold text-[var(--ink-primary)]">
                      {meter.pct}&nbsp;%
                    </span>
                  </div>
                  <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-muted)]">
                    <div
                      className={`h-full rounded-full ${meter.color}`}
                      style={{ width: `${meter.pct}%` }}
                    />
                  </div>
                  <p className="mt-1 text-xs text-[var(--ink-tertiary)]">{meter.caption}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
