import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';

const RequestsContext = createContext();
const STORAGE_KEY = 'onboarding_requests';
const SEQ_KEY = 'onboarding_requests_seq';
const SEED_VERSION_KEY = 'onboarding_requests_seed_v';
const SEED_VERSION = 2; // bump to reset localStorage from stale seed

/* ───────── seed requests (5 заявок с разным наполнением) ───────── */
const seedRequests = [
  {
    id: 'DWH_INIT_1',
    docId: '5',
    comment: 'Нужна выгрузка лога онбординга в DWH для построения дашборда по адаптации новых сотрудников. Дашборд планируется в Superset, обновление — ежедневное.',
    tables: [
      {
        name: 'hr_team.employee_onboarding_log',
        fields: [
          { name: 'id', type: 'bigint', description: 'Идентификатор записи' },
          { name: 'employee_id', type: 'bigint', description: 'ID сотрудника' },
          { name: 'step_name', type: 'varchar(100)', description: 'Название шага онбординга' },
          { name: 'step_status', type: 'varchar(30)', description: 'Статус шага: pending, done, skipped' },
          { name: 'started_at', type: 'timestamp', description: 'Начало шага' },
          { name: 'completed_at', type: 'timestamp', description: 'Завершение шага' },
          { name: 'mentor_id', type: 'bigint', description: 'ID ментора' },
        ],
        technology: 'Greenplum ТБ',
        frequency: 'Ежедневно',
        clarification: '',
      },
    ],
    status: 'pending',
    author: 'Ольга Семёнова',
    createdAt: '10 минут назад',
    assignedTo: null,
    jira: { key: 'DEVEXP:11', label: 'В работе' },
  },
  {
    id: 'DWH_INIT_2',
    docId: '6',
    comment: 'Загрузить агрегат выручки в GreenPlum для отчётности перед бордом. Нужны две таблицы: основная + разрез по каналам.',
    tables: [
      {
        name: 'fin_team.daily_revenue_agg',
        fields: [
          { name: 'id', type: 'bigint', description: 'PK' },
          { name: 'report_date', type: 'date', description: 'Дата отчёта' },
          { name: 'channel', type: 'varchar(50)', description: 'Канал продаж' },
          { name: 'revenue', type: 'decimal(18,2)', description: 'Выручка за день' },
          { name: 'orders_count', type: 'integer', description: 'Количество заказов' },
          { name: 'avg_check', type: 'decimal(10,2)', description: 'Средний чек' },
          { name: 'refund_amount', type: 'decimal(18,2)', description: 'Сумма возвратов' },
          { name: 'net_revenue', type: 'decimal(18,2)', description: 'Чистая выручка' },
          { name: 'currency', type: 'varchar(3)', description: 'Валюта' },
        ],
        technology: 'Greenplum ТБ',
        frequency: 'Ежедневно',
        clarification: '',
      },
      {
        name: 'fin_team.revenue_by_region',
        fields: [
          { name: 'id', type: 'bigint', description: 'PK' },
          { name: 'report_date', type: 'date', description: 'Дата' },
          { name: 'region_code', type: 'varchar(10)', description: 'Код региона' },
          { name: 'region_name', type: 'varchar(100)', description: 'Название региона' },
          { name: 'revenue', type: 'decimal(18,2)', description: 'Выручка' },
          { name: 'yoy_growth', type: 'decimal(5,2)', description: 'Рост год к году, %' },
        ],
        technology: 'Greenplum ТБ',
        frequency: 'Ежедневно',
        clarification: '',
      },
    ],
    status: 'assigned',
    author: 'Елена Кузнецова',
    createdAt: '2 часа назад',
    assignedTo: 'Дежур Мажорный',
    jira: { key: 'DEVEXP:12', label: 'В работе' },
  },
  {
    id: 'DWH_INIT_3',
    docId: '7',
    comment: 'Прошу затянуть сырые UTM-данные для анализа эффективности рекламных кампаний Q4.',
    tables: [{
      name: 'marketing.utm_attribution_raw',
      fields: [
        { name: 'id', type: 'bigint', description: 'PK' },
        { name: 'session_id', type: 'varchar(64)', description: 'ID сессии' },
        { name: 'utm_source', type: 'varchar(100)', description: 'Источник' },
        { name: 'utm_medium', type: 'varchar(100)', description: 'Канал' },
        { name: 'utm_campaign', type: 'varchar(255)', description: 'Кампания' },
        { name: 'landing_url', type: 'text', description: 'URL входа' },
        { name: 'click_ts', type: 'timestamp', description: 'Время клика' },
        { name: 'conversion_ts', type: 'timestamp', description: 'Время конверсии' },
        { name: 'revenue', type: 'decimal(12,2)', description: 'Выручка с конверсии' },
        { name: 'device_type', type: 'varchar(20)', description: 'Тип устройства' },
        { name: 'browser', type: 'varchar(50)', description: 'Браузер' },
        { name: 'os', type: 'varchar(30)', description: 'ОС' },
      ],
      technology: 'Greenplum ТБ',
      frequency: '',
      clarification: '',
    }],
    status: 'pending',
    author: 'Кирилл Новиков',
    createdAt: '1 час назад',
    assignedTo: null,
    jira: { key: 'DEVEXP:13', label: 'Создана' },
  },
  {
    id: 'DWH_INIT_4',
    docId: '8',
    comment: 'Затянуть метрики SLA доставки + историю нарушений + справочник курьерских служб. Три таблицы для квартального ревью логистики.',
    tables: [
      { name: 'logistics.delivery_sla_metrics', fields: [
        { name: 'id', type: 'bigint', description: 'PK' },
        { name: 'order_id', type: 'varchar(30)', description: 'Номер заказа' },
        { name: 'region', type: 'varchar(100)', description: 'Регион доставки' },
        { name: 'promised_date', type: 'date', description: 'Обещанная дата' },
        { name: 'actual_date', type: 'date', description: 'Фактическая дата' },
        { name: 'sla_met', type: 'boolean', description: 'SLA выполнен' },
        { name: 'delay_hours', type: 'decimal(6,1)', description: 'Часов просрочки' },
      ], technology: 'Greenplum ТБ', frequency: 'Еженедельно', clarification: '' },
      { name: 'logistics.sla_violations_history', fields: [
        { name: 'violation_id', type: 'bigint', description: 'PK' },
        { name: 'order_id', type: 'varchar(30)', description: 'Номер заказа' },
        { name: 'violation_type', type: 'varchar(50)', description: 'Тип нарушения' },
        { name: 'root_cause', type: 'varchar(200)', description: 'Причина' },
        { name: 'created_at', type: 'timestamp', description: 'Дата фиксации' },
      ], technology: 'Greenplum ТБ', frequency: 'Еженедельно', clarification: '' },
      { name: 'logistics.courier_services_ref', fields: [
        { name: 'service_id', type: 'integer', description: 'PK' },
        { name: 'service_name', type: 'varchar(100)', description: 'Название КС' },
        { name: 'contract_sla_hours', type: 'integer', description: 'SLA по договору, часов' },
      ], technology: 'Greenplum ТБ', frequency: 'Еженедельно', clarification: '' },
    ],
    status: 'rejected',
    author: 'Сергей Морозов',
    createdAt: '5 часов назад',
    assignedTo: null,
    jira: { key: 'DEVEXP:14', label: 'Отклонена' },
  },
  {
    id: 'DWH_INIT_5',
    docId: '9',
    comment: 'Нужна история фича-флагов в DWH для анализа влияния релизов на метрики.',
    tables: [{
      name: 'product.feature_flags_history',
      fields: [
        { name: 'flag_id', type: 'varchar(100)', description: 'Идентификатор флага' },
        { name: 'enabled', type: 'boolean', description: 'Включён / выключен' },
        { name: 'changed_by', type: 'varchar(100)', description: 'Кто изменил' },
        { name: 'changed_at', type: 'timestamp', description: 'Когда изменил' },
      ],
      technology: 'Greenplum ТБ',
      frequency: 'Ежедневно',
      clarification: '',
    }],
    status: 'done',
    author: 'Даниил Волков',
    createdAt: 'вчера',
    assignedTo: 'Дежур Мажорный',
    jira: { key: 'DEVEXP:15', label: 'Готово' },
  },
];

let nextSeqId = 6;

/* ───────── localStorage helpers ───────── */
function loadRequests() {
  try {
    const v = localStorage.getItem(SEED_VERSION_KEY);
    if (!v || parseInt(v, 10) < SEED_VERSION) {
      // seed changed — wipe stale data
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(SEQ_KEY);
      localStorage.setItem(SEED_VERSION_KEY, String(SEED_VERSION));
      return null;
    }
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* corrupted — fall back to seed */ }
  return null;
}

function loadSeqId() {
  try {
    const raw = localStorage.getItem(SEQ_KEY);
    if (raw) return parseInt(raw, 10);
  } catch { /* ignore */ }
  return 6;
}

function saveRequests(requests) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(requests)); } catch { /* quota */ }
}

function saveSeqId(seq) {
  try { localStorage.setItem(SEQ_KEY, String(seq)); } catch { /* quota */ }
}

export function RequestsProvider({ children }) {
  const [requests, setRequests] = useState(() => loadRequests() || seedRequests);
  const seqRef = useRef(loadSeqId());

  // Persist to localStorage on every change
  useEffect(() => {
    saveRequests(requests);
  }, [requests]);

  const addRequest = useCallback((data) => {
    const seq = seqRef.current++;
    saveSeqId(seqRef.current);
    const id = `DWH_INIT_${seq}`;
    const request = {
      id,
      docId: data.docId || null,
      comment: data.comment || '',
      tables: data.tables || [],
      status: 'pending',
      author: data.author || 'Бесстрашный исследователь',
      createdAt: 'только что',
      assignedTo: null,
      jira: { key: `DEVEXP:${10 + seq}`, label: 'В работе' },
    };
    setRequests(prev => [request, ...prev]);
    return id;
  }, []);

  const updateRequest = useCallback((id, updates) => {
    setRequests(prev => prev.map(r => r.id === id ? { ...r, ...updates } : r));
  }, []);

  const removeRequest = useCallback((id) => {
    setRequests(prev => prev.filter(r => r.id !== id));
  }, []);

  const getRequest = useCallback((id) => {
    return requests.find(r => r.id === id) || null;
  }, [requests]);

  return (
    <RequestsContext.Provider value={{ requests, addRequest, updateRequest, removeRequest, getRequest }}>
      {children}
    </RequestsContext.Provider>
  );
}

export function useRequests() {
  const ctx = useContext(RequestsContext);
  if (!ctx) throw new Error('useRequests must be used within RequestsProvider');
  return ctx;
}
