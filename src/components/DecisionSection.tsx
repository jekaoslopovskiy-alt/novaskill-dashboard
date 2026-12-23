import { ArrowUpRight, Check, Copy } from 'lucide-react';
import { useState } from 'react';
import { EXECUTIVE_SUMMARY_COPY, ROADMAP_STEPS } from '../data/novaskill';

interface DecisionSectionProps {
  onOpenRecommendation: () => void;
}

export function DecisionSection({ onOpenRecommendation }: DecisionSectionProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopySummary() {
    try {
      await navigator.clipboard.writeText(EXECUTIVE_SUMMARY_COPY);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section
      id="decision"
      className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] py-12 sm:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-semibold tracking-[-0.025em] text-[var(--ink-primary)] sm:text-[1.75rem]">
              Рекомендуемый план перехода
            </h2>
            <p className="mt-2.5 text-[15px] leading-relaxed text-[var(--ink-secondary)]">
              Гибридная схема снижает риск на старте: проверяем скорость и окупаемость собственного
              вечернего ядра без обрыва обработки дневного потока и пиков запуска.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onOpenRecommendation}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-lg bg-[var(--accent)] px-5 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-hover)] active:translate-y-px"
            >
              Показать рекомендацию
              <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleCopySummary}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 text-sm font-medium text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-subtle)] active:translate-y-px"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-[var(--status-balance-ink)]" strokeWidth={2} aria-hidden="true" />
                  Вывод скопирован
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 text-[var(--ink-secondary)]" strokeWidth={1.8} aria-hidden="true" />
                  Скопировать вывод
                </>
              )}
            </button>
          </div>
        </div>

        <ol className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-7">
          {ROADMAP_STEPS.map((stage) => (
            <li
              key={stage.step}
              className="flex min-w-0 flex-col border-t-2 border-[var(--accent)] pt-5"
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="tabular-nums text-xs font-semibold text-[var(--accent)]">
                  Этап {stage.step}
                </span>
                <span className="text-xs font-medium text-[var(--ink-tertiary)]">
                  {stage.period}
                </span>
              </div>
              <h3 className="mt-2.5 text-lg font-semibold tracking-[-0.015em] text-[var(--ink-primary)]">
                {stage.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
                {stage.body}
              </p>
              <p className="mt-auto pt-4 text-xs font-medium text-[var(--ink-primary)]">
                {stage.metric}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
