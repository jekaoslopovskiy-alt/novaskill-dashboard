export type PeriodId = 'june' | 'july' | 'august';
export type FunnelType = 'warm' | 'hot';
export type ScheduleId = '6_1' | '5_2';
export type LoadStatus = 'deficit' | 'balance' | 'reserve';

export interface PeriodMetrics {
  id: PeriodId;
  label: string;
  shortLabel: string;
  prepositional: string;
  dative: string;
  warmPerDay: number;
  hotPerDay: number;
  warmVsJunePct: number;
  hotVsJunePct: number;
  warmPerHot: number;
  note: string;
}

export interface FunnelStep {
  id: string;
  label: string;
  count: number;
  stepConversionPct: number;
  overallConversionPct: number;
}

export interface FunnelConfig {
  id: FunnelType;
  label: string;
  baseLabel: string;
  insightTitle: string;
  insightBody: string;
  steps: FunnelStep[];
}

export interface ScheduleCalculation {
  id: ScheduleId;
  label: string;
  shortLabel: string;
  shiftsPerWeek: number;
  baseExact: number;
  baseRounded: number;
  withReserveExact: number;
  withReserveRounded: number;
  baseFromCeilShift: number;
}

export const REPORT_META = {
  company: 'NovaSkill',
  observationPeriod: 'Июнь — август 2026',
  workDaysPerWeek: 7,
  dataSources: 'CRM, телефония и платформа курса (условные данные)',
} as const;

export const PERIODS: PeriodMetrics[] = [
  {
    id: 'june',
    label: 'Июнь',
    shortLabel: 'Июн',
    prepositional: 'июне',
    dative: 'июню',
    warmPerDay: 92,
    hotPerDay: 9,
    warmVsJunePct: 0,
    hotVsJunePct: 0,
    warmPerHot: 92 / 9,
    note: 'Базовая точка наблюдения: поток ещё умеренный, но уже работает 7 дней в неделю.',
  },
  {
    id: 'july',
    label: 'Июль',
    shortLabel: 'Июл',
    prepositional: 'июле',
    dative: 'июлю',
    warmPerDay: 127,
    hotPerDay: 14,
    warmVsJunePct: Math.round(((127 - 92) / 92) * 100),
    hotVsJunePct: Math.round(((14 - 9) / 9) * 100),
    warmPerHot: 127 / 14,
    note: 'Устойчивый рост спроса: +38\u00a0% по тёплым контактам и +56\u00a0% по горячим заявкам к июню.',
  },
  {
    id: 'august',
    label: 'Август',
    shortLabel: 'Авг',
    prepositional: 'августе',
    dative: 'августу',
    warmPerDay: 176,
    hotPerDay: 18,
    warmVsJunePct: Math.round(((176 - 92) / 92) * 100),
    hotVsJunePct: Math.round(((18 - 9) / 9) * 100),
    warmPerHot: 176 / 18,
    note: 'Поток почти удвоился за 2 месяца: 1 горячая заявка на каждые 9,8 нового тёплого контакта.',
  },
];

export const LAUNCH_PEAKS = {
  avgContactsPerDay: 420,
  maxContactsPerDay: 690,
  peakHotLeadsPerDay: 86,
  durationDays: 2,
} as const;

export const TRAFFIC_WINDOW = {
  eveningSharePct: 64,
  restSharePct: 36,
  eveningRange: '18:30–22:30',
  daysPerWeek: 7,
  peakDurationDays: 2,
} as const;

export const OUTSOURCE_TEAM = {
  headcount: 12,
  avgInShift: 9.2,
  callAttemptsPerManager: 96,
  messagesPerManager: 118,
  phoneMinutesWithRinging: 128,
  recordedHoursPerManager: 6.2,
  totalRecordedHoursPerDay: 9.2 * 6.2,
} as const;

export const RESPONSE_SPEED = {
  medianFirstTouch: '8\u00a0ч 40\u00a0мин',
  within15MinPct: 6,
  within3HoursPct: 34,
  autoReplyOnlyPct: 65,
} as const;

export const FUNNELS: Record<FunnelType, FunnelConfig> = {
  warm: {
    id: 'warm',
    label: 'Тёплые контакты',
    baseLabel: 'Из 100 новых тёплых контактов',
    insightTitle: 'Главный отток — между заказом и полной оплатой',
    insightBody:
      'Только 18 из 100 тёплых контактов оформляют заказ, и 7 полностью оплачивают за 14 дней. При медиане ответа 8\u00a0ч 40\u00a0мин часть лидов успевает остыть ещё до живого диалога.',
    steps: [
      { id: 'input', label: 'Новые тёплые контакты', count: 100, stepConversionPct: 100, overallConversionPct: 100 },
      { id: 'dialog', label: 'Начали диалог', count: 64, stepConversionPct: 64, overallConversionPct: 64 },
      { id: 'order', label: 'Оформили заказ или внесли деньги', count: 18, stepConversionPct: (18 / 64) * 100, overallConversionPct: 18 },
      { id: 'paid', label: 'Полностью оплатили за 14 дней', count: 7, stepConversionPct: (7 / 18) * 100, overallConversionPct: 7 },
    ],
  },
  hot: {
    id: 'hot',
    label: 'Горячие заявки',
    baseLabel: 'Из 100 горячих заявок',
    insightTitle: 'В 6,1 раза выше конверсия в полную оплату',
    insightBody:
      '43 из 100 горячих заявок доходят до полной оплаты (против 7 у тёплых). Именно эти заявки критичнее всего подхватывать человеком за 15 минут в вечернем окне 18:30–22:30.',
    steps: [
      { id: 'input', label: 'Входящие горячие заявки', count: 100, stepConversionPct: 100, overallConversionPct: 100 },
      { id: 'dialog', label: 'Начали диалог', count: 82, stepConversionPct: 82, overallConversionPct: 82 },
      { id: 'order', label: 'Оформили заказ или внесли деньги', count: 61, stepConversionPct: (61 / 82) * 100, overallConversionPct: 61 },
      { id: 'paid', label: 'Полностью оплатили за 14 дней', count: 43, stepConversionPct: (43 / 61) * 100, overallConversionPct: 43 },
    ],
  },
};

export const STAFFING_CONFIG = {
  usefulHoursPerDay: 48,
  usefulHoursPerShift: 7,
  daysPerWeek: 7,
  reserveRate: 0.2,
  minManagersInShift: 4,
  maxManagersInShift: 12,
  defaultManagersInShift: 7,
  deficitThresholdHours: 7.3,
  reserveThresholdHours: 6.2,
} as const;

export const SCHEDULE_OPTIONS: Record<ScheduleId, ScheduleCalculation> = {
  '6_1': buildSchedule('6_1', 'График 6/1', '6/1', 6),
  '5_2': buildSchedule('5_2', 'График 5/2', '5/2', 5),
};

function ceilSafe(value: number): number {
  return Math.ceil(Number(value.toFixed(6)));
}

function buildSchedule(
  id: ScheduleId,
  label: string,
  shortLabel: string,
  shiftsPerWeek: number,
): ScheduleCalculation {
  const { usefulHoursPerDay, usefulHoursPerShift, daysPerWeek, reserveRate } = STAFFING_CONFIG;
  const requiredPerShiftExact = usefulHoursPerDay / usefulHoursPerShift;
  const baseExact = (usefulHoursPerDay * daysPerWeek) / (usefulHoursPerShift * shiftsPerWeek);
  const withReserveExact = baseExact * (1 + reserveRate);
  const baseFromCeilShift = ceilSafe(Math.ceil(requiredPerShiftExact) * (daysPerWeek / shiftsPerWeek));

  return {
    id,
    label,
    shortLabel,
    shiftsPerWeek,
    baseExact,
    baseRounded: ceilSafe(baseExact),
    withReserveExact,
    withReserveRounded: ceilSafe(withReserveExact),
    baseFromCeilShift,
  };
}

export interface ShiftSimulationResult {
  managersInShift: number;
  hoursPerManager: number;
  utilizationPct: number;
  status: LoadStatus;
  statusLabel: string;
  statusDescription: string;
  staffNeededBase: number;
  staffNeededWithReserve: number;
}

export function simulateShift(
  managersInShift: number,
  scheduleId: ScheduleId,
): ShiftSimulationResult {
  const {
    usefulHoursPerDay,
    usefulHoursPerShift,
    daysPerWeek,
    reserveRate,
    deficitThresholdHours,
    reserveThresholdHours,
  } = STAFFING_CONFIG;
  const schedule = SCHEDULE_OPTIONS[scheduleId];

  const hoursPerManager = usefulHoursPerDay / managersInShift;
  const utilizationPct = (hoursPerManager / usefulHoursPerShift) * 100;

  let status: LoadStatus;
  let statusLabel: string;
  let statusDescription: string;

  if (hoursPerManager > deficitThresholdHours) {
    status = 'deficit';
    statusLabel = 'Дефицит';
    statusDescription =
      'Нагрузка выше 7,3\u00a0ч полезной работы на человека: растут очереди, падает доля ответов за 15 минут и теряются горячие заявки.';
  } else if (hoursPerManager < reserveThresholdHours) {
    status = 'reserve';
    statusLabel = 'Резерв';
    statusDescription =
      'Нагрузка ниже 6,2\u00a0ч полезной работы на человека: есть запас под вечерние всплески и запуски, но возрастает риск простоя и лишнего ФОТ в обычные дни.';
  } else {
    status = 'balance';
    statusLabel = 'Баланс';
    statusDescription =
      'Нагрузка в рабочем коридоре 6,2–7,3\u00a0ч: соответствует нормативу 7 полезных часов за смену без хронического перегруза и лишнего штата.';
  }

  const exactStaffBase = managersInShift * (daysPerWeek / schedule.shiftsPerWeek);
  const staffNeededBase = ceilSafe(exactStaffBase);
  const staffNeededWithReserve = ceilSafe(exactStaffBase * (1 + reserveRate));

  return {
    managersInShift,
    hoursPerManager,
    utilizationPct,
    status,
    statusLabel,
    statusDescription,
    staffNeededBase,
    staffNeededWithReserve,
  };
}

export const EXECUTIVE_SUMMARY_COPY =
  'Переходить к собственному отделу продаж стоит поэтапно по гибридной модели, а не резкой заменой подрядчика. Поток вырос почти вдвое с июня по август (176 тёплых и 18 горячих заявок в день), при этом 64\u00a0% обращений приходят с 18:30 до 22:30, а медиана ответа аутсорса — 8\u00a0ч 40\u00a0мин при всего 6\u00a0% ответов за 15 минут. Запустите собственное вечернее ядро из 4–5 менеджеров под горячие заявки (конверсия в полную оплату 43\u00a0% против 7\u00a0% у тёплых), оставив аутсорс на дневной хвост и пики запусков (до 690 контактов), а через 4–6 недель масштабируйтесь до полного штата: 8–10\u00a0чел. при 6/1 или 10–12\u00a0чел. при 5/2.';

export const ROADMAP_STEPS = [
  {
    step: '1',
    period: 'Недели 1–2',
    title: 'Собственное вечернее ядро',
    body: 'Нанять 4–5 менеджеров на смену 18:30–22:30 (в окно попадает 64\u00a0% потока) с приоритетом на горячие заявки и снятие автоответчика.',
    metric: 'Цель SLA: ответ ≤ 15\u00a0мин на горячие заявки',
  },
  {
    step: '2',
    period: 'Недели 3–6',
    title: 'Пилот рядом с аутсорсом',
    body: 'Подрядчик закрывает дневной хвост и 2-дневные пики запусков (420–690 контактов). Еженедельно сравниваем скорость и оплаты.',
    metric: 'Контрольная точка: ответ за 15\u00a0мин ≥ 50\u00a0%, медиана < 1\u00a0ч',
  },
  {
    step: '3',
    period: 'После 6 недель',
    title: 'Масштабирование до полного штата',
    body: 'При подтверждённом росте оплат расширяем команду: 8 чел. база / 10 с резервом при 6/1 или 10 чел. база / 12 с резервом при 5/2.',
    metric: 'Резерв +20\u00a0% на отпуска, болезни и пиковые дни',
  },
] as const;

export const KEY_RISKS = [
  {
    title: 'Расхождение графика в исходном плане',
    detail: 'Нужно заранее зафиксировать трудовую модель (6/1 или 5/2): разница составляет 2 человека в ФОТ.',
  },
  {
    title: 'Пики запусков 4–5× выше обычного дня',
    detail: 'Даже при полном штате 10–12\u00a0чел. на 2 пиковых дня (до 690 контактов и 86 горячих) выгоднее держать гибкий внешний резерв.',
  },
  {
    title: 'Разделение ролей, а не просто найм голов',
    detail: 'У подрядчика уже 12 человек (9,2 в смене), но 65\u00a0% сообщений ловит только автоматика — нужен контроль SLA и скриптов, иначе проблема переедет в штат.',
  },
] as const;

export function formatRuNumber(value: number, fractionDigits = 0): string {
  return value.toLocaleString('ru-RU', {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  });
}
