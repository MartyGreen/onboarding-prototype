import React, { useState, useMemo, useRef, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useDocuments } from '../data/DocumentsContext';
import { useRequests } from '../data/RequestsContext';

const MAIN_TABLE_ID = '3';
const TECH_OPTIONS = ['Greenplum ТБ', 'Greenplum АО', 'ClickHouse WA', 'Oracle'];
const FREQ_OPTIONS = ['Ежедневно', 'Еженедельно', 'Ежемесячно', 'Ежеквартально', 'По запросу'];

const OTHER_TABLE_FIELDS = {
  ot1: [
    { name: 'client_id', type: 'bigint', description: '' },
    { name: 'client_name', type: 'character varying(255)', description: '' },
    { name: 'registration_date', type: 'date', description: '' },
    { name: 'status', type: 'character varying(30)', description: '' },
  ],
  ot2: [
    { name: 'bable_id', type: 'integer', description: '' },
    { name: 'title', type: 'character varying(100)', description: '' },
    { name: 'created_at', type: 'timestamp without time zone', description: '' },
  ],
  ot3: [
    { name: 'record_id', type: 'bigint', description: '' },
    { name: 'source_system', type: 'character varying(50)', description: '' },
    { name: 'payload', type: 'jsonb', description: '' },
    { name: 'processed_at', type: 'timestamp without time zone', description: '' },
    { name: 'is_valid', type: 'boolean', description: '' },
  ],
  ot4: [
    { name: 'doc_number', type: 'character varying(20)', description: '' },
    { name: 'doc_type', type: 'character varying(50)', description: '' },
    { name: 'counterparty', type: 'character varying(255)', description: '' },
    { name: 'amount', type: 'numeric(18,2)', description: '' },
    { name: 'sign_date', type: 'date', description: '' },
  ],
  ot5: [
    { name: 'customer_code', type: 'character varying(15)', description: '' },
    { name: 'inn', type: 'character varying(12)', description: '' },
    { name: 'region', type: 'character varying(100)', description: '' },
  ],
};

function Toggle({ checked, onChange }) {
  return (
    <button type="button" onClick={() => onChange(!checked)}
      className={`relative inline-flex h-[32px] w-[56px] shrink-0 cursor-pointer rounded-full transition-colors duration-200 ${checked ? 'bg-[#835de1]' : 'bg-[#ddd]'}`}>
      <span className={`pointer-events-none inline-block h-[28px] w-[28px] rounded-full bg-white shadow-md transition-transform duration-200 mt-[2px] ${checked ? 'translate-x-[26px]' : 'translate-x-[2px]'}`} />
    </button>
  );
}

function Chk({ checked, onChange }) {
  return (
    <button type="button" onClick={() => onChange(!checked)}
      className={`w-6 h-6 rounded flex items-center justify-center shrink-0 border-[1.5px] transition-colors ${checked ? 'bg-[#835de1] border-[#835de1]' : 'bg-white border-[rgba(25,25,25,0.25)]'}`}>
      {checked && (
        <svg width="14" height="10" viewBox="0 0 14 10" fill="none">
          <path d="M1 5L5 9L13 1" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      )}
    </button>
  );
}

function FreqDropdown({ value, onChange }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative w-full">
      <button type="button" onClick={() => setOpen(!open)}
        className="w-full bg-[rgba(25,25,25,0.05)] rounded-xl px-5 py-3 flex items-center justify-between text-left min-h-[72px]">
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-[#191919] leading-[18px] tracking-[0.14px]">Частота загрузки</span>
          <span className={`text-base leading-5 tracking-[0.16px] ${value ? 'text-[#191919]' : 'text-[#949494]'}`}>
            {value || 'Выберите частоту загрузки'}
          </span>
        </div>
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className={`shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}>
          <path d="M2 4L6 8L10 4" stroke="#676767" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>
      {open && (
        <div className="absolute z-10 top-full mt-1 left-0 right-0 bg-white rounded-xl shadow-lg border border-[#eee] py-1 max-h-[200px] overflow-y-auto">
          {FREQ_OPTIONS.map(o => (
            <button key={o} type="button" onClick={() => { onChange(o); setOpen(false); }}
              className={`w-full text-left px-5 py-2.5 text-base hover:bg-[#f5f5f5] transition-colors ${o === value ? 'text-[#835de1] font-medium' : 'text-[#191919]'}`}>
              {o}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}


function TableBody({ fields, defaultChecked, stateRef }) {
  const [techs, setTechs] = useState(() => ({ 'Greenplum ТБ': true }));
  const [clarif, setClarif] = useState('');
  const [freq, setFreq] = useState('');
  const [fChecks, setFChecks] = useState(() => {
    const o = {}; fields.forEach(f => { o[f.name] = !!defaultChecked; }); return o;
  });
  const [allF, setAllF] = useState(!!defaultChecked);
  const toggleField = n => {
    setFChecks(p => { const x = { ...p, [n]: !p[n] }; setAllF(fields.every(f => x[f.name])); return x; });
  };
  const toggleAll = () => {
    const v = !allF; setAllF(v);
    setFChecks(() => { const o = {}; fields.forEach(f => { o[f.name] = v; }); return o; });
  };

  // Expose current state to parent via ref for collecting on submit
  if (stateRef) {
    stateRef.current = {
      techs,
      clarification: clarif,
      frequency: freq,
      selectedFields: fields.filter(f => fChecks[f.name]),
    };
  }
  return (
    <div className="flex flex-col gap-[10px]">
      {/* Tech checkboxes — single row, last 3 disabled */}
      <div className="flex items-center">
        {TECH_OPTIONS.map((t, i) => {
          const disabled = i > 0;
          return (
            <div key={t}
              onClick={() => { if (!disabled) setTechs(p => ({...p, [t]: !p[t]})); }}
              className={`flex items-center gap-3 py-2 flex-1 ${disabled ? 'cursor-default opacity-50' : 'cursor-pointer'}`}>
              <Chk checked={!!techs[t]} onChange={() => {}} />
              <span className={`text-sm leading-[18px] tracking-[0.14px] ${disabled ? 'text-[#949494]' : 'text-[#191919]'}`}>{t}</span>
            </div>
          );
        })}
      </div>

      {/* Clarification */}
      <div className="bg-[rgba(25,25,25,0.05)] rounded-xl px-5 pt-3 pb-4 min-h-[100px] flex flex-col">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-sm font-medium text-[#191919] leading-[18px] tracking-[0.14px]">Уточнение</span>
          <span className="text-xs text-[#676767] leading-[15px] tracking-[0.12px]">
            {String(clarif.length).padStart(2,'0')} / {String(0).padStart(2,'0')}
          </span>
        </div>
        <textarea value={clarif} onChange={e => setClarif(e.target.value)} placeholder="Если надо"
          className="flex-1 bg-transparent resize-none text-base leading-5 text-[#191919] placeholder:text-[#949494] outline-none w-full"
          style={{ fontFamily: 'inherit' }} rows={2} />
      </div>

      {/* Frequency */}
      <FreqDropdown value={freq} onChange={setFreq} />

      {/* Fields table */}
      <div className="flex flex-col rounded-xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center gap-0.5">
          <div className="bg-[rgba(25,25,25,0.05)] flex items-center justify-center w-14 shrink-0 h-12">
            <Chk checked={allF} onChange={toggleAll} />
          </div>
          <div className="bg-[rgba(25,25,25,0.05)] flex items-center gap-2 px-4 h-12 w-[280px] shrink-0">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
              <path d="M5 12L1 8L5 4M11 4L15 8L11 12" stroke="#191919" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span className="text-xs font-medium text-[#191919] leading-[15px] tracking-[0.12px]">Название</span>
          </div>
          <div className="bg-[rgba(25,25,25,0.05)] flex-1 flex items-center px-4 h-12">
            <span className="text-xs font-medium text-[#191919] leading-[15px] tracking-[0.12px]">Описание</span>
          </div>
        </div>
        {/* Rows */}
        {fields.map(f => (
          <div key={f.name} className="flex items-stretch gap-0.5 mt-0.5">
            <div className="bg-[rgba(25,25,25,0.05)] flex items-center justify-center w-14 shrink-0 min-h-[60px]">
              <Chk checked={!!fChecks[f.name]} onChange={() => toggleField(f.name)} />
            </div>
            <div className="bg-[rgba(25,25,25,0.05)] flex flex-col justify-center px-4 py-3 w-[280px] shrink-0 min-h-[60px]">
              <span className="text-sm font-medium text-[#191919] leading-[18px]">{f.name}</span>
              <span className="text-xs text-[#676767] leading-[15px]">{f.type}</span>
            </div>
            <div className="bg-[rgba(25,25,25,0.05)] flex-1 flex items-center px-4 py-3 min-h-[60px]">
              <span className="text-sm text-[#191919] leading-[18px]">{f.description || ''}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}


export default function CreateUploadPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const docId = searchParams.get('docId') || '1'; // fallback to '1' for backward compat
  const { documents, updateDocument } = useDocuments();
  const { addRequest } = useRequests();
  const mainDoc = documents.find(d => d.id === MAIN_TABLE_ID);
  const mainFields = (mainDoc?.fields || []).slice(0, 6);

  // Refs to collect per-table form state from TableBody on submit
  const mainTableRef = useRef(null);
  const otherTableRefs = useRef({});

  const otherTables = useMemo(() => [
    { name: 'public.table_cline', id: 'ot1' },
    { name: 'table_bable', id: 'ot2' },
    { name: 'public.table_public.table333', id: 'ot3' },
    { name: 'EDO.table_public.buh', id: 'ot4' },
    { name: 'customer_code', id: 'ot5' },
  ], []);

  // Lazy-create ref for each other-table
  const getOtherRef = useCallback((id) => {
    if (!otherTableRefs.current[id]) {
      otherTableRefs.current[id] = { current: null };
    }
    return otherTableRefs.current[id];
  }, []);

  const [comment, setComment] = useState('');
  const [mainOn, setMainOn] = useState(true);
  const [oToggles, setOToggles] = useState(() => {
    const o = {}; otherTables.forEach(t => { o[t.id] = false; }); return o;
  });
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    if (!search.trim()) return otherTables;
    const q = search.toLowerCase();
    return otherTables.filter(t => t.name.toLowerCase().includes(q));
  }, [otherTables, search]);

  return (
    <div className="flex-1 flex flex-col min-h-0">
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-[760px] mx-auto pt-8 pb-28 px-10 flex flex-col gap-8">

          {/* Header */}
          <div className="flex items-center gap-4">
            <button type="button" onClick={() => navigate(-1)}
              className="w-10 h-10 rounded-lg bg-[rgba(25,25,25,0.05)] flex items-center justify-center hover:bg-[rgba(25,25,25,0.1)] transition-colors shrink-0">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M12.5 15L7.5 10L12.5 5" stroke="#191919" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
            <h1 className="text-[28px] leading-9 font-medium tracking-[-0.3px] text-[#191919]"
              style={{ fontFamily: 'var(--font-extended)' }}>Создание загрузки</h1>
          </div>

          {/* Comment */}
          <div className="bg-white rounded-[14px] shadow-[0_4px_16px_rgba(0,0,0,0.05)] p-5">
            <div className="bg-[rgba(25,25,25,0.05)] rounded-xl px-5 pt-3 pb-4 min-h-[200px] flex flex-col">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-[#191919] leading-[18px] tracking-[0.14px]">
                  Общий коментарий к заявке
                </span>
                <span className="text-xs text-[#676767] leading-[15px] tracking-[0.12px]">
                  {String(comment.length).padStart(2,'0')} / {String(0).padStart(2,'0')}
                </span>
              </div>
              <textarea value={comment} onChange={e => setComment(e.target.value)}
                placeholder="Текст комментария"
                className="flex-1 bg-transparent resize-none text-base leading-5 tracking-[0.16px] text-[#191919] placeholder:text-[#949494] outline-none w-full"
                style={{ fontFamily: 'inherit' }}
                rows={4} />
            </div>
          </div>


          {/* Main table section */}
          <div className="bg-white rounded-[20px] shadow-[0_4px_16px_rgba(0,0,0,0.05)] pt-[10px] pb-5 px-5 flex flex-col">
            <div className="flex items-center justify-between">
              <span className="text-base font-medium text-[#191919] leading-5 tracking-[0.16px]">public.table333</span>
              <Toggle checked={mainOn} onChange={setMainOn} />
            </div>
            {mainOn && <TableBody fields={mainFields} defaultChecked stateRef={mainTableRef} />}
          </div>

          {/* Other tables */}
          <div className="flex flex-col gap-2.5">
            <h2 className="text-[18px] leading-[22px] font-medium text-[#191919] py-3"
              style={{ fontFamily: 'var(--font-extended)' }}>Другие таблицы сервиса</h2>

            <div className="relative">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="absolute left-3 top-1/2 -translate-y-1/2 text-[#949494]">
                <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="1.5"/>
                <path d="M14 14L18 18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
              <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Поиск"
                className={`w-full bg-[rgba(25,25,25,0.05)] rounded-lg h-10 pl-10 text-sm font-medium text-[#191919] placeholder:text-[#949494] outline-none transition-colors ${search ? 'pr-10 border-2 border-[#835de1]' : 'pr-4 border-2 border-transparent'}`} />
              {search && (
                <button type="button" onClick={() => setSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center text-[#949494] hover:text-[#191919] transition-colors">
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" clipRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM7.7 7.7a.75.75 0 011.06 0L10 8.94l1.24-1.24a.75.75 0 111.06 1.06L11.06 10l1.24 1.24a.75.75 0 11-1.06 1.06L10 11.06l-1.24 1.24a.75.75 0 01-1.06-1.06L8.94 10 7.7 8.76a.75.75 0 010-1.06z"/>
                  </svg>
                </button>
              )}
            </div>

            {filtered.length === 0 && search.trim() ? (
              <div className="flex items-center justify-center h-[70px]">
                <span className="text-sm text-[#191919] leading-[18px] tracking-[0.14px]">
                  Таблиц с таким названием не найдено
                </span>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {filtered.map(t => (
                  <div key={t.id} className="bg-white rounded-[20px] shadow-[0_4px_16px_rgba(0,0,0,0.05)] flex flex-col">
                    <div className="flex items-center justify-between px-6 py-4">
                      <span className="text-sm font-medium text-[#191919] leading-[18px] tracking-[0.14px]">{t.name}</span>
                      <Toggle checked={!!oToggles[t.id]} onChange={() => setOToggles(p => ({...p, [t.id]: !p[t.id]}))} />
                    </div>
                    {oToggles[t.id] && (
                      <div className="flex flex-col px-6 pb-6">
                        <TableBody key={t.id} fields={OTHER_TABLE_FIELDS[t.id] || []} stateRef={getOtherRef(t.id)} />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>

      {/* Footer */}
      <div className="sticky bottom-0 bg-[#f9f9f9] py-5 px-5 z-10">
        <div className="flex items-center gap-2.5 justify-center">
          <button type="button" onClick={() => navigate(-1)}
            className="w-[335px] h-[50px] rounded-[10px] bg-[rgba(25,25,25,0.05)] text-[18px] leading-[22px] font-medium text-[#191919] hover:bg-[rgba(25,25,25,0.1)] transition-colors"
            style={{ fontFamily: 'var(--font-extended)' }}>
            Отменить
          </button>
          <button type="button" onClick={() => {
              // Helper: build a table entry with full form data from a ref
              const buildTable = (name, ref) => {
                const st = ref?.current;
                const techKeys = st?.techs ? Object.keys(st.techs).filter(k => st.techs[k]) : ['Greenplum ТБ'];
                return {
                  name,
                  fields: st?.selectedFields || [],
                  technology: techKeys.join(', '),
                  frequency: st?.frequency || '',
                  clarification: st?.clarification || '',
                };
              };

              // Собираем таблицы для заявки с полными данными формы
              const reqTables = [];
              if (mainOn) {
                reqTables.push(buildTable('public.table333', mainTableRef));
              }
              otherTables.forEach(t => {
                if (oToggles[t.id]) {
                  const ref = otherTableRefs.current[t.id];
                  reqTables.push(buildTable(t.name, ref));
                }
              });

              const reqId = addRequest({
                docId,
                comment,
                tables: reqTables,
                author: 'Бесстрашный исследователь',
              });

              updateDocument(docId, {
                dwhPending: true,
                dwhRequestId: reqId,
                dwhEntries: [
                  { system: 'GREENPLUM', table: 'DWH_EXPAND_131', status: 'pending' },
                ],
              });

              navigate(`/document/${docId}?submitted=true`);
            }}
            className="w-[335px] h-[50px] rounded-[10px] bg-[#835de1] text-[18px] leading-[22px] font-medium text-white hover:bg-[#7249d1] transition-colors"
            style={{ fontFamily: 'var(--font-extended)' }}>
            Продолжить
          </button>
        </div>
      </div>
    </div>
  );
}
