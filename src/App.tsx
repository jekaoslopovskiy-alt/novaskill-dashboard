import { useState } from 'react';
import { DecisionSection } from './components/DecisionSection';
import { DynamicsSection } from './components/DynamicsSection';
import { FunnelSection } from './components/FunnelSection';
import { Header } from './components/Header';
import { HeroSummary } from './components/HeroSummary';
import { OperationsSection } from './components/OperationsSection';
import { RecommendationModal } from './components/RecommendationModal';
import { StaffingSection } from './components/StaffingSection';
import {
  PERIODS,
  REPORT_META,
  STAFFING_CONFIG,
  type FunnelType,
  type PeriodId,
  type ScheduleId,
} from './data/novaskill';

export default function App() {
  const [selectedPeriod, setSelectedPeriod] = useState<PeriodId>('august');
  const [selectedFunnel, setSelectedFunnel] = useState<FunnelType>('warm');
  const [managersInShift, setManagersInShift] = useState<number>(
    STAFFING_CONFIG.defaultManagersInShift,
  );
  const [scheduleId, setScheduleId] = useState<ScheduleId>('5_2');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const currentMetrics =
    PERIODS.find((period) => period.id === selectedPeriod) ?? PERIODS[PERIODS.length - 1];

  return (
    <div className="min-h-[100dvh] bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <Header onOpenRecommendation={() => setIsModalOpen(true)} />

      <main>
        <HeroSummary
          selectedPeriod={selectedPeriod}
          onSelectPeriod={setSelectedPeriod}
          currentMetrics={currentMetrics}
        />

        <DynamicsSection
          selectedPeriod={selectedPeriod}
          currentMetrics={currentMetrics}
        />

        <OperationsSection />

        <FunnelSection
          selectedFunnel={selectedFunnel}
          onSelectFunnel={setSelectedFunnel}
        />

        <StaffingSection
          managersInShift={managersInShift}
          onChangeManagersInShift={setManagersInShift}
          scheduleId={scheduleId}
          onSelectSchedule={setScheduleId}
        />

        <DecisionSection onOpenRecommendation={() => setIsModalOpen(true)} />
      </main>

      <footer
        className="border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)] py-8"
        style={{ paddingBottom: 'calc(2rem + var(--sab))' }}
      >
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 text-xs text-[var(--ink-tertiary)] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>
            {REPORT_META.company} · Интерактивный отчёт для решения о собственном отделе продаж
          </p>
          <p>Данные условные · {REPORT_META.observationPeriod}</p>
        </div>
      </footer>

      <RecommendationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
}
