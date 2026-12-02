import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useDocuments } from '../data/DocumentsContext';
import { useAlert } from '../components/SuccessAlert';

// Данные для дропдаунов
const ownerOptions = [
  'Data Engineering',
  'Data Analytics',
  'Data Science',
  'Platform',
  'Backend',
  'Frontend',
  'DevOps',
  'Security',
  'Product',
  'QA',
];

const databaseOptions = ['Oracle', 'ClickHouse', 'GreenPlum'];

const schemaOptions = {
  'Oracle': ['STAGE', 'DWH', 'ODS', 'MART'],
  'ClickHouse': ['STAGE', 'RAW', 'DWH', 'ANALYTICS'],
  'GreenPlum': ['PUBLIC', 'STAGE', 'DWH', 'SANDBOX'],
};

const tableOptions = {
  'STAGE': ['ecom_team.prelead_seller_sign', 'ecom_team.orders', 'ecom_team.customers', 'screpka_orders_company', 'girbo_financial_result_simple'],
  'DWH': ['dim_client', 'fact_orders', 'dim_product'],
  'ODS': ['ods_transactions', 'ods_accounts', 'ods_contracts'],
  'MART': ['mart_sales', 'mart_retention', 'mart_funnel'],
  'RAW': ['raw_events', 'raw_clicks', 'raw_sessions'],
  'ANALYTICS': ['report_daily', 'report_weekly', 'report_monthly'],
  'PUBLIC': ['users', 'orders', 'products'],
  'SANDBOX': ['tmp_analysis', 'tmp_model', 'tmp_export'],
};

// Данные для внешнего источника (по макету Figma)
const extSourceOptions = [
  'iron_wall', 'opendata', 'pg-public', 'pg-public1',
  'pg-public2', 'pg-public3', 'pg-public4', 'pg-public5',
];

const extDatabaseOptions = {
  'iron_wall': ['iron_db_prod', 'iron_db_stage'],
  'opendata': ['opendata_main', 'opendata_archive'],
  'pg-public': ['pg_main', 'pg_analytics'],
  'pg-public1': ['pg1_prod', 'pg1_test'],
  'pg-public2': ['pg2_prod', 'pg2_stage'],
  'pg-public3': ['pg3_main'],
  'pg-public4': ['pg4_prod', 'pg4_dev'],
  'pg-public5': ['pg5_prod'],
};

const extSchemaOptions = {
  'iron_db_prod': ['public', 'core', 'analytics'],
  'iron_db_stage': ['staging', 'raw'],
  'opendata_main': ['datasets', 'references'],
  'opendata_archive': ['archive_2024', 'archive_2023'],
  'pg_main': ['public', 'billing'],
  'pg_analytics': ['reports', 'metrics'],
  'pg1_prod': ['public', 'orders'],
  'pg1_test': ['test_schema'],
  'pg2_prod': ['public', 'warehouse'],
  'pg2_stage': ['staging'],
  'pg3_main': ['public', 'integration'],
  'pg4_prod': ['public', 'partner'],
  'pg4_dev': ['dev_schema'],
  'pg5_prod': ['public'],
};

const extTableOptions = {
  'public': ['users', 'transactions', 'accounts', 'sessions'],
  'core': ['dim_client', 'dim_product', 'fact_orders'],
  'analytics': ['daily_metrics', 'weekly_report', 'funnel_data'],
  'staging': ['stg_orders', 'stg_users', 'stg_events'],
  'raw': ['raw_events', 'raw_logs'],
  'datasets': ['population', 'economics', 'transport'],
  'references': ['countries', 'currencies', 'categories'],
  'archive_2024': ['q1_data', 'q2_data', 'q3_data'],
  'archive_2023': ['annual_report', 'monthly_stats'],
  'billing': ['invoices', 'payments', 'subscriptions'],
  'reports': ['daily_summary', 'weekly_kpi'],
  'metrics': ['conversion', 'retention', 'revenue'],
  'orders': ['order_items', 'order_headers', 'order_status'],
  'test_schema': ['test_users', 'test_orders'],
  'warehouse': ['stock', 'shipments', 'returns'],
  'integration': ['api_logs', 'sync_status'],
  'partner': ['partner_orders', 'partner_products'],
  'dev_schema': ['dev_test_table'],
};

// Предустановленные поля для конкретных таблиц (подгружаются при выборе таблицы)
const tableFieldsPreset = {
  'screpka_orders_company': [
    { name: 'id', type: 'NUMBER', description: '', inTable: true },
    { name: 'inn', type: 'VARCHAR2', description: '', inTable: true },
    { name: 'kpp', type: 'VARCHAR2', description: '', inTable: true },
    { name: 'customer_code', type: 'VARCHAR2', description: '', inTable: true },
    { name: 'incorporation_date', type: 'DATE', description: '', inTable: true },
    { name: 'tax_regime_id', type: 'NUMBER', description: '', inTable: true },
    { name: 'updated', type: 'DATE', description: '', inTable: true },
    { name: 'legal_full_name', type: 'VARCHAR2', description: '', inTable: true },
    { name: 'legal_short_name', type: 'VARCHAR2', description: '', inTable: true },
    { name: 'request_id', type: 'VARCHAR2', description: '', inTable: true },
    { name: 'tax_agency_code_old', type: 'VARCHAR2', description: '', inTable: true },
    { name: 'updated_by_event', type: 'DATE', description: '', inTable: true },
    { name: 'representative_id', type: 'NUMBER', description: '', inTable: true },
    { name: 'oktmo_old', type: 'VARCHAR2', description: '', inTable: true },
    { name: 'is_contains_yellow_payments', type: 'CHAR', description: '', inTable: true },
    { name: 'count_tries_get_tax_return', type: 'NUMBER', description: '', inTable: true },
    { name: 'is_draft', type: 'CHAR', description: '', inTable: true },
    { name: 'address', type: 'VARCHAR2', description: '', inTable: true },
    { name: 'address_ext', type: 'NUMBER', description: '', inTable: true },
    { name: 'to_take_p2p_as_income', type: 'CHAR', description: '', inTable: true },
    { name: 'activity_code_manual', type: 'VARCHAR2', description: '', inTable: true },
    { name: 'is_active', type: 'CHAR', description: '', inTable: true },
    { name: 'elba_integration', type: 'CHAR', description: '', inTable: true },
    { name: 'elba_login', type: 'VARCHAR2', description: '', inTable: true },
    { name: 'elba_token', type: 'VARCHAR2', description: '', inTable: true },
    { name: 'ogrn', type: 'VARCHAR2', description: '', inTable: true },
    { name: 'tax_calc_start_date', type: 'DATE', description: '', inTable: true },
    { name: 'fns_payment_requisites_id', type: 'NUMBER', description: '', inTable: true },
    { name: 'oktmo', type: 'VARCHAR2', description: '', inTable: true },
    { name: 'oktmo_auto', type: 'VARCHAR2', description: '', inTable: true },
    { name: 'tax_agency_code', type: 'VARCHAR2', description: '', inTable: true },
    { name: 'tax_agency_code_manual', type: 'VARCHAR2', description: '', inTable: true },
    { name: 'is_yellow', type: 'CHAR', description: '', inTable: true },
    { name: 'have_envd', type: 'CHAR', description: '', inTable: true },
    { name: 'default_bank', type: 'VARCHAR2', description: '', inTable: true },
    { name: 'is_promo', type: 'CHAR', description: '', inTable: true },
    { name: 'allow_patent', type: 'CHAR', description: '', inTable: true },
    { name: 'allow_toward_tax', type: 'CHAR', description: '', inTable: true },
    { name: 'is_accountant', type: 'CHAR', description: '', inTable: true },
    { name: 'closing_date', type: 'DATE', description: '', inTable: true },
    { name: 'declaration_gen_start_date', type: 'DATE', description: '', inTable: true },
    { name: 'mt_change_date', type: 'DATE', description: '', inTable: true },
    { name: 'is_apibank_payments', type: 'NUMBER', description: '', inTable: true },
    { name: 'is_always_sync_accounts', type: 'CHAR', description: '', inTable: true },
    { name: 'tax_calc_start_date_auto', type: 'DATE', description: '', inTable: true },
    { name: 'self_employed_start_date', type: 'DATE', description: '', inTable: true },
    { name: 'self_employed', type: 'NUMBER', description: '', inTable: true },
    { name: 'moneybox_accumulation', type: 'CHAR', description: '', inTable: true },
    { name: 'have_tax_postponement', type: 'VARCHAR2', description: '', inTable: true },
    { name: 'have_fee_postponement', type: 'VARCHAR2', description: '', inTable: true },
    { name: 'enp_tax_start_date', type: 'DATE', description: '', inTable: true },
    { name: 'tax_calc_end_date', type: 'DATE', description: '', inTable: true },
    { name: 'tariff_disable_date', type: 'DATE', description: '', inTable: true },
    { name: 'last_msp_check', type: 'TIMESTAMP(6) WITH TIME ZONE', description: '', inTable: true },
    { name: 'msp_status', type: 'NUMBER', description: '', inTable: true },
    { name: 'default_tax_system_manual', type: 'NUMBER', description: '', inTable: true },
    { name: 'tar_org_id', type: 'CLOB', description: '', inTable: true },
    { name: 'usn_start_date', type: 'DATE', description: '', inTable: true },
    { name: 'factoring_marketplace_without_tax_date', type: 'DATE', description: '', inTable: true },
    { name: 'tax_precalc_start_year', type: 'NUMBER', description: '', inTable: true },
  ],
  'girbo_financial_result_simple': [
    { name: 'id', type: 'NUMBER', description: '', inTable: true },
    { name: 'okud', type: 'VARCHAR2', description: '', inTable: true },
    { name: 'revenue_num', type: 'VARCHAR2', description: '', inTable: true },
    { name: 'revenue_fiscal_year', type: 'NUMBER', description: '', inTable: true },
    { name: 'revenue_prev_year', type: 'NUMBER', description: '', inTable: true },
    { name: 'normal_operation_costs_num', type: 'VARCHAR2', description: '', inTable: true },
    { name: 'normal_operation_costs_fiscal_year', type: 'NUMBER', description: '', inTable: true },
    { name: 'normal_operation_costs_prev_year', type: 'NUMBER', description: '', inTable: true },
    { name: 'accrued_interest_expense_num', type: 'VARCHAR2', description: '', inTable: true },
    { name: 'accrued_interest_expense_fiscal_year', type: 'NUMBER', description: '', inTable: true },
    { name: 'accrued_interest_expense_prev_year', type: 'NUMBER', description: '', inTable: true },
    { name: 'other_income_num', type: 'VARCHAR2', description: '', inTable: true },
    { name: 'other_income_fiscal_year', type: 'NUMBER', description: '', inTable: true },
    { name: 'other_income_prev_year', type: 'NUMBER', description: '', inTable: true },
    { name: 'other_expense_num', type: 'VARCHAR2', description: '', inTable: true },
    { name: 'other_expense_fiscal_year', type: 'NUMBER', description: '', inTable: true },
    { name: 'other_expense_prev_year', type: 'NUMBER', description: '', inTable: true },
    { name: 'income_tax_num', type: 'VARCHAR2', description: '', inTable: true },
    { name: 'income_tax_fiscal_year', type: 'NUMBER', description: '', inTable: true },
    { name: 'income_tax_prev_year', type: 'NUMBER', description: '', inTable: true },
    { name: 'net_profit_loss_num', type: 'VARCHAR2', description: '', inTable: true },
    { name: 'net_profit_loss_fiscal_year', type: 'NUMBER', description: '', inTable: true },
    { name: 'net_profit_loss_prev_year', type: 'NUMBER', description: '', inTable: true },
    { name: 'mt_change_date', type: 'DATE', description: '', inTable: true },
  ],
};

// Предлагаемые теги для конкретных таблиц (подставляются в дропдаун при выборе таблицы)
const tableTagsPreset = {
  'screpka_orders_company': ['Скрепка', 'Заказы', 'Компании', 'E-Commerce', 'DWH', 'Чат', 'Bennu', 'Общение с клиентами', 'Коммуникации'],
  'girbo_financial_result_simple': ['ГИРБО', 'Финансы', 'Отчётность', 'Бухгалтерия', 'DWH', 'Чат', 'Bennu', 'Общение с клиентами', 'Коммуникации'],
};

// Словарь описаний полей для ИИ-автозаполнения (регистронезависимый поиск по имени)
const aiFieldDescriptions = {
  'id': 'Уникальный идентификатор записи',
  'inn': 'ИНН организации',
  'kpp': 'КПП организации',
  'ogrn': 'ОГРН организации',
  'customer_code': 'Код клиента в системе',
  'incorporation_date': 'Дата регистрации организации',
  'tax_regime_id': 'Идентификатор налогового режима',
  'updated': 'Дата последнего обновления записи',
  'legal_full_name': 'Полное юридическое наименование',
  'legal_short_name': 'Сокращённое наименование',
  'request_id': 'Идентификатор запроса',
  'tax_agency_code_old': 'Код налогового органа (устаревший)',
  'tax_agency_code': 'Код налогового органа',
  'tax_agency_code_manual': 'Код налогового органа (указан вручную)',
  'updated_by_event': 'Дата обновления событием или запросом',
  'representative_id': 'Идентификатор представителя',
  'oktmo_old': 'ОКТМО (устаревший)',
  'oktmo': 'ОКТМО (указан вручную)',
  'oktmo_auto': 'ОКТМО (определён автоматически)',
  'is_contains_yellow_payments': 'Признак наличия жёлтых платежей',
  'count_tries_get_tax_return': 'Количество неуспешных запросов налоговых деклараций',
  'is_draft': 'Признак черновика',
  'address': 'Адрес организации',
  'address_ext': 'Дополнение к адресу',
  'to_take_p2p_as_income': 'Признак учёта P2P-платежей как дохода',
  'activity_code_manual': 'ОКВЭД (указан вручную)',
  'is_active': 'Признак активности записи',
  'elba_integration': 'Признак интеграции с Эльбой',
  'elba_login': 'Логин в системе Эльба',
  'elba_token': 'Токен авторизации в Эльбе',
  'tax_calc_start_date': 'Дата начала налоговых расчётов',
  'tax_calc_start_date_auto': 'Дата начала расчётов (определена автоматически)',
  'tax_calc_end_date': 'Дата окончания налоговых расчётов',
  'fns_payment_requisites_id': 'Идентификатор платёжных реквизитов ФНС',
  'is_yellow': 'Признак жёлтой компании',
  'have_envd': 'Признак наличия ЕНВД',
  'default_bank': 'Основной банк обслуживания',
  'is_promo': 'Признак промо-клиента',
  'allow_patent': 'Разрешение на патентную систему',
  'allow_toward_tax': 'Разрешение на предрасчёт налогов',
  'is_accountant': 'Признак клиента бухгалтера',
  'closing_date': 'Дата ликвидации организации',
  'declaration_gen_start_date': 'Дата начала генерации деклараций',
  'mt_change_date': 'Дата последнего изменения (техническое поле)',
  'is_apibank_payments': 'Признак API-банковских платежей',
  'is_always_sync_accounts': 'Признак постоянной синхронизации счетов',
  'self_employed_start_date': 'Дата начала статуса самозанятого',
  'self_employed': 'Признак самозанятого',
  'moneybox_accumulation': 'Признак накопления с пополнений собственными средствами',
  'have_tax_postponement': 'Признак наличия отсрочки по налогам',
  'have_fee_postponement': 'Признак наличия отсрочки по взносам',
  'enp_tax_start_date': 'Дата начала сдачи уведомлений ЕНП по налогам',
  'tariff_disable_date': 'Дата отключения тарифа',
  'last_msp_check': 'Время последней проверки статуса МСП',
  'msp_status': 'Статус в реестре МСП',
  'default_tax_system_manual': 'Налоговая система по умолчанию (указана вручную)',
  'tar_org_id': 'Идентификатор организации в экосистеме ЦБ',
  'usn_start_date': 'Дата перехода на УСН',
  'factoring_marketplace_without_tax_date': 'Дата начала факторинга без учёта налогов',
  'tax_precalc_start_year': 'Год начала предварительного расчёта налогов',
  '__deleted': 'Признак удалённой записи (soft delete)',
  'ens_service_enabled': 'Дата подключения сервиса ЕНС',
  'tech_updated_at': 'Дата обновления (техническое поле DWH)',
  'created_at': 'Дата и время создания записи',
  'updated_at': 'Дата и время последнего обновления',
  'status': 'Текущий статус записи',
  'name': 'Наименование',
  'description': 'Текстовое описание',
  'email': 'Адрес электронной почты',
  'phone': 'Номер телефона',
  'region_code': 'Код региона',
  'region_id': 'Идентификатор региона',
  'manager_id': 'Идентификатор ответственного менеджера',
  'amount': 'Сумма',
  'currency': 'Валюта',
  'type': 'Тип записи',
  'category': 'Категория',
  'source_system': 'Система-источник данных',
  'is_current': 'Признак текущей актуальной версии',
  'valid_from': 'Дата начала действия записи',
  'valid_to': 'Дата окончания действия записи',
  'version': 'Номер версии записи',
  'created_by': 'Автор создания записи',
  'deleted_at': 'Дата удаления записи',
  'sign_date': 'Дата подписания',
  'seller_code': 'Код продавца',
  'segment': 'Сегмент клиента',
  // girbo_financial_result_simple
  'okud': 'Код формы по ОКУД',
  'revenue_num': 'Номер пояснения к строке выручки',
  'revenue_fiscal_year': 'Выручка за отчётный год',
  'revenue_prev_year': 'Выручка за предыдущий год',
  'normal_operation_costs_num': 'Номер пояснения к строке себестоимости',
  'normal_operation_costs_fiscal_year': 'Себестоимость за отчётный год',
  'normal_operation_costs_prev_year': 'Себестоимость за предыдущий год',
  'accrued_interest_expense_num': 'Номер пояснения к строке процентных расходов',
  'accrued_interest_expense_fiscal_year': 'Проценты к уплате за отчётный год',
  'accrued_interest_expense_prev_year': 'Проценты к уплате за предыдущий год',
  'other_income_num': 'Номер пояснения к строке прочих доходов',
  'other_income_fiscal_year': 'Прочие доходы за отчётный год',
  'other_income_prev_year': 'Прочие доходы за предыдущий год',
  'other_expense_num': 'Номер пояснения к строке прочих расходов',
  'other_expense_fiscal_year': 'Прочие расходы за отчётный год',
  'other_expense_prev_year': 'Прочие расходы за предыдущий год',
  'income_tax_num': 'Номер пояснения к строке налога на прибыль',
  'income_tax_fiscal_year': 'Налог на прибыль за отчётный год',
  'income_tax_prev_year': 'Налог на прибыль за предыдущий год',
  'net_profit_loss_num': 'Номер пояснения к строке чистой прибыли/убытка',
  'net_profit_loss_fiscal_year': 'Чистая прибыль (убыток) за отчётный год',
  'net_profit_loss_prev_year': 'Чистая прибыль (убыток) за предыдущий год',
};

// Фолбэк-генерация описания по типу поля
function descByFieldType(type) {
  const t = (type || '').toLowerCase();
  if (t.includes('timestamp') || t === 'date') return 'Дата и время';
  if (t.includes('int') || t === 'number' || t === 'numeric') return 'Числовое значение';
  if (t.includes('char') || t.includes('varchar') || t === 'text' || t === 'clob') return 'Текстовое значение';
  if (t.includes('bool')) return 'Логический признак (да/нет)';
  if (t.includes('json')) return 'Данные в формате JSON';
  return '';
}

const loadFrequencyOptions = [
  { value: 'Ежедневный', description: 'Запуск расчёта раз в день в указанное время.' },
  { value: 'По расписанию', description: 'Запуск расчёта с определенной частотой и в рамках указанного интервала (≥ 1 раз в день)' },
];

const cardCls = 'bg-white rounded-[20px] px-5 pt-[6px] pb-5';
const cardShadow = { boxShadow: '0px 4px 8px rgba(0,0,0,0.05)' };

function SectionHeader({ title, subtitle, rightText, onRightClick, rightAccessory }) {
  return (
    <div className="flex items-center gap-4 w-full">
      <div className="flex-1 flex items-start min-w-0 py-3 gap-4">
        <div className="flex-1 flex flex-col gap-0.5 items-start justify-center min-w-0">
          <span className="text-lg font-medium text-[#191919] leading-[22px] w-full">{title}</span>
          {subtitle && <span className="text-sm text-[#676767] leading-[18px] tracking-[0.14px] w-full">{subtitle}</span>}
        </div>
      </div>
      {rightText && <div className="flex items-center h-[22px] shrink-0"><button onClick={onRightClick} className="border-none bg-transparent cursor-pointer p-0 text-sm font-medium text-[#835de1] leading-[18px] tracking-[0.14px] whitespace-nowrap">{rightText}</button></div>}
      {rightAccessory && <div className="flex items-center h-[22px] shrink-0">{rightAccessory}</div>}
    </div>
  );
}

// Компонент Dropdown
function Dropdown({ label, placeholder, options, value, onChange, disabled }) {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className={`flex items-center rounded-xl px-5 w-full text-left border-none transition-all ${
          disabled
            ? 'bg-[rgba(25,25,25,0.05)] cursor-not-allowed opacity-50'
            : isOpen
              ? 'bg-[rgba(25,25,25,0.05)] ring-2 ring-[#835de1] cursor-pointer'
              : 'bg-[rgba(25,25,25,0.05)] cursor-pointer hover:bg-[rgba(25,25,25,0.08)]'
        }`}
      >
        <div className="flex-1 flex flex-col gap-2 py-3">
          <div className="flex items-center h-5"><span className="text-sm font-medium text-[#191919] leading-[18px] tracking-[0.14px]">{label}</span></div>
          <span className={`text-base leading-5 tracking-[0.16px] ${value ? 'text-[#191919]' : 'text-[#949494]'}`}>
            {value || placeholder}
          </span>
        </div>
        <div className="flex items-center justify-center pl-4 self-stretch shrink-0">
          <img
            src={`${import.meta.env.BASE_URL}assets/icon-chevron-down.svg`}
            alt=""
            className={`w-3 h-3 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          />
        </div>
      </button>

      {isOpen && options.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-xl shadow-[0px_4px_16px_rgba(0,0,0,0.12)] border border-[rgba(25,25,25,0.08)] z-50 overflow-hidden max-h-[240px] overflow-y-auto">
          {options.map((option) => (
            <button
              key={option}
              onClick={() => {
                onChange(option);
                setIsOpen(false);
              }}
              className={`flex items-center w-full px-5 py-3 border-none text-left cursor-pointer transition-colors text-base leading-5 tracking-[0.16px] ${
                value === option
                  ? 'bg-[rgba(131,93,225,0.08)] text-[#835de1] font-medium'
                  : 'bg-transparent text-[#191919] hover:bg-[rgba(25,25,25,0.04)]'
              }`}
            >
              {option}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// Кастомный дропдаун частоты загрузки (с описаниями и галочкой)
function FrequencyDropdown({ value, onChange, options }) {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center rounded-xl px-5 w-full text-left border-none transition-all ${
          isOpen
            ? 'bg-[rgba(25,25,25,0.05)] ring-2 ring-[#835de1] cursor-pointer'
            : 'bg-[rgba(25,25,25,0.05)] cursor-pointer hover:bg-[rgba(25,25,25,0.08)]'
        }`}
      >
        <div className="flex-1 flex flex-col gap-2 py-3">
          <div className="flex items-center h-5"><span className="text-sm font-medium text-[#191919] leading-[18px] tracking-[0.14px]">Частота загрузки</span></div>
          <span className={`text-base leading-5 tracking-[0.16px] ${value ? 'text-[#191919]' : 'text-[#949494]'}`}>
            {value || 'Выберите частоту'}
          </span>
        </div>
        <div className="flex items-center justify-center pl-4 self-stretch shrink-0">
          <img
            src={`${import.meta.env.BASE_URL}assets/icon-chevron-down.svg`}
            alt=""
            className={`w-3 h-3 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          />
        </div>
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-xl shadow-[0px_4px_16px_rgba(0,0,0,0.12)] border border-[rgba(25,25,25,0.08)] z-50 overflow-hidden">
          {options.map((opt) => (
            <button
              key={opt.value}
              onClick={() => {
                onChange(opt.value);
                setIsOpen(false);
              }}
              className={`flex items-start w-full px-5 py-3 border-none text-left cursor-pointer transition-colors ${
                value === opt.value
                  ? 'bg-[rgba(25,25,25,0.02)]'
                  : 'bg-transparent hover:bg-[rgba(25,25,25,0.04)]'
              }`}
            >
              <div className="flex-1 flex flex-col gap-0.5">
                <span className="text-base font-semibold text-[#191919] leading-5 tracking-[0.16px]">{opt.value}</span>
                <span className="text-sm text-[#6E6E6E] leading-[18px] tracking-[0.14px]">{opt.description}</span>
              </div>
              {value === opt.value && (
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="shrink-0 mt-0.5 ml-3">
                  <path d="M4 10.5L8 14.5L16 6.5" stroke="#4CAF50" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

const dbColors = {
  'Oracle': '#ff6b35',
  'ClickHouse': '#facc15',
  'GreenPlum': '#4caf50',
};

export default function NewDocumentPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { documents, addDocument, updateDocument } = useDocuments();
  const { showAlert } = useAlert();

  // Режим редактирования
  const isEditMode = Boolean(id);
  const existingDoc = isEditMode ? documents.find(d => d.id === id) : null;

  const [storageEnabled, setStorageEnabled] = useState(true);
  const [storageType, setStorageType] = useState('DWH');

  // External source states
  const [extSource, setExtSource] = useState('');
  const [extDatabase, setExtDatabase] = useState('');
  const [extSchema, setExtSchema] = useState('');
  const [extTable, setExtTable] = useState('');
  const [loadFrequency, setLoadFrequency] = useState('Ежедневный');
  const [loadTime, setLoadTime] = useState('');
  const [fields, setFields] = useState(() => {
    if (existingDoc && existingDoc.fields.length > 0) {
      return existingDoc.fields.map(f => ({ name: f.name, type: f.type || '', description: f.description || '', inTable: true }));
    }
    return [{ name: 'id', type: 'bigint', description: 'PK', inTable: true }, { name: 'created_at', type: 'timestamp without time zone', description: '', inTable: true }];
  });
  const [missingFields, setMissingFields] = useState(() => {
    if (existingDoc && existingDoc.missingFields && existingDoc.missingFields.length > 0) {
      return existingDoc.missingFields.map(f => ({ name: f.name, type: f.type || '', description: f.description || '' }));
    }
    return [];
  });
  const [description, setDescription] = useState(existingDoc?.descriptionFull || '');
  const [tags, setTags] = useState(existingDoc?.tags || []);
  const [tagInput, setTagInput] = useState('');
  const [tagDropdownOpen, setTagDropdownOpen] = useState(false);
  // tagCircleOnly removed — при пустом поле показываем теги круга, при вводе ищем по всем
  const [tagHintVisible, setTagHintVisible] = useState(true);
  const tagInputRef = useRef(null);
  const tagDropdownRef = useRef(null);

  // Dropdown states
  const [owner, setOwner] = useState(existingDoc?.circles?.replace(' (Якорный Круг)', '').replace('Круг ', '') || '');
  const [database, setDatabase] = useState(existingDoc?.database || '');
  const [schema, setSchema] = useState(existingDoc?.schema || '');
  const [table, setTable] = useState(existingDoc?.name || '');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isGeneratingFields, setIsGeneratingFields] = useState(false);
  const [isGeneratingAll, setIsGeneratingAll] = useState(false);
  const [generationDone, setGenerationDone] = useState(false);
  const [llmDismissed, setLlmDismissed] = useState(false);

  // LLM suggestion state
  const [llmDescSuggestion, setLlmDescSuggestion] = useState(null);
  const [llmFieldSuggestions, setLlmFieldSuggestions] = useState({});

  // Популярные теги команды (зависят от выбранного владельца)
  const popularTagsByOwner = {
    'Data Engineering': ['ETL', 'DWH', 'Pipeline', 'Airflow', 'Data Quality', 'Spark'],
    'Data Analytics': ['BI', 'Дашборд', 'Метрики', 'A/B тест', 'Когорты', 'Отчётность'],
    'Data Science': ['ML', 'Модель', 'Фичи', 'Прогноз', 'NLP', 'Рекомендации'],
    'Platform': ['Инфраструктура', 'Kubernetes', 'CI/CD', 'Мониторинг', 'SLA'],
    'Backend': ['API', 'Микросервис', 'БД', 'Кэш', 'Очереди', 'REST'],
    'Frontend': ['UI', 'Компонент', 'Дизайн-система', 'SPA', 'Роутинг'],
    'DevOps': ['Deploy', 'Docker', 'Terraform', 'Логи', 'Алерты'],
    'Security': ['Безопасность', 'Аутентификация', 'Шифрование', 'Аудит'],
    'Product': ['Продукт', 'Фича', 'Roadmap', 'OKR', 'Гипотеза'],
    'QA': ['Тестирование', 'Автотест', 'Регресс', 'Баг', 'Покрытие'],
  };
  const defaultPopularTags = ['ORACLE', 'DOCUMENT', 'ЭДО', 'Документооборот', 'ЭПД', 'DWH', 'ETL', 'Метрики'];
  const ownerTags = owner ? (popularTagsByOwner[owner] || defaultPopularTags) : defaultPopularTags;
  const allTagsPool = [...new Set([...defaultPopularTags, ...Object.values(popularTagsByOwner).flat()])];

  // Теги-пресет для выбранной таблицы (если есть — показываются первыми)
  const currentTable = storageType === 'external' ? extTable : table;
  const tablePresetTags = tableTagsPreset[currentTable] || [];

  // Пул тегов: при пустом поле — пресет таблицы + теги круга, при вводе — поиск по всем
  const idleTags = [...new Set([...tablePresetTags, ...ownerTags])];
  const searchPool = [...new Set([...tablePresetTags, ...allTagsPool])];

  // Фильтрация тегов в дропдауне
  const filteredPopularTags = tagInput.trim()
    ? searchPool.filter(t => t.toLowerCase().includes(tagInput.toLowerCase()) && !tags.includes(t))
    : idleTags.filter(t => !tags.includes(t));

  const showCreateOption = tagInput.trim() && !searchPool.some(t => t.toLowerCase() === tagInput.trim().toLowerCase()) && !tags.includes(tagInput.trim());

  const addTag = (tag) => {
    const trimmed = tag.trim();
    if (trimmed && !tags.includes(trimmed)) {
      setTags(prev => [...prev, trimmed]);
    }
    setTagInput('');
    setTagDropdownOpen(false);
    tagInputRef.current?.focus();
  };

  const removeTag = (tag) => {
    setTags(prev => prev.filter(t => t !== tag));
  };

  // Закрытие тег-дропдауна при клике вне
  useEffect(() => {
    function handleClickOutside(e) {
      if (tagDropdownRef.current && !tagDropdownRef.current.contains(e.target)) {
        setTagDropdownOpen(false);
      }
    }
    if (tagDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [tagDropdownOpen]);

  // Reset dependent dropdowns
  const handleDatabaseChange = (val) => {
    setDatabase(val);
    setSchema('');
    setTable('');
  };

  const handleSchemaChange = (val) => {
    setSchema(val);
    setTable('');
  };

  // External source dependent dropdown handlers
  const handleExtSourceChange = (val) => {
    setExtSource(val);
    setExtDatabase('');
    setExtSchema('');
    setExtTable('');
  };

  const handleExtDatabaseChange = (val) => {
    setExtDatabase(val);
    setExtSchema('');
    setExtTable('');
  };

  const handleExtSchemaChange = (val) => {
    setExtSchema(val);
    setExtTable('');
  };

  const handleTableChange = (val) => {
    setTable(val);
    // Если для таблицы есть предустановленные поля — подгружаем их
    if (tableFieldsPreset[val]) {
      setFields(tableFieldsPreset[val].map(f => ({ ...f })));
    }
  };

  const handleFieldChange = (index, key, value) => {
    setFields(prev => prev.map((f, i) => i === index ? { ...f, [key]: value } : f));
  };

  const addField = () => {
    setFields(prev => [...prev, { name: '', description: '' }]);
  };

  // Можно ли генерировать (нужно выбрать таблицу)
  const canGenerate = storageType === 'external' ? Boolean(extTable) : Boolean(table);

  // Генерация описания ИИ — текст появляется целиком как LLM-предложение
  const generateAIDescription = () => {
    if (isGenerating || !canGenerate) return;
    setIsGenerating(true);
    const isExt = storageType === 'external';
    const tableName = isExt ? (extTable || 'таблица') : (table || 'таблица');
    const dbName = isExt ? (extDatabase || 'база данных') : (database || 'база данных');
    const schemaName = isExt ? (extSchema || 'схема') : (schema || 'схема');
    const fieldNames = fields.filter(f => f.name).map(f => f.name).join(', ');

    const descriptions = [
      `Таблица ${tableName} в ${dbName}.${schemaName} содержит данные, необходимые для аналитической отчётности и формирования ключевых бизнес-метрик. Поля: ${fieldNames || 'не указаны'}. Данные обновляются ежедневно в рамках ETL-процесса и используются смежными командами для построения дашбордов и ad-hoc анализа.`,
      `Данная таблица (${tableName}) является частью схемы ${schemaName} в ${dbName} и служит источником данных для расчёта операционных показателей. Содержит информацию, структурированную по полям: ${fieldNames || 'не указаны'}. Рекомендуется для использования в витринах данных и BI-отчётах.`,
      `${tableName} — таблица хранилища ${dbName}, схема ${schemaName}. Предназначена для хранения и агрегации бизнес-данных. Основные поля: ${fieldNames || 'не указаны'}. Используется в процессах Data Engineering для обеспечения консистентности данных между слоями хранилища.`,
    ];

    const randomDesc = descriptions[Math.floor(Math.random() * descriptions.length)];
    // Имитация задержки LLM — текст появляется целиком как предложение
    setTimeout(() => {
      setLlmDescSuggestion(randomDesc);
      setIsGenerating(false);
    }, 3000);
  };

  // Принять предложение описания таблицы
  const acceptDescSuggestion = () => {
    if (llmDescSuggestion) {
      setDescription(llmDescSuggestion);
      setLlmDescSuggestion(null);
    }
  };

  // Генерация описаний полей ИИ — текст появляется целиком как LLM-предложение
  const generateFieldDescriptions = () => {
    if (isGeneratingFields || !canGenerate) return;
    setIsGeneratingFields(true);

    // Все предложения появляются одновременно после задержки
    setTimeout(() => {
      const suggestions = {};
      fields.forEach((field, idx) => {
        if (!field.description || field.description === 'PK') {
          const key = (field.name || '').toLowerCase();
          suggestions[idx] = aiFieldDescriptions[key] || descByFieldType(field.type);
        }
      });
      setLlmFieldSuggestions(suggestions);
      setIsGeneratingFields(false);
    }, 4000);
  };

  // Принять предложение описания конкретного поля
  const acceptFieldSuggestion = (idx) => {
    if (llmFieldSuggestions[idx]) {
      setFields(prev => {
        const updated = [...prev];
        updated[idx] = { ...updated[idx], description: llmFieldSuggestions[idx] };
        return updated;
      });
      setLlmFieldSuggestions(prev => {
        const updated = { ...prev };
        delete updated[idx];
        return updated;
      });
    }
  };

  // Отклонить предложение описания конкретного поля
  const dismissFieldSuggestion = (idx) => {
    setLlmFieldSuggestions(prev => {
      const updated = { ...prev };
      delete updated[idx];
      return updated;
    });
  };

  // Принять все предложения описаний полей разом
  const acceptAllFieldSuggestions = () => {
    setFields(prev => {
      const updated = [...prev];
      Object.entries(llmFieldSuggestions).forEach(([idx, desc]) => {
        const i = Number(idx);
        if (updated[i]) {
          updated[i] = { ...updated[i], description: desc };
        }
      });
      return updated;
    });
    setLlmFieldSuggestions({});
  };

  // Когда generateAll запущен и обе генерации завершились — показываем галочку
  useEffect(() => {
    if (isGeneratingAll && !isGenerating && !isGeneratingFields) {
      setIsGeneratingAll(false);
      setGenerationDone(true);
    }
  }, [isGeneratingAll, isGenerating, isGeneratingFields]);

  // Генерация всего через LLM (описание + поля)
  const generateAll = () => {
    if (isGeneratingAll || !canGenerate) return;
    setIsGeneratingAll(true);
    setGenerationDone(false);
    generateAIDescription();
    setTimeout(() => {
      generateFieldDescriptions();
    }, 500);
  };

  // Показываем LLM-панель когда можно генерировать и пользователь не закрыл её
  const showLLMPanel = canGenerate && !llmDismissed;

  return (
    <div className="flex-1 flex overflow-hidden h-full min-h-0">
      <div className="flex-1 flex flex-col px-8 overflow-y-auto min-h-0 hide-scrollbar" style={{ paddingTop: 27 }}>
        <div className="flex flex-col items-center w-full" style={{ gap: 14 }}>
          {/* Title */}
          <div className="w-[720px] flex items-center gap-4 py-3">
            <button onClick={() => navigate(-1)} className="flex items-center justify-center w-10 h-10 rounded-lg bg-[rgba(25,25,25,0.05)] hover:bg-[rgba(25,25,25,0.1)] transition-colors border-none cursor-pointer shrink-0">
              <img src={`${import.meta.env.BASE_URL}assets/icon-arrow-left.svg`} alt="Back" className="w-5 h-5" />
            </button>
            <h1 className="text-[30px] font-semibold text-[#191919] leading-9 tracking-[-0.3px] m-0 flex-1">{isEditMode ? 'Редактирование документа' : 'Новый документ'}</h1>
          </div>
          {/* Card 1 */}
          <div className={`w-[720px] ${cardCls}`} style={cardShadow}>
            <div className="flex flex-col gap-[6px]">
              <SectionHeader title="Что грузим?" />
              <div className="flex flex-col gap-3">
                <Dropdown label="Круги-владельцы" placeholder="Выберите учетку" options={ownerOptions} value={owner} onChange={setOwner} />
                <Dropdown label="Приёмник" placeholder="Выберите базу данных" options={databaseOptions} value={database} onChange={handleDatabaseChange} />
              </div>
            </div>
          </div>
          {/* Card 2 */}
          <div className={`w-[720px] ${cardCls}`} style={cardShadow}>
            <div className="flex flex-col gap-[6px]">
              <SectionHeader title="Хранилище" subtitle="Для активного документа выбор хранилища обязателен" rightAccessory={
                <button onClick={() => setStorageEnabled(!storageEnabled)} className="relative w-14 h-8 rounded-2xl border-none cursor-pointer transition-colors p-0 shrink-0" style={{ backgroundColor: storageEnabled ? '#835de1' : 'rgba(25,25,25,0.1)' }}>
                  <div className="absolute top-1 w-6 h-6 rounded-full bg-white shadow-sm transition-all" style={{ left: storageEnabled ? '26px' : '4px' }} />
                </button>
              } />
              {storageEnabled && (<>
                <div className="flex items-center gap-2 pb-[10px]">
                  <button onClick={() => setStorageType('DWH')} className={`flex items-center h-10 px-4 rounded-xl cursor-pointer transition-colors text-base font-medium leading-5 tracking-[0.16px] ${storageType === 'DWH' ? 'bg-transparent border-[1.6px] border-[#191919]' : 'bg-[rgba(25,25,25,0.05)] border-[1.6px] border-transparent hover:bg-[rgba(25,25,25,0.1)]'} text-[#191919]`}>DWH</button>
                  <button onClick={() => setStorageType('external')} className={`flex items-center h-10 px-4 rounded-xl cursor-pointer transition-colors text-base font-medium leading-5 tracking-[0.16px] ${storageType === 'external' ? 'bg-transparent border-[1.6px] border-[#191919]' : 'bg-[rgba(25,25,25,0.05)] border-[1.6px] border-transparent hover:bg-[rgba(25,25,25,0.1)]'} text-[#191919]`}>Внешний источник</button>
                </div>
                {storageType === 'DWH' ? (
                  <div className="flex flex-col gap-3">
                    <Dropdown label="База данных" placeholder="Выберите базу данных" options={databaseOptions} value={database} onChange={handleDatabaseChange} />
                    <Dropdown label="Схема" placeholder="Выберите схему" options={database ? (schemaOptions[database] || []) : []} value={schema} onChange={handleSchemaChange} disabled={!database} />
                    <Dropdown label="Таблица" placeholder="Выберите таблицу" options={schema ? (tableOptions[schema] || []) : []} value={table} onChange={handleTableChange} disabled={!schema} />
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    <Dropdown label="Источник" placeholder="Выберите источник" options={extSourceOptions} value={extSource} onChange={handleExtSourceChange} />
                    <Dropdown label="База данных" placeholder="Выберите базу данных" options={extSource ? (extDatabaseOptions[extSource] || []) : []} value={extDatabase} onChange={handleExtDatabaseChange} disabled={!extSource} />
                    <Dropdown label="Схема" placeholder="Выберите схему" options={extDatabase ? (extSchemaOptions[extDatabase] || []) : []} value={extSchema} onChange={handleExtSchemaChange} disabled={!extDatabase} />
                    <Dropdown label="Таблица" placeholder="Выберите таблицу" options={extSchema ? (extTableOptions[extSchema] || []) : []} value={extTable} onChange={setExtTable} disabled={!extSchema} />
                    <FrequencyDropdown value={loadFrequency} onChange={setLoadFrequency} options={loadFrequencyOptions} />
                  </div>
                )}
              </>)}
            </div>
          </div>
          {/* Card 3: Описание таблицы */}
          <div className={`w-[720px] ${cardCls}`} style={cardShadow}>
            <div className="flex flex-col gap-[6px]">
              <SectionHeader title="Описание таблицы" rightText={isGenerating ? 'Генерация...' : 'Сгенерировать LLM'} onRightClick={generateAIDescription} />
              <div className="flex flex-col" style={{ gap: 14 }}>
                <div className="bg-[rgba(25,25,25,0.05)] rounded-xl flex flex-col overflow-hidden">
                  <div className="flex flex-col px-5 pt-3 min-h-[108px]">
                    <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Введите описание" className="w-full bg-transparent border-none outline-none text-base text-[#191919] leading-5 tracking-[0.16px] p-0 m-0 resize-none min-h-[80px] placeholder:text-[#949494]" />
                    {llmDescSuggestion && (
                      <div className="llm-suggestion">
                        <button className="llm-dismiss-btn" onClick={() => setLlmDescSuggestion(null)} title="Закрыть"><svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M4 4l8 8M12 4l-8 8" stroke="#949494" strokeWidth="2" strokeLinecap="round"/></svg></button>
                        <p className="llm-suggestion-text"><span className="llm-suggestion-prefix">LLM:</span> {llmDescSuggestion}</p>
                        <button className="llm-accept-btn" onClick={acceptDescSuggestion}>Принять</button>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center justify-between px-5 py-2 relative">
                    <div className="absolute top-0 left-0 right-0" style={{ height: '0.5px', backgroundColor: 'rgba(25,25,25,0.2)' }} />
                    <div className="flex items-center gap-2">
                      <button className="flex items-center justify-center w-8 h-8 rounded-lg border-none bg-transparent cursor-pointer hover:bg-[rgba(25,25,25,0.05)]"><svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M5 4h10M10 4v12M7 16h6" stroke="#191919" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg></button>
                      <button className="flex items-center justify-center w-8 h-8 rounded-lg border-none bg-transparent cursor-pointer hover:bg-[rgba(25,25,25,0.05)]"><svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M6 4h5.5a3 3 0 010 6H6V4zM6 10h6.5a3 3 0 010 6H6v-6z" stroke="#191919" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg></button>
                      <button className="flex items-center justify-center w-8 h-8 rounded-lg border-none bg-transparent cursor-pointer hover:bg-[rgba(25,25,25,0.05)]"><svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M7 5h10M7 10h10M7 15h10M3 5h.01M3 10h.01M3 15h.01" stroke="#191919" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg></button>
                      <button className="flex items-center justify-center w-8 h-8 rounded-lg border-none bg-transparent cursor-pointer hover:bg-[rgba(25,25,25,0.05)]"><svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M8.5 11.5a4 4 0 005.66 0l2-2a4 4 0 00-5.66-5.66l-1 1M11.5 8.5a4 4 0 00-5.66 0l-2 2a4 4 0 005.66 5.66l1-1" stroke="#191919" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg></button>
                    </div>
                    <span className="text-xs text-[rgba(25,25,25,0.45)] leading-[15px] tracking-[0.12px] text-right" style={{ width: 79 }}>{description.length} / 5 000</span>
                  </div>
                </div>
                <Dropdown label="Эксперты по документу" placeholder="Выберите эксперта" options={[]} value="" onChange={() => {}} />
              </div>
            </div>
          </div>

          {/* Card 4: Теги */}
          <div className={`w-[720px] ${cardCls}`} style={cardShadow}>
            <div className="flex flex-col gap-[6px]" ref={tagDropdownRef}>
              <SectionHeader title="Теги" />
              {tagHintVisible && (
                <div className="flex items-start border border-[rgba(25,25,25,0.2)] rounded-xl px-5">
                  <div className="flex items-start shrink-0 pr-3 py-3"><svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M9 1L11.5 6.5L17 7.5L13 11.5L14 17L9 14.5L4 17L5 11.5L1 7.5L6.5 6.5L9 1Z" fill="#835de1"/></svg></div>
                  <div className="flex-1 flex flex-col gap-[6px] min-w-0 py-3">
                    <div className="flex items-start gap-3 w-full">
                      <div className="flex-1 flex flex-col gap-[6px] min-w-0 text-sm text-[#191919] tracking-[0.14px]">
                        <span className="font-medium leading-[18px]">Как использовать теги</span>
                        <span className="leading-5" style={{ fontWeight: 400 }}>Это своего рода группировка, вы можете создать группы для всей команды или личные, по тегам так же есть поиск в общем списке или и самого документа.</span>
                      </div>
                      <button onClick={() => setTagHintVisible(false)} className="shrink-0 w-[18px] h-[18px] flex items-center justify-center border-none bg-transparent cursor-pointer p-0"><svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M5 5l8 8M13 5l-8 8" stroke="#191919" strokeWidth="1.5" strokeLinecap="round"/></svg></button>
                    </div>
                  </div>
                </div>
              )}
              <div className="relative">
                <button onClick={() => { setTagDropdownOpen(!tagDropdownOpen); setTimeout(() => tagInputRef.current?.focus(), 50); }} className={`flex items-center rounded-xl px-5 w-full text-left transition-all border-none ${tagDropdownOpen ? 'bg-[rgba(25,25,25,0.05)] ring-2 ring-[#835de1] cursor-pointer' : 'bg-[rgba(25,25,25,0.05)] cursor-pointer hover:bg-[rgba(25,25,25,0.08)]'}`}>
                  <div className="flex-1 flex flex-col gap-2 py-3">
                    <div className="flex items-center h-5"><span className="text-sm font-medium text-[#191919] leading-[18px] tracking-[0.14px]">Теги</span></div>
                    {tagDropdownOpen ? (
                      <input ref={tagInputRef} type="text" value={tagInput} onChange={(e) => setTagInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && tagInput.trim()) { e.preventDefault(); addTag(tagInput); } }} placeholder="Начните вводить" className="bg-transparent border-none outline-none text-base leading-5 tracking-[0.16px] p-0 m-0 text-[#191919] placeholder:text-[#949494] w-full" style={{ fontFamily: 'inherit' }} onClick={(e) => e.stopPropagation()} />
                    ) : (
                      <span className="text-base leading-5 tracking-[0.16px] text-[#949494] truncate">Начните вводить</span>
                    )}
                  </div>
                  <div className="flex items-center justify-center pl-4 self-stretch shrink-0">
                    <img src={`${import.meta.env.BASE_URL}assets/icon-chevron-down.svg`} alt="" className={`w-3 h-3 transition-transform ${tagDropdownOpen ? 'rotate-180' : ''}`} />
                  </div>
                </button>
                {tagDropdownOpen && (filteredPopularTags.length > 0 || showCreateOption) && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-xl shadow-[0px_4px_16px_rgba(0,0,0,0.12)] border border-[rgba(25,25,25,0.08)] z-50 overflow-hidden max-h-[240px] overflow-y-auto">
                    {filteredPopularTags.map((t) => (
                      <button key={t} onClick={() => addTag(t)} className="flex items-center w-full px-5 py-3 border-none text-left cursor-pointer transition-colors text-base leading-5 tracking-[0.16px] bg-transparent text-[#191919] hover:bg-[rgba(25,25,25,0.04)]">{t}</button>
                    ))}
                    {showCreateOption && (
                      <button onClick={() => addTag(tagInput)} className="flex items-center gap-2 w-full px-5 py-3 border-none cursor-pointer text-left hover:bg-[rgba(131,93,225,0.04)]" style={{ borderTop: filteredPopularTags.length > 0 ? '1px solid rgba(25,25,25,0.08)' : 'none' }}>
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M8 3v10M3 8h10" stroke="#835de1" strokeWidth="1.5" strokeLinecap="round" /></svg>
                        <span className="text-base font-medium text-[#835de1] leading-5 tracking-[0.16px]">{`Создать \u00ab${tagInput.trim()}\u00bb`}</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
              {tags.length > 0 && (
                <div className="flex flex-col items-start w-full">
                  <div className="flex items-center gap-3 py-2 pr-3"><span className="text-xs text-[#191919] leading-[15px] tracking-[0.12px]">Системные метки:</span></div>
                  <div className="flex flex-wrap gap-[6px] items-center w-full">
                    {tags.map((tg) => (
                      <div key={tg} className="flex items-center gap-1.5 bg-[#f4f4f4] rounded-[10px] px-[10px] py-[7px]">
                        <span className="text-sm font-medium text-[#676767] leading-[18px] tracking-[0.14px] whitespace-nowrap">{tg}</span>
                        <button onClick={() => removeTag(tg)} className="flex items-center justify-center w-4 h-4 border-none bg-transparent cursor-pointer p-0"><svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M3 3l6 6M9 3l-6 6" stroke="#949494" strokeWidth="1.5" strokeLinecap="round"/></svg></button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Card 5: Описание полей */}
          {table && (
          <div className={`w-[720px] ${cardCls}`} style={cardShadow}>
            <div className="flex flex-col gap-5">
              <div className="flex flex-col gap-[6px]">
                <SectionHeader title="Описание полей" rightText={isGeneratingFields ? 'Генерация...' : 'Сгенерировать LLM'} onRightClick={generateFieldDescriptions} />
                <div className="flex flex-col" style={{ gap: 14 }}>
                  <div className="flex flex-col gap-0.5 overflow-hidden rounded-xl">
                    <div className="flex gap-0.5 items-center rounded-t-xl overflow-hidden">
                      <div className="bg-[rgba(25,25,25,0.05)] flex items-center px-5 w-[280px] shrink-0"><div className="flex-1 py-2"><span className="text-xs font-medium text-[#191919] leading-[15px] tracking-[0.12px]">Название</span></div></div>
                      <div className="bg-[rgba(25,25,25,0.05)] flex-1 flex items-center px-5 min-w-0"><div className="flex-1 py-2"><span className="text-xs font-medium text-[#191919] leading-[15px] tracking-[0.12px]">Описание</span></div></div>
                    </div>
                    {fields.map((field, i) => (
                      <div key={i} className="flex gap-0.5 items-stretch">
                        <div className="bg-[rgba(25,25,25,0.05)] flex items-start px-5 py-[10px] w-[280px] shrink-0">
                          <div className="flex flex-col gap-0.5 flex-1 min-w-0">
                            <span className="text-base text-[#191919] leading-5 tracking-[0.16px]" style={{ wordBreak: 'break-word' }}>{field.name || 'Имя поля'}</span>
                            {field.type && <span className="text-sm text-[#676767] leading-[18px] tracking-[0.14px]" style={{ wordBreak: 'break-word' }}>{field.type}</span>}
                          </div>
                        </div>
                        <div className="bg-[rgba(25,25,25,0.05)] flex-1 flex flex-col min-w-0 px-5 py-[10px]" style={{ gap: 4 }}>
                          <div className="flex items-center gap-[10px]">
                            <textarea value={field.description} onChange={(e) => { handleFieldChange(i, 'description', e.target.value); e.target.style.height = 'auto'; e.target.style.height = e.target.scrollHeight + 'px'; }} onInput={(e) => { e.target.style.height = 'auto'; e.target.style.height = e.target.scrollHeight + 'px'; }} ref={(el) => { if (el) { el.style.height = 'auto'; el.style.height = el.scrollHeight + 'px'; } }} placeholder="Заполните описание" rows={1} style={{ fontFamily: 'inherit', resize: 'none', overflow: 'hidden' }} className="flex-1 min-w-0 bg-transparent border-none outline-none text-base text-[#191919] leading-5 tracking-[0.16px] p-0 m-0 placeholder:text-[#949494]" />
                            {!field.description && !llmFieldSuggestions[i] && <img src={`${import.meta.env.BASE_URL}assets/icon-warning-circle.svg`} alt="" style={{ width: 18, height: 18, flexShrink: 0 }} />}
                          </div>
                          {llmFieldSuggestions[i] && (
                            <div className="llm-field-suggestion">
                              <button className="llm-dismiss-btn" onClick={() => dismissFieldSuggestion(i)} title="Закрыть"><svg width="12" height="12" viewBox="0 0 16 16" fill="none"><path d="M4 4l8 8M12 4l-8 8" stroke="#949494" strokeWidth="2" strokeLinecap="round"/></svg></button>
                              <span className="llm-suggestion-text"><span className="llm-suggestion-prefix">LLM:</span> {llmFieldSuggestions[i]}</span>
                              <button className="llm-accept-btn" onClick={() => acceptFieldSuggestion(i)}>Принять</button>
                            </div>
                          )}
                        </div>
                        <div className="bg-[rgba(25,25,25,0.05)] flex items-center justify-center shrink-0" style={{ width: 58, padding: '10px 20px' }}>
                          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" style={{ opacity: 0.25 }}><path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2m3 0v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6h14z" stroke="#191919" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                        </div>
                      </div>
                    ))}
                  </div>
                  {Object.keys(llmFieldSuggestions).length > 0 && (
                    <div className="llm-suggestion" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px' }}>
                      <span className="llm-suggestion-text" style={{ margin: 0 }}><span className="llm-suggestion-prefix">LLM: </span>{Object.keys(llmFieldSuggestions).length} {Object.keys(llmFieldSuggestions).length === 1 ? 'предложение' : Object.keys(llmFieldSuggestions).length < 5 ? 'предложения' : 'предложений'} для полей</span>
                      <button className="llm-accept-btn" onClick={acceptAllFieldSuggestions}>Принять всё</button>
                    </div>
                  )}
                  {/* Missing fields */}
                  {missingFields.length > 0 && (
                    <div className="flex flex-col items-start" style={{ marginTop: 20 }}>
                      <div className="flex flex-col gap-0.5" style={{ padding: '8px 0', height: 54, justifyContent: 'center' }}>
                        <span className="text-sm font-medium text-[#191919] leading-5 tracking-[0.14px]">Поля которых нет в таблице</span>
                        <span className="text-xs text-[#676767] leading-[15px] tracking-[0.12px]">Обратитесь к автору таблицы или удалите их</span>
                      </div>
                      <div className="flex flex-col gap-0.5 overflow-hidden w-full rounded-xl">
                        {missingFields.map((field, i) => (
                          <div key={i} className="flex gap-0.5" style={{ minHeight: 60 }}>
                            <div className="bg-[rgba(25,25,25,0.05)] flex items-start" style={{ width: 280, padding: '10px 20px', gap: 10 }}>
                              <div className="flex flex-col gap-0.5 flex-1 min-w-0">
                                <input type="text" value={field.name} onChange={(e) => { const updated = [...missingFields]; updated[i] = { ...updated[i], name: e.target.value }; setMissingFields(updated); }} placeholder="Имя поля" style={{ fontFamily: 'inherit', wordBreak: 'break-word' }} className="w-full min-w-0 bg-transparent border-none outline-none text-base text-[#191919] leading-5 tracking-[0.16px] p-0 m-0 placeholder:text-[#949494]" />
                                <input type="text" value={field.type || ''} onChange={(e) => { const updated = [...missingFields]; updated[i] = { ...updated[i], type: e.target.value }; setMissingFields(updated); }} placeholder="Тип" style={{ fontFamily: 'inherit' }} className="w-full min-w-0 bg-transparent border-none outline-none text-sm text-[#676767] leading-[18px] tracking-[0.14px] p-0 m-0 placeholder:text-[#949494]" />
                              </div>
                            </div>
                            <div className="bg-[rgba(25,25,25,0.05)] flex flex-1 items-center min-w-0" style={{ padding: '10px 20px', gap: 10 }}>
                              <textarea value={field.description} onChange={(e) => { const updated = [...missingFields]; updated[i] = { ...updated[i], description: e.target.value }; setMissingFields(updated); e.target.style.height = 'auto'; e.target.style.height = e.target.scrollHeight + 'px'; }} onInput={(e) => { e.target.style.height = 'auto'; e.target.style.height = e.target.scrollHeight + 'px'; }} ref={(el) => { if (el) { el.style.height = 'auto'; el.style.height = el.scrollHeight + 'px'; } }} placeholder="Заполните описание" rows={1} style={{ fontFamily: 'inherit', resize: 'none', overflow: 'hidden' }} className="flex-1 min-w-0 bg-transparent border-none outline-none text-base text-[#191919] leading-5 tracking-[0.16px] p-0 m-0 placeholder:text-[#949494]" />
                              {!field.description && <img src={`${import.meta.env.BASE_URL}assets/icon-warning-circle.svg`} alt="" style={{ width: 18, height: 18, flexShrink: 0 }} />}
                            </div>
                            <div className="bg-[rgba(25,25,25,0.05)] flex items-center justify-center cursor-pointer hover:bg-[rgba(25,25,25,0.08)] transition-colors" style={{ padding: '10px 20px' }} onClick={() => setMissingFields(prev => prev.filter((_, idx) => idx !== i))}>
                              <img src={`${import.meta.env.BASE_URL}assets/icon-trash-black.svg`} alt="Удалить" style={{ width: 20, height: 20 }} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  <div className="bg-[rgba(25,25,25,0.05)] flex items-center gap-2 cursor-pointer hover:bg-[rgba(25,25,25,0.08)] transition-colors rounded-lg px-3 h-10" style={{ marginTop: 20 }} onClick={() => setMissingFields(prev => [...prev, { name: '', type: '', description: '' }])}>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M8 3V13M3 8H13" stroke="#191919" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                    <span className="text-sm font-medium text-[#191919] leading-[18px] tracking-[0.14px]">Добавить строку</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          )}

          {/* Save */}
          <div className="w-[720px] pb-8 pt-2">
            <button
              onClick={() => {
                const isExternal = storageType === 'external';
                const tableName = isExternal ? (extTable || 'new_table') : (table || 'new_table');
                const usedDatabase = isExternal ? extDatabase : database;
                const usedSchema = isExternal ? extSchema : schema;
                const fullPath = usedDatabase && usedSchema
                  ? `${usedDatabase.toUpperCase()} > ${usedSchema} > ${tableName}`
                  : tableName;
                const parsedFields = fields.filter(f => f.name).map(f => ({
                  name: f.name,
                  type: f.type || 'varchar',
                  description: f.description || '',
                }));
                const parsedTags = tags.length > 0 ? tags : [];
                const externalMeta = isExternal ? {
                  storageType: 'external', extSource, extDatabase, extSchema, extTable, loadFrequency, loadTime,
                } : { storageType: 'DWH' };
                if (isEditMode && existingDoc) {
                  updateDocument(id, {
                    name: tableName, fullPath,
                    description: description.slice(0, 80) || existingDoc.description,
                    descriptionFull: description || existingDoc.descriptionFull,
                    database: usedDatabase || existingDoc.database,
                    dbColor: isExternal ? '#2196F3' : (dbColors[database] || existingDoc.dbColor),
                    schema: usedSchema || existingDoc.schema,
                    circles: owner ? `${owner} (Якорный Круг)` : existingDoc.circles,
                    tags: parsedTags, fields: parsedFields,
                    missingFields: missingFields.filter(f => f.name),
                    updatedAt: 'только что', ...externalMeta,
                  });
                  showAlert('Изменения сохранены');
                  navigate(`/document/${id}`);
                } else {
                  const newId = String(Date.now());
                  addDocument({
                    id: newId, name: tableName, fullPath,
                    description: description.slice(0, 80) || 'Новый документ',
                    descriptionFull: description || 'Описание не указано',
                    author: 'Антон Вараксин', authorAvatar: '/assets/avatar-boy.svg',
                    database: usedDatabase || 'ClickHouse',
                    dbColor: isExternal ? '#2196F3' : (dbColors[database] || '#facc15'),
                    schema: usedSchema || 'STAGE', status: 'Черновик',
                    starred: false, createdAt: 'только что', updatedAt: 'только что',
                    circles: owner ? `${owner} (Якорный Круг)` : 'Не указан',
                    roles: [], tags: parsedTags, fields: parsedFields,
                    missingFields: [], experts: [], ...externalMeta,
                  });
                  showAlert('Документ успешно создан');
                  navigate(`/document/${newId}`);
                }
              }}
              className="w-full h-12 bg-[#835de1] rounded-xl border-none cursor-pointer hover:bg-[#7249d1] active:bg-[#6340b8] transition-colors"
            >
              <span className="text-base font-medium text-white leading-5 tracking-[0.16px]">Сохранить</span>
            </button>
          </div>
        </div>
      </div>
      {/* LLM Panel */}
      <div className={`llm-panel ${showLLMPanel ? 'visible' : ''}`}>
        <div className="llm-panel-content">
          <button className="llm-panel-close" onClick={() => setLlmDismissed(true)} title="Закрыть"><svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg></button>
          <div className="llm-panel-text">
            <h3 className="llm-panel-title">Генерация описания LLM</h3>
            <p className="llm-panel-description">Вы можете сгенерировать все описание документа с помощью модели LLM. Это займет несколько минут, после завершения вы сможете принять или поправить предложенный текст.</p>
          </div>
          {isGeneratingAll ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: '100%' }}>
              <div className="llm-generating-row"><div className="llm-spinner"><svg viewBox="0 0 24 24" fill="none"><path d="M12 2C6.48 2 2 6.48 2 12" stroke="#835de1" strokeWidth="2.5" strokeLinecap="round"/></svg></div><span className="llm-generating-text">Идет генерация</span></div>
              <div className="llm-generating-hint">Это займет несколько минут</div>
            </div>
          ) : (
            <button className="llm-panel-btn" onClick={generateAll}>
              {generationDone ? (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M19.2655 4.32106C19.6401 3.91566 20.2729 3.89092 20.6786 4.26539C21.0833 4.64012 21.1085 5.27303 20.7342 5.67848L8.73423 18.6785C8.34912 19.095 7.69429 19.1075 7.29282 18.7068L3.29282 14.7068C2.90235 14.3163 2.90244 13.6833 3.29282 13.2927C3.68334 12.9022 4.31636 12.9022 4.70688 13.2927L7.97055 16.5564L19.2655 4.32106Z" fill="#3F9180"/></svg>
              ) : (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M3.5 20.5L14 10M10 14L20.5 3.5" stroke="#835de1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><path d="M18.5 8.5L19.5 6.5L21.5 5.5L19.5 4.5L18.5 2.5L17.5 4.5L15.5 5.5L17.5 6.5L18.5 8.5Z" fill="#835de1"/><path d="M8.5 6.5L9.25 4.75L11 4L9.25 3.25L8.5 1.5L7.75 3.25L6 4L7.75 4.75L8.5 6.5Z" fill="#835de1"/><path d="M4.5 11.5L5.25 9.75L7 9L5.25 8.25L4.5 6.5L3.75 8.25L2 9L3.75 9.75L4.5 11.5Z" fill="#835de1"/></svg>
              )}
              <span>{generationDone ? 'Запустить снова' : 'Запустить'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

