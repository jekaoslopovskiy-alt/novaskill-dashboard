import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  LAUNCH_PEAKS,
  PERIODS,
  formatRuNumber,
  type PeriodId,
  type PeriodMetrics,
} from '../data/novaskill';

interface DynamicsSectionProps {
  selectedPeriod: PeriodId;
  currentMetrics: PeriodMetrics;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    dataKey?: string;
    value?: number;
    color?: string;
  }>;
  label?: string;
}

function ChartTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;

  const warm = payload.find((item) => item.dataKey === 'warmPerDay')?.value ?? 0;
  const hot = payload.find((item) => item.dataKey === 'hotPerDay')?.value ?? 0;

  return (
    <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-xs shadow-[0_8px_24px_rgba(20,25,31,0.12)]">
      <p className="font-semibold text-[var(--ink-primary)]">{label} 2026</p>
      <div className="mt-1.5 space-y-1 tabular-nums">
        <div className="flex items-center justify-between gap-4">
          <span className="inline-flex items-center gap-1.5 text-[var(--ink-secondary)]">
            <span className="h-2 w-2 rounded-full bg-[var(--accent)]" />
            Тёплые контакты
          </span>
          <span className="font-semibold text-[var(--ink-primary)]">{warm}/день</span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="inline-flex items-center gap-1.5 text-[var(--ink-secondary)]">
            <span className="h-2 w-2 rounded-full bg-[var(--accent-warm)]" />
            Горячие заявки
          </span>
          <span className="font-semibold text-[var(--ink-primary)]">{hot}/день</span>
        </div>
      </div>
    </div>
  );
}

export function DynamicsSection({ selectedPeriod, currentMetrics }: DynamicsSectionProps) {
  const maxBarScale = LAUNCH_PEAKS.maxContactsPerDay;

  const peakRows = [
    {
      label: `Обычный день (${currentMetrics.label.toLowerCase()})`,
      value: currentMetrics.warmPerDay,
      unit: 'контактов',
      tone: 'accent',
      sub: `${currentMetrics.hotPerDay} горячих заявок`,
      widthPct: (currentMetrics.warmPerDay / maxBarScale) * 100,
    },
    {
      label: 'Живой запуск, среднее',
      value: LAUNCH_PEAKS.avgContactsPerDay,
      unit: 'контактов',
      tone: 'warm',
      sub: `×${formatRuNumber(LAUNCH_PEAKS.avgContactsPerDay / currentMetrics.warmPerDay, 1)} к ${currentMetrics.dative}`,
      widthPct: (LAUNCH_PEAKS.avgContactsPerDay / maxBarScale) * 100,
    },
    {
      label: 'Живой запуск, максимум',
      value: LAUNCH_PEAKS.maxContactsPerDay,
      unit: 'контактов',
      tone: 'deficit',
      sub: `×${formatRuNumber(LAUNCH_PEAKS.maxContactsPerDay / currentMetrics.warmPerDay, 1)} к ${currentMetrics.dative}`,
      widthPct: 100,
    },
  ];

  return (
    <section
      id="dynamics"
      className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] py-12 sm:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-semibold tracking-[-0.025em] text-[var(--ink-primary)] sm:text-[1.75rem]">
            Динамика потока и стресс-нагрузка в дни запусков
          </h2>
          <p className="mt-2.5 text-[15px] leading-relaxed text-[var(--ink-secondary)]">
            С июня по август ежедневный объём тёплых обращений вырос на 91&nbsp;%, горячих
            заявок — ровно вдвое. На живых запусках нагрузка подскакивает в несколько раз на
            два дня подряд.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="min-w-0 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
              <div className="flex items-center gap-4 text-xs font-medium text-[var(--ink-secondary)]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-[2px] bg-[var(--accent)]" />
                  Тёплые контакты (левая ось)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-[2px] bg-[var(--accent-warm)]" />
                  Горячие заявки (правая ось)
                </span>
              </div>
              <span className="text-xs text-[var(--ink-tertiary)]">
                Подсвечен: {currentMetrics.label}
              </span>
            </div>

            <div className="h-[280px] w-full sm:h-[300px]" aria-label="Столбчатая диаграмма потока обращений за июнь, июль и август">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={PERIODS}
                  margin={{ top: 10, right: 6, left: -12, bottom: 4 }}
                  barGap={6}
                >
                  <CartesianGrid stroke="#e8e6de" vertical={false} />
                  <XAxis
                    dataKey="label"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#4c5560', fontSize: 13, fontWeight: 500 }}
                  />
                  <YAxis
                    yAxisId="warm"
                    domain={[0, 210]}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#4c5560', fontSize: 12 }}
                  />
                  <YAxis
                    yAxisId="hot"
                    orientation="right"
                    domain={[0, 22]}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#8a5228', fontSize: 12 }}
                  />
                  <Tooltip
                    cursor={{ fill: '#f2f1ec' }}
                    content={<ChartTooltip />}
                  />
                  <Bar
                    yAxisId="warm"
                    dataKey="warmPerDay"
                    name="Тёплые контакты"
                    radius={[5, 5, 0, 0]}
                    maxBarSize={48}
                  >
                    {PERIODS.map((entry) => (
                      <Cell
                        key={entry.id}
                        fill={entry.id === selectedPeriod ? '#1d3b5c' : '#9fb0c2'}
                      />
                    ))}
                  </Bar>
                  <Bar
                    yAxisId="hot"
                    dataKey="hotPerDay"
                    name="Горячие заявки"
                    radius={[5, 5, 0, 0]}
                    maxBarSize={48}
                  >
                    {PERIODS.map((entry) => (
                      <Cell
                        key={entry.id}
                        fill={entry.id === selectedPeriod ? '#b5652a' : '#dfbe9f'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="min-w-0 lg:col-span-5 lg:border-s lg:border-[var(--border-hairline)] lg:ps-10">
            <h3 className="text-base font-semibold text-[var(--ink-primary)]">
              Сравнение с пиками запуска
            </h3>
            <p className="mt-1 text-sm text-[var(--ink-secondary)]">
              Пиковая волна обычно длится {LAUNCH_PEAKS.durationDays}&nbsp;дня. Строить постоянный
              штат под максимум невыгодно — нужен гибкий резерв.
            </p>

            <div className="mt-6 space-y-5">
              {peakRows.map((row) => {
                const barColor =
                  row.tone === 'accent'
                    ? 'bg-[var(--accent)]'
                    : row.tone === 'warm'
                      ? 'bg-[var(--accent-warm)]'
                      : 'bg-[#9f2d2d]';

                return (
                  <div key={row.label}>
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-sm font-medium text-[var(--ink-primary)]">
                        {row.label}
                      </span>
                      <span className="tabular-nums text-sm font-semibold text-[var(--ink-primary)]">
                        {formatRuNumber(row.value)}
                      </span>
                    </div>
                    <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                      <div
                        className={`h-full rounded-full transition-[width] duration-300 ease-out ${barColor}`}
                        style={{ width: `${Math.max(4, row.widthPct)}%` }}
                      />
                    </div>
                    <p className="mt-1 text-xs text-[var(--ink-tertiary)] tabular-nums">
                      {row.sub}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 border-t border-[var(--border-hairline)] pt-4">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-sm text-[var(--ink-secondary)]">
                  Пик горячих заявок за день
                </span>
                <span className="tabular-nums text-lg font-semibold text-[var(--ink-primary)]">
                  {LAUNCH_PEAKS.peakHotLeadsPerDay}
                </span>
              </div>
              <p className="mt-1 text-xs text-[var(--ink-tertiary)] tabular-nums">
                В {formatRuNumber(LAUNCH_PEAKS.peakHotLeadsPerDay / currentMetrics.hotPerDay, 1)} раза выше,
                чем в среднем в {currentMetrics.prepositional} ({currentMetrics.hotPerDay}/день).
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
