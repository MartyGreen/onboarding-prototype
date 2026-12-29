import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useRequests } from '../data/RequestsContext';

/* ───────── fallback data (for direct URL access when context is empty) ───────── */
const fallbackTables = [
  {
    name: 'public.table333',
    fields: [
      { name: 'client_id', type: 'bigint', description: 'Идентификатор клиента' },
      { name: 'client_name', type: 'character varying(255)', description: 'На ежегодную актуализацию данных клиента в ЭДО' },
      { name: 'registration_date', type: 'date', description: 'Дата регистрации клиента' },
      { name: 'status', type: 'character varying(30)', description: 'Статус пользователя из Слака' },
      { name: 'tow_code', type: 'character varying(15)', description: 'На ежегодную актуализацию данных клиента' },
    ],
  },
];

const fallbackKeys = [
  { name: 'pk_client_id', type: 'PRIMARY KEY', columns: 'client_id' },
  { name: 'idx_client_name', type: 'INDEX', columns: 'client_name' },
];

const requestStatusMap = {
  pending:  { label: 'Ожидает',       bg: '#FFF3DC', color: '#E8A530' },
  assigned: { label: 'Назначена',     bg: '#EDE5FB', color: '#835de1' },
  rejected: { label: 'Отклонена',     bg: '#f98e88', color: '#ffffff' },
  done:     { label: 'Выполнена',     bg: '#ddf8ef', color: '#5cad9a' },
};

/* ───────── DutyRequestPage ───────── */
export default function DutyRequestPage() {
  const navigate = useNavigate();
  const { requestId } = useParams();
  const { getRequest, updateRequest, removeRequest } = useRequests();

  const ctxRequest = getRequest(requestId);

  const tables = ctxRequest?.tables?.length > 0
    ? ctxRequest.tables.map(t => ({
        name: t.name,
        fields: (t.fields || []).map(f => ({ name: f.name, type: f.type, description: f.description || '' })),
        technology: t.technology || '',
        frequency: t.frequency || '',
        clarification: t.clarification || '',
        status: t.status || null,
      }))
    : fallbackTables;

  const rawStatus = ctxRequest?.status || 'pending';
  const stInfo = requestStatusMap[rawStatus] || requestStatusMap.pending;

  const reqMeta = {
    id: ctxRequest?.id || requestId || 'DWH_INIT_1',
    comment: ctxRequest?.comment || 'Основной комментарий который оставил заказчик.',
    statusLabel: stInfo.label,
    statusBg: stInfo.bg,
    statusColor: stInfo.color,
    author: ctxRequest?.author || 'Бесстрашный исследователь',
    createdAt: ctxRequest?.createdAt || 'минуту назад',
    jira: ctxRequest?.jira || { key: 'DEVEXP:22', label: 'В работе' },
    dutyOfficer: { name: 'Дежур Мажорный', requests: 1 },
    rawStatus,
  };

  const handleAssign = useCallback((tableIdx) => {
    if (ctxRequest) {
      const updatedTables = (ctxRequest.tables || []).map((t, i) =>
        i === tableIdx ? { ...t, status: 'assigned' } : t
      );
      updateRequest(requestId, { tables: updatedTables });
    }
  }, [ctxRequest, requestId, updateRequest]);

  /* ── reject modal state ── */
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState('');

  const handleReject = () => {
    setShowRejectModal(true);
  };

  const handleRejectConfirm = () => {
    if (ctxRequest) {
      removeRequest(requestId);
    }
    setShowRejectModal(false);
    if (window.history.length > 1) navigate(-1);
    else navigate('/uploads');
  };

  const handleRejectCancel = () => {
    setShowRejectModal(false);
    setRejectReason('');
  };

  return (
    <div className="flex-1 flex flex-col overflow-y-auto">
      <div className="flex flex-col pb-8 flex-1" style={{ paddingLeft: 40, paddingRight: 32, paddingTop: 21 }}>
        {/* Two-column layout */}
        <div className="flex flex-1 items-start">
          {/* Left Column */}
          <div className="flex-1 flex justify-center min-w-0">
            <div className="flex flex-col gap-6 w-full max-w-[900px]">
            {/* Header — inside content column so it aligns with cards */}
            <header className="flex items-center gap-4">
              <button
                onClick={() => window.history.length > 1 ? navigate(-1) : navigate('/uploads')}
                className="flex items-center justify-center w-10 h-10 rounded-lg bg-[rgba(25,25,25,0.05)] border-none cursor-pointer hover:bg-[rgba(25,25,25,0.1)] transition-colors shrink-0"
              >
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path d="M12.5 15L7.5 10L12.5 5" stroke="#191919" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
              <h1 className="m-0 truncate" style={{ fontWeight: 500, fontSize: 30, lineHeight: '36px', letterSpacing: '-0.3px', color: '#191919' }}>
                {reqMeta.id}
              </h1>
            </header>
            {/* Comment card */}
            <div className="bg-white rounded-[20px] shadow-[0px_4px_16px_rgba(0,0,0,0.05)] px-8 py-5">
              <h3 className="text-lg font-medium leading-[22px] text-[#191919] py-2 mb-1" style={{ fontFamily: 'var(--font-extended)' }}>
                Комментарий
              </h3>
              <p className="text-base leading-5 tracking-[0.16px] text-[#191919] m-0 whitespace-pre-wrap">
                {reqMeta.comment}
              </p>
            </div>
            {/* Table cards — one per table, each with its own status & assign */}
            {tables.map((table, idx) => {
              const tableStatus = table.status || rawStatus;
              const tblInfo = requestStatusMap[tableStatus] || requestStatusMap.pending;
              const tableAssigned = tableStatus === 'assigned';
              return (
              <TableCard
                key={idx}
                table={table}
                docId={ctxRequest?.docId}
                statusLabel={tblInfo.label}
                statusBg={tblInfo.bg}
                statusColor={tblInfo.color}
                assigned={tableAssigned}
                onAssign={() => handleAssign(idx)}
                enableAI={reqMeta.id === 'DWH_INIT_1'}
              />
              );
            })}
            </div>
          </div>
          {/* Right Column */}
          <RightPanel req={reqMeta} onReject={handleReject} />
        </div>
      </div>

      {/* ── Reject confirmation modal ── */}
      {showRejectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={handleRejectCancel}>
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-[440px] mx-4 p-6 flex flex-col gap-4" onClick={e => e.stopPropagation()}>
            <h2 className="text-lg font-medium text-[#191919] leading-[22px] m-0" style={{ fontFamily: 'var(--font-extended)' }}>
              Отклонить заявку?
            </h2>
            <p className="text-sm text-[#676767] leading-[18px] tracking-[0.14px] m-0">
              Заявка будет удалена из списка. Укажите причину отклонения — она будет отправлена автору.
            </p>
            <textarea
              value={rejectReason}
              onChange={e => setRejectReason(e.target.value)}
              placeholder="Причина отклонения..."
              className="w-full h-28 px-3.5 py-3 rounded-xl border border-[rgba(25,25,25,0.15)] text-sm text-[#191919] leading-[18px] tracking-[0.14px] resize-none outline-none focus:border-[#835de1] transition-colors placeholder:text-[#949494]"
            />
            <div className="flex items-center justify-end gap-3 pt-1">
              <button
                onClick={handleRejectCancel}
                className="h-10 px-4 rounded-lg bg-[rgba(25,25,25,0.05)] text-sm font-medium text-[#191919] leading-[18px] tracking-[0.14px] border-none cursor-pointer hover:bg-[rgba(25,25,25,0.1)] transition-colors"
              >
                Отмена
              </button>
              <button
                onClick={handleRejectConfirm}
                className="h-10 px-4 rounded-lg bg-[#191919] text-sm font-medium text-white leading-[18px] tracking-[0.14px] border-none cursor-pointer hover:bg-[#333] transition-colors"
              >
                Отклонить
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


/* ───────── TableCard ───────── */
function TableCard({ table, docId, statusLabel, statusBg, statusColor, assigned, onAssign, enableAI }) {
  const [activeTab, setActiveTab] = useState('columns');
  const [showAll, setShowAll] = useState(false);

  const columns = table.fields;
  const totalColumns = columns.length;
  const canToggle = totalColumns > 4;
  const hasEmptyDescriptions = columns.some(c => !c.description || c.description.trim() === '');
  const hasTableDescription = !!(table.description && table.description.trim());

  /* AI suggestions state */
  const [suggestions, setSuggestions] = useState({});
  const [generatingIdx, setGeneratingIdx] = useState(null);
  const [generatingAllFields, setGeneratingAllFields] = useState(false);
  const [suggestedTableDesc, setSuggestedTableDesc] = useState(null);
  const [generatingTableDesc, setGeneratingTableDesc] = useState(false);

  /* AI field descriptions map */
  const aiFieldDescs = {
    step_name: 'Название этапа адаптационного процесса (welcome-встреча, обучение, аттестация и т.д.)',
    step_status: 'Текущий статус шага: pending — ожидает, done — пройден, skipped — пропущен',
    completed_at: 'Дата и время завершения шага онбординга сотрудником',
    mentor_id: 'ID ментора, закреплённого за новым сотрудником на данном шаге',
    employee_id: 'Уникальный идентификатор сотрудника из HR-системы',
    started_at: 'Дата и время начала прохождения шага',
    report_date: 'Дата отчётного периода для агрегированных метрик',
    channel: 'Канал продаж: online, offline, marketplace, B2B',
    revenue: 'Сумма выручки за отчётный период в валюте расчёта',
    orders_count: 'Общее количество заказов за отчётный период',
    region_code: 'Код региона по внутреннему классификатору компании',
    session_id: 'Уникальный идентификатор пользовательской сессии',
    utm_source: 'Источник трафика из UTM-разметки рекламной кампании',
    device_type: 'Тип устройства пользователя: desktop, mobile, tablet',
  };
  const getFieldDesc = (name) => aiFieldDescs[name] || `Описание поля ${name}`;

  const handleGenerateField = (idx) => {
    const field = columns[idx];
    if (!field) return;
    setGeneratingIdx(idx);
    setTimeout(() => {
      setSuggestions(prev => ({ ...prev, [idx]: getFieldDesc(field.name) }));
      setGeneratingIdx(null);
    }, 1200);
  };

  const handleGenerateAllFields = () => {
    setGeneratingAllFields(true);
    setTimeout(() => {
      const s = {};
      columns.forEach((col, idx) => {
        if (!col.description || col.description.trim() === '') {
          s[idx] = getFieldDesc(col.name);
        }
      });
      setSuggestions(prev => ({ ...prev, ...s }));
      setGeneratingAllFields(false);
    }, 1500);
  };

  const handleGenerateTableDesc = () => {
    setGeneratingTableDesc(true);
    setTimeout(() => {
      const schema = table.name.split('.')[0] || '';
      const tblName = table.name.split('.').pop() || table.name;
      const tech = table.technology || 'хранилище данных';
      setSuggestedTableDesc(
        `Таблица ${tblName} в схеме ${schema} содержит данные, загружаемые в ${tech}. Используется для аналитической отчётности и витрин данных.`
      );
      setGeneratingTableDesc(false);
    }, 1500);
  };

  return (
    <div className="bg-white rounded-[20px] shadow-[0px_4px_16px_rgba(0,0,0,0.05)] pt-[14px] pb-5 px-5">
      {/* Table name + status tag */}
      <div className="flex items-center gap-4 py-3">
        {docId ? (
          <Link to={`/document/${docId}`} className="flex-1 text-lg font-medium leading-[22px] text-[#191919] hover:text-[#835de1] transition-colors no-underline" style={{ fontFamily: 'var(--font-extended)' }}>
            {table.name}
          </Link>
        ) : (
          <span className="flex-1 text-lg font-medium leading-[22px] text-[#191919]" style={{ fontFamily: 'var(--font-extended)' }}>
            {table.name}
          </span>
        )}
        <span className="inline-flex items-center justify-center px-2.5 h-6 rounded-md text-[13px] font-medium leading-[18px] tracking-[0.14px] whitespace-nowrap"
          style={{ backgroundColor: statusBg, color: statusColor }}>
          {statusLabel}
        </span>
      </div>
      {/* Assign / Assigned */}
      {!assigned ? (
          <button
            onClick={onAssign}
            className="flex items-center justify-center h-10 px-3 rounded-lg bg-[#191919] text-white text-sm font-medium leading-[18px] tracking-[0.14px] border-none cursor-pointer hover:bg-[#333] transition-colors mb-4"
          >
            Назначить на себя
          </button>
        ) : (
          <div className="flex items-center gap-2 mb-4">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <circle cx="8" cy="8" r="7" fill="#5cad9a"/>
              <path d="M5 8L7 10L11 6" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span className="text-sm font-medium text-[#5cad9a] leading-[18px]">Назначено на вас</span>
          </div>
        )}

      {/* Table description — AI suggestion for empty */}
      <div className="flex flex-col gap-2 py-2 mb-1">
        <div className="flex items-center justify-between">
          <span className="text-sm text-[#676767] leading-[18px] tracking-[0.14px]">Описание таблицы</span>
          {enableAI && !hasTableDescription && !suggestedTableDesc && (
            <button
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border-none cursor-pointer transition-colors bg-[rgba(131,93,225,0.08)] hover:bg-[rgba(131,93,225,0.15)] text-[#835de1] disabled:opacity-60 disabled:cursor-default"
              style={{ fontSize: 13, fontWeight: 500, lineHeight: '16px' }}
              disabled={generatingTableDesc}
              onClick={handleGenerateTableDesc}
            >
              {generatingTableDesc ? (
                <span className="inline-block w-4 h-4 border-2 border-[#835de1] border-t-transparent rounded-full animate-spin shrink-0" />
              ) : (
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="shrink-0">
                  <path d="M8 1L9.5 5.5L14 7L9.5 8.5L8 13L6.5 8.5L2 7L6.5 5.5L8 1Z" fill="currentColor" opacity="0.9"/>
                  <path d="M12.5 1.5L13.25 3.5L15 4L13.25 4.5L12.5 6.5L11.75 4.5L10 4L11.75 3.5L12.5 1.5Z" fill="currentColor" opacity="0.6"/>
                </svg>
              )}
              Сгенерировать описание
            </button>
          )}
        </div>
        {suggestedTableDesc ? (
          <div className="bg-[rgba(131,93,225,0.06)] rounded-xl px-4 py-3">
            <span className="text-base text-[#835de1] leading-5 tracking-[0.16px] italic">
              {suggestedTableDesc}
            </span>
            <div className="flex items-center gap-2 mt-2">
              <button
                className="flex items-center gap-1 px-2.5 py-1 rounded-md border-none cursor-pointer text-xs font-medium transition-colors bg-[#835de1] text-white hover:bg-[#6b45c9]"
                onClick={() => setSuggestedTableDesc(null)}
              >
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2 6L5 9L10 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                Принять
              </button>
              <button
                className="flex items-center gap-1 px-2.5 py-1 rounded-md border border-[#c4c4c4] cursor-pointer text-xs font-medium transition-colors bg-white text-[#676767] hover:bg-[rgba(25,25,25,0.05)] hover:text-[#191919]"
                onClick={() => setSuggestedTableDesc(null)}
              >
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M3 3L9 9M9 3L3 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
                Отклонить
              </button>
            </div>
          </div>
        ) : hasTableDescription ? (
          <span className="text-base leading-5 tracking-[0.16px] text-[#191919]">{table.description}</span>
        ) : (
          <span className="text-sm leading-[18px] tracking-[0.14px] text-[#949494] italic">Описание не заполнено</span>
        )}
      </div>

      {/* Table metadata: technology, frequency, clarification */}
      <div className="flex flex-col gap-2 py-2">
        {/* Technology + Frequency in one row */}
        {(table.technology || table.frequency) && (
          <div className="flex items-start gap-8">
            {table.technology && (
              <div className="flex flex-col gap-[2px]">
                <span className="text-sm text-[#676767] leading-[18px] tracking-[0.14px]">Технология</span>
                <span className="text-base leading-5 tracking-[0.16px] text-[#191919]">{table.technology}</span>
              </div>
            )}
            {table.frequency && (
              <div className="flex flex-col gap-[2px]">
                <span className="text-sm text-[#676767] leading-[18px] tracking-[0.14px]">Частота загрузки</span>
                <span className="text-base leading-5 tracking-[0.16px] text-[#191919]">{table.frequency}</span>
              </div>
            )}
          </div>
        )}
        {table.clarification && (
          <div className="flex items-start gap-3">
            <div className="flex-1 flex flex-col gap-[2px]">
              <span className="text-sm text-[#676767] leading-[18px] tracking-[0.14px]">Уточнение</span>
              <span className="text-base leading-5 tracking-[0.16px] text-[#191919] whitespace-pre-wrap">{table.clarification}</span>
            </div>
          </div>
        )}
      </div>
      {/* Tabs */}
      <div className="flex items-center gap-1 mt-4 mb-4">
        <button
          onClick={() => setActiveTab('columns')}
          className={`flex items-center gap-1.5 h-10 px-4 rounded-xl text-sm font-medium leading-[18px] tracking-[0.14px] cursor-pointer transition-colors ${
            activeTab === 'columns'
              ? 'border-[1.4px] border-[#191919] bg-transparent text-[#191919]'
              : 'border-[1.4px] border-transparent bg-[rgba(25,25,25,0.05)] text-[#c8c8c8] hover:bg-[rgba(25,25,25,0.1)]'
          }`}
        >
          Колонки
          <span className={`inline-flex items-center justify-center min-w-[16px] h-4 px-1 rounded-full text-xs font-semibold leading-[15px] ${
            activeTab === 'columns' ? 'bg-[#191919] text-white' : 'bg-[#aeaeae] text-white'
          }`}>
            {totalColumns}
          </span>
        </button>
        <button
          onClick={() => setActiveTab('keys')}
          className={`h-10 px-4 rounded-xl text-sm font-medium leading-[18px] tracking-[0.14px] cursor-pointer transition-colors ${
            activeTab === 'keys'
              ? 'border-[1.4px] border-[#191919] bg-transparent text-[#191919]'
              : 'border-[1.4px] border-transparent bg-[rgba(25,25,25,0.05)] text-[#c8c8c8] hover:bg-[rgba(25,25,25,0.1)]'
          }`}
        >
          Ключи
        </button>
      </div>
      {/* Columns table */}
      {activeTab === 'columns' && (
        <>
          {enableAI && hasEmptyDescriptions && Object.keys(suggestions).length === 0 && (
            <div className="flex justify-end mb-3">
              <button
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border-none cursor-pointer transition-colors bg-[rgba(131,93,225,0.08)] hover:bg-[rgba(131,93,225,0.15)] text-[#835de1] disabled:opacity-60 disabled:cursor-default"
                style={{ fontSize: 13, fontWeight: 500, lineHeight: '16px' }}
                disabled={generatingAllFields}
                onClick={handleGenerateAllFields}
              >
                {generatingAllFields ? (
                  <span className="inline-block w-4 h-4 border-2 border-[#835de1] border-t-transparent rounded-full animate-spin shrink-0" />
                ) : (
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="shrink-0">
                    <path d="M8 1L9.5 5.5L14 7L9.5 8.5L8 13L6.5 8.5L2 7L6.5 5.5L8 1Z" fill="currentColor" opacity="0.9"/>
                    <path d="M12.5 1.5L13.25 3.5L15 4L13.25 4.5L12.5 6.5L11.75 4.5L10 4L11.75 3.5L12.5 1.5Z" fill="currentColor" opacity="0.6"/>
                  </svg>
                )}
                Сгенерировать все описания
              </button>
            </div>
          )}
          <ColumnsTable
            allColumns={columns}
            totalColumns={totalColumns}
            showAll={showAll}
            canToggle={canToggle}
            onToggle={() => setShowAll(prev => !prev)}
            suggestions={enableAI ? suggestions : {}}
            onGenerateField={enableAI ? handleGenerateField : undefined}
            generatingIdx={enableAI ? generatingIdx : null}
          />
        </>
      )}
      {/* Keys table */}
      {activeTab === 'keys' && <KeysTable keys={fallbackKeys} />}
    </div>
  );
}


/* ───────── ColumnsTable ───────── */
function ColumnsTable({ allColumns, totalColumns, showAll, canToggle, onToggle, suggestions, onGenerateField, generatingIdx }) {
  const visibleColumns = allColumns.slice(0, 4);
  const hiddenColumns = allColumns.slice(4);

  const hiddenRef = useRef(null);
  const [measuredH, setMeasuredH] = useState(0);

  /* measure the natural height of the hidden block whenever columns change */
  useEffect(() => {
    if (hiddenRef.current) {
      setMeasuredH(hiddenRef.current.scrollHeight);
    }
  }, [hiddenColumns.length]);

  return (
    <div className="flex flex-col rounded-xl overflow-hidden">
      {/* Header */}
      <div className="flex gap-0.5 items-center overflow-hidden rounded-t-xl">
        <div className="bg-[rgba(25,25,25,0.05)] w-[300px] shrink-0 px-5 py-2">
          <span className="text-xs font-semibold leading-[15px] tracking-[0.12px] text-[#676767]">Название</span>
        </div>
        <div className="bg-[rgba(25,25,25,0.05)] flex-1 px-5 py-2">
          <span className="text-xs font-semibold leading-[15px] tracking-[0.12px] text-[#676767]">Описание</span>
        </div>
      </div>
      {/* Always-visible rows */}
      {visibleColumns.map((col, idx) => (
        <ColumnRow
          key={idx}
          col={col}
          aiSuggestion={suggestions[idx]}
          onGenerate={() => onGenerateField(idx)}
          generating={generatingIdx === idx}
        />
      ))}
      {/* Animated collapsible rows */}
      {hiddenColumns.length > 0 && (
        <div
          ref={hiddenRef}
          style={{
            maxHeight: showAll ? measuredH : 0,
            overflow: 'hidden',
            transition: 'max-height 0.35s ease',
          }}
        >
          {hiddenColumns.map((col, idx) => (
            <ColumnRow
              key={idx + 4}
              col={col}
              aiSuggestion={suggestions[idx + 4]}
              onGenerate={() => onGenerateField(idx + 4)}
              generating={generatingIdx === idx + 4}
            />
          ))}
        </div>
      )}
      {/* Toggle button */}
      {canToggle && (
        <div
          className="flex items-center justify-center gap-3 py-4 mt-0.5 bg-[rgba(25,25,25,0.05)] rounded-b-xl cursor-pointer hover:bg-[rgba(25,25,25,0.08)] transition-colors"
          onClick={onToggle}
        >
          <span className="text-sm font-medium leading-[18px] tracking-[0.14px] text-[#835de1]">
            {showAll ? 'Свернуть' : `Показать ещё ${totalColumns - 4}`}
          </span>
        </div>
      )}
    </div>
  );
}

/* single column row — extracted to keep ColumnsTable clean */
function ColumnRow({ col, aiSuggestion, onGenerate, generating }) {
  const isEmpty = !col.description || col.description.trim() === '';
  return (
    <div className="flex gap-0.5 mt-0.5">
      <div className="bg-[rgba(25,25,25,0.05)] w-[300px] shrink-0 px-5 py-2.5 flex flex-col gap-[2px]">
        <span className="text-base leading-5 tracking-[0.16px] text-[#949494]">{col.name}</span>
        <span className="text-sm leading-[18px] tracking-[0.14px] text-[#676767]">{col.type}</span>
      </div>
      <div className="bg-[rgba(25,25,25,0.05)] flex-1 px-5 py-2.5 flex items-center">
        {aiSuggestion ? (
          <span className="text-base leading-5 tracking-[0.16px] text-[#835de1] italic">{aiSuggestion}</span>
        ) : isEmpty ? (
          <button
            onClick={onGenerate}
            disabled={generating}
            className="flex items-center gap-1.5 px-0 py-0 border-none bg-transparent cursor-pointer text-[#835de1] hover:text-[#6b45c9] transition-colors disabled:opacity-60 disabled:cursor-default"
            style={{ fontSize: 14, fontWeight: 500, lineHeight: '18px' }}
          >
            {generating ? (
              <span className="inline-block w-3.5 h-3.5 border-2 border-[#835de1] border-t-transparent rounded-full animate-spin shrink-0" />
            ) : (
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" className="shrink-0">
                <path d="M8 1L9.5 5.5L14 7L9.5 8.5L8 13L6.5 8.5L2 7L6.5 5.5L8 1Z" fill="currentColor" opacity="0.9"/>
                <path d="M12.5 1.5L13.25 3.5L15 4L13.25 4.5L12.5 6.5L11.75 4.5L10 4L11.75 3.5L12.5 1.5Z" fill="currentColor" opacity="0.6"/>
              </svg>
            )}
            Сгенерировать описание
          </button>
        ) : (
          <span className="text-base leading-5 tracking-[0.16px] text-[#191919]">{col.description}</span>
        )}
      </div>
    </div>
  );
}

/* ───────── KeysTable ───────── */
function KeysTable({ keys }) {
  return (
    <div className="flex flex-col rounded-xl overflow-hidden">
      <div className="flex gap-0.5 items-center overflow-hidden rounded-t-xl">
        <div className="bg-[rgba(25,25,25,0.05)] w-[300px] shrink-0 px-5 py-2">
          <span className="text-xs font-semibold leading-[15px] tracking-[0.12px] text-[#676767]">Название</span>
        </div>
        <div className="bg-[rgba(25,25,25,0.05)] flex-1 px-5 py-2">
          <span className="text-xs font-semibold leading-[15px] tracking-[0.12px] text-[#676767]">Колонки</span>
        </div>
      </div>
      {keys.map((k, idx) => (
        <div key={idx} className="flex gap-0.5 mt-0.5">
          <div className="bg-[rgba(25,25,25,0.05)] w-[300px] shrink-0 px-5 py-2.5 flex flex-col gap-[2px]">
            <span className="text-base leading-5 tracking-[0.16px] text-[#949494]">{k.name}</span>
            <span className="text-sm leading-[18px] tracking-[0.14px] text-[#676767]">{k.type}</span>
          </div>
          <div className="bg-[rgba(25,25,25,0.05)] flex-1 px-5 py-2.5 flex items-center">
            <span className="text-base leading-5 tracking-[0.16px] text-[#191919]">{k.columns}</span>
          </div>
        </div>
      ))}
    </div>
  );
}


/* ───────── CellRow (kit Cell pattern) ───────── */
function CellRow({ icon, iconBg, avatarLabel, title, description, rightAccessory, onClick }) {
  return (
    <div
      className={`flex items-stretch gap-4 w-full${onClick ? ' cursor-pointer' : ''}`}
      onClick={onClick}
      style={{ minHeight: 40 }}
    >
      {/* Left Accessory */}
      {(icon || avatarLabel) && (
        <div className="flex items-center justify-center shrink-0" style={{ minHeight: 40 }}>
          {avatarLabel ? (
            <div
              className="w-10 h-10 rounded-[14px] overflow-hidden flex items-center justify-center"
              style={{ backgroundColor: iconBg || '#F2C94C' }}
            >
              <span className="text-base font-semibold text-white">{avatarLabel}</span>
            </div>
          ) : (
            <div
              className="w-[30px] h-[30px] rounded-full flex items-center justify-center shrink-0"
              style={{ backgroundColor: iconBg || 'rgba(25,25,25,0.05)' }}
            >
              {typeof icon === 'string' ? (
                <img src={icon} alt="" className="w-[18px] h-[18px]" />
              ) : icon}
            </div>
          )}
        </div>
      )}
      {/* Content */}
      <div className="flex flex-col gap-1 flex-1 min-w-0 justify-center">
        {title && (
          <span className="text-sm leading-[18px] tracking-[0.14px] text-[#676767]">{title}</span>
        )}
        {description}
      </div>
      {/* Right Accessory */}
      {rightAccessory && (
        <div className="flex items-center justify-center shrink-0" style={{ minHeight: 40 }}>
          {rightAccessory}
        </div>
      )}
    </div>
  );
}

/* ───────── RightPanel (Figma 7991:40334) ───────── */
function RightPanel({ req, onReject }) {
  const basePath = import.meta.env.BASE_URL;

  return (
    <div className="w-[280px] shrink-0 flex flex-col gap-4 sticky top-[21px] self-start max-h-[calc(100vh-69px)] overflow-y-auto ml-8">
      {/* Reject button */}
      <button
        onClick={onReject}
        className="w-full h-10 rounded-lg bg-[#191919] text-white text-sm font-medium leading-[18px] tracking-[0.14px] border-none cursor-pointer hover:bg-[#333] transition-colors"
      >
        Отклонить заявку
      </button>

      {/* Author — photo avatar 40×40 + label "Автор" + name */}
      <div className="flex items-center gap-3 py-2">
        <img
          src={`${basePath}assets/avatar-girl.jpg`}
          alt={req.author}
          className="w-10 h-10 rounded-full object-cover shrink-0"
        />
        <div className="flex flex-col gap-[2px] flex-1 min-w-0">
          <span className="text-sm leading-[18px] tracking-[0.14px] text-[#676767]">Автор</span>
          <span className="text-base font-medium leading-5 tracking-[0.16px] text-[#191919] truncate">
            {req.author}
          </span>
        </div>
      </div>

      {/* Divider */}
      <div style={{ height: 0.5, background: 'rgba(25,25,25,0.2)' }} />

      {/* Info block — flat label+value cells, NO icons (Figma 7991:40345) */}
      <div className="flex flex-col gap-4 py-2">
        {/* Статус заявки + badge */}
        <div className="flex flex-col gap-2">
          <span className="text-sm leading-[18px] tracking-[0.14px] text-[#676767]">Статус заявки</span>
          <span
            className="inline-flex items-center self-start px-1.5 rounded-[6px] text-xs font-medium leading-[15px] tracking-[0.01em]"
            style={{ backgroundColor: req.statusBg, color: req.statusColor, paddingTop: 2, paddingBottom: 3 }}
          >
            {req.statusLabel}
          </span>
        </div>

        {/* Создано */}
        <div className="flex flex-col gap-[2px] min-h-[40px] justify-center">
          <span className="text-sm leading-[18px] tracking-[0.14px] text-[#676767]">Создано</span>
          <span className="text-base font-medium leading-5 tracking-[0.16px] text-[#191919]">
            {req.createdAt}
          </span>
        </div>

        {/* Обновлено */}
        <div className="flex flex-col gap-[2px] min-h-[40px] justify-center">
          <span className="text-sm leading-[18px] tracking-[0.14px] text-[#676767]">Обновлено</span>
          <span className="text-base font-medium leading-5 tracking-[0.16px] text-[#191919]">
            минуту назад
          </span>
        </div>

        {/* Задача в Jira */}
        <div className="flex flex-col gap-[2px] min-h-[40px] justify-center">
          <span className="text-sm leading-[18px] tracking-[0.14px] text-[#676767]">Задача в Jira</span>
          <a href="#" className="text-base font-medium leading-5 tracking-[0.16px] text-[#835de1] no-underline">
            {req.jira.key} – {req.jira.label}
          </a>
        </div>
      </div>
    </div>
  );
}

