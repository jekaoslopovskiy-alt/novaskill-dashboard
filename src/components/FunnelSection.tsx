import { FUNNELS, formatRuNumber, type FunnelType } from '../data/novaskill';

interface FunnelSectionProps {
  selectedFunnel: FunnelType;
  onSelectFunnel: (funnel: FunnelType) => void;
}

export function FunnelSection({ selectedFunnel, onSelectFunnel }: FunnelSectionProps) {
  const funnel = FUNNELS[selectedFunnel];
  const paidMultiple = FUNNELS.hot.steps[3].count / FUNNELS.warm.steps[3].count;

  return (
    <section
      id="funnel"
      className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] py-12 sm:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-semibold tracking-[-0.025em] text-[var(--ink-primary)] sm:text-[1.75rem]">
              Воронка продаж: тёплые контакты и горячие заявки
            </h2>
            <p className="mt-2.5 text-[15px] leading-relaxed text-[var(--ink-secondary)]">
              Переключайте сегмент, чтобы сравнить, как обращения доходят до полной оплаты за
              14&nbsp;дней (расчёт на 100 входящих единиц).
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Переключатель сегмента воронки"
            className="inline-flex w-full shrink-0 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--bg-subtle)] p-1 sm:w-auto"
          >
            {(['warm', 'hot'] as FunnelType[]).map((type) => {
              const isActive = type === selectedFunnel;
              return (
                <button
                  key={type}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onSelectFunnel(type)}
                  className={`min-h-[44px] flex-1 cursor-pointer rounded-[6px] px-4 text-sm font-medium whitespace-nowrap transition-colors sm:min-h-[38px] sm:flex-none ${
                    isActive
                      ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-[0_1px_2px_rgba(20,25,31,0.08)]'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {FUNNELS[type].label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="min-w-0 lg:col-span-8">
            <p className="text-xs font-medium text-[var(--ink-tertiary)]">{funnel.baseLabel}</p>

            <div className="mt-4 space-y-5">
              {funnel.steps.map((step, index) => {
                const isFinal = index === funnel.steps.length - 1;
                const barClass =
                  selectedFunnel === 'hot'
                    ? isFinal
                      ? 'bg-[var(--accent-warm)]'
                      : 'bg-[#cc8855]'
                    : isFinal
                      ? 'bg-[var(--accent)]'
                      : 'bg-[#5a7591]';

                return (
                  <div key={step.id}>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="text-sm font-medium text-[var(--ink-primary)]">
                        {step.label}
                      </span>
                      <div className="flex items-baseline gap-3 tabular-nums">
                        {index > 0 && (
                          <span className="text-xs text-[var(--ink-tertiary)]">
                            {formatRuNumber(step.stepConversionPct, 1)}&nbsp;% от пред. шага
                          </span>
                        )}
                        <span className="text-base font-semibold text-[var(--ink-primary)]">
                          {step.count}
                          <span className="ms-1 text-xs font-normal text-[var(--ink-tertiary)]">
                            / 100
                          </span>
                        </span>
                      </div>
                    </div>

                    <div className="mt-2 flex h-8 w-full items-center overflow-hidden rounded-lg bg-[var(--bg-subtle)]">
                      <div
                        className={`flex h-full shrink-0 items-center rounded-lg text-xs font-semibold text-white tabular-nums transition-[width] duration-300 ease-out ${
                          step.overallConversionPct >= 18 ? 'px-3' : ''
                        } ${barClass}`}
                        style={{ width: `${Math.max(step.overallConversionPct, 4)}%` }}
                      >
                        {step.overallConversionPct >= 18 && `${step.overallConversionPct}\u00a0%`}
                      </div>
                      {step.overallConversionPct < 18 && (
                        <span className="ms-2.5 text-xs font-semibold text-[var(--ink-primary)] tabular-nums">
                          {step.overallConversionPct}&nbsp;%
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex min-w-0 flex-col justify-between gap-6 lg:col-span-4 lg:border-s lg:border-[var(--border-hairline)] lg:ps-10">
            <div>
              <h3 className="text-base font-semibold text-[var(--ink-primary)]">
                {funnel.insightTitle}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                {funnel.insightBody}
              </p>
            </div>

            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-5">
              <p className="text-xs font-medium text-[var(--ink-secondary)]">
                Сравнение полной оплаты за 14 дней
              </p>
              <div className="mt-4 space-y-3 tabular-nums">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-[var(--ink-secondary)]">Тёплые</span>
                  <span className="text-lg font-semibold text-[var(--ink-primary)]">
                    {FUNNELS.warm.steps[3].count} из 100
                  </span>
                </div>
                <div className="h-px bg-[var(--border-hairline)]" />
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-[var(--ink-secondary)]">Горячие</span>
                  <span className="text-lg font-semibold text-[var(--accent-warm)]">
                    {FUNNELS.hot.steps[3].count} из 100
                  </span>
                </div>
              </div>
              <p className="mt-3 text-xs text-[var(--ink-tertiary)] tabular-nums">
                Горячие заявки конвертируются в оплату в {formatRuNumber(paidMultiple, 1)}&nbsp;раза
                лучше — приоритет вечернего ядра очевиден.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
