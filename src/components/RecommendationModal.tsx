import { Check, Copy, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { EXECUTIVE_SUMMARY_COPY, KEY_RISKS, SCHEDULE_OPTIONS } from '../data/novaskill';

interface RecommendationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function RecommendationModal({ isOpen, onClose }: RecommendationModalProps) {
  const [copied, setCopied] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(EXECUTIVE_SUMMARY_COPY);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div
      className="modal-backdrop-enter fixed inset-0 z-50 flex items-end justify-center bg-[#14191f]/50 p-0 backdrop-blur-[2px] sm:items-center sm:p-6"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="recommendation-modal-title"
        className="modal-panel modal-panel-enter max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-t-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-[0_24px_64px_rgba(20,25,31,0.22)] sm:rounded-2xl"
        style={{ paddingBottom: 'var(--sab)' }}
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] px-5 py-4 sm:px-6">
          <div>
            <h2
              id="recommendation-modal-title"
              className="text-lg font-semibold tracking-[-0.02em] text-[var(--ink-primary)] sm:text-xl"
            >
              Итоговая рекомендация для NovaSkill
            </h2>
            <p className="mt-0.5 text-xs text-[var(--ink-tertiary)]">
              Поэтапный гибридный переход на собственную команду
            </p>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Закрыть рекомендацию"
            className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[var(--ink-secondary)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
          >
            <X className="h-5 w-5" strokeWidth={1.9} aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-6 px-5 py-5 sm:px-6 sm:py-6">
          <div className="rounded-xl border border-[var(--status-balance-border)] bg-[var(--status-balance-bg)]/60 p-4">
            <p className="text-sm leading-relaxed text-[#0d4d46]">
              <strong>Вердикт:</strong> переходить на собственный отдел продаж стоит, но не одним
              днём. Сначала запустите собственное вечернее ядро (4–5&nbsp;чел. на 18:30–22:30) под
              горячие заявки, а через 4–6&nbsp;недель при подтверждении SLA и оплат масштабируйте
              команду до полного штата.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 tabular-nums">
            <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5">
              <p className="text-xs text-[var(--ink-tertiary)]">Полный штат при 6/1</p>
              <p className="mt-1 text-xl font-semibold text-[var(--ink-primary)]">
                {SCHEDULE_OPTIONS['6_1'].baseRounded}–{SCHEDULE_OPTIONS['6_1'].withReserveRounded}&nbsp;чел.
              </p>
              <p className="text-xs text-[var(--ink-tertiary)]">база / с резервом +20&nbsp;%</p>
            </div>
            <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5">
              <p className="text-xs text-[var(--ink-tertiary)]">Полный штат при 5/2</p>
              <p className="mt-1 text-xl font-semibold text-[var(--ink-primary)]">
                {SCHEDULE_OPTIONS['5_2'].baseRounded}–{SCHEDULE_OPTIONS['5_2'].withReserveRounded}&nbsp;чел.
              </p>
              <p className="text-xs text-[var(--ink-tertiary)]">база / с резервом +20&nbsp;%</p>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
              Риски, которые нужно закрыть до найма
            </h3>
            <ul className="mt-3 divide-y divide-[var(--border-hairline)] border-t border-b border-[var(--border-hairline)]">
              {KEY_RISKS.map((risk) => (
                <li key={risk.title} className="py-3 text-sm">
                  <p className="font-medium text-[var(--ink-primary)]">{risk.title}</p>
                  <p className="mt-0.5 leading-relaxed text-[var(--ink-secondary)]">
                    {risk.detail}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
                Краткий вывод для таблицы (3 предложения)
              </h3>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-md border border-[var(--border-strong)] px-3 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-subtle)]"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[var(--status-balance-ink)]" strokeWidth={2} aria-hidden="true" />
                    Скопировано
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-[var(--ink-secondary)]" strokeWidth={1.8} aria-hidden="true" />
                    Скопировать
                  </>
                )}
              </button>
            </div>
            <p className="mt-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5 text-xs leading-relaxed text-[var(--ink-secondary)] select-text">
              {EXECUTIVE_SUMMARY_COPY}
            </p>
          </div>
        </div>

        <div className="flex justify-end border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-5 py-3.5 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] cursor-pointer rounded-lg bg-[var(--accent)] px-5 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-hover)] sm:min-h-[40px]"
          >
            Закрыть
          </button>
        </div>
      </div>
    </div>
  );
}
