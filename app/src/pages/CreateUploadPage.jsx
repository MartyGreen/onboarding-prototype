import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDocuments } from '../data/DocumentsContext';

const MAIN_TABLE_ID = '3';
const TECH_OPTIONS = ['Greenplum ТБ', 'Greenplum АО', 'ClickHouse WA', 'Oracle'];
const FREQ_OPTIONS = ['Ежедневно', 'Еженедельно', 'Ежемесячно', 'Ежеквартально', 'По запросу'];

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


export default function CreateUploadPage() {
  const navigate = useNavigate();
  const { documents } = useDocuments();
  const mainDoc = documents.find(d => d.id === MAIN_TABLE_ID);
  const mainFields = mainDoc?.fields || [];
  const displayFields = mainFields.slice(0, 6);

  const otherTables = useMemo(() => [
    { name: 'public.table_cline', id: 'ot1' },
    { name: 'table_bable', id: 'ot2' },
    { name: 'public.table_public.table333', id: 'ot3' },
    { name: 'EDO.table_public.buh', id: 'ot4' },
    { name: 'customer_code', id: 'ot5' },
  ], []);

  const [comment, setComment] = useState('');
  const [mainOn, setMainOn] = useState(true);
  const [techs, setTechs] = useState({ 'Greenplum ТБ': true });
  const [clarif, setClarif] = useState('');
  const [freq, setFreq] = useState('');
  const [fChecks, setFChecks] = useState(() => {
    const o = {}; mainFields.forEach(f => { o[f.name] = true; }); return o;
  });
  const [allF, setAllF] = useState(true);
  const [oToggles, setOToggles] = useState(() => {
    const o = {}; otherTables.forEach(t => { o[t.id] = false; }); return o;
  });
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    if (!search.trim()) return otherTables;
    const q = search.toLowerCase();
    return otherTables.filter(t => t.name.toLowerCase().includes(q));
  }, [otherTables, search]);

  const toggleField = n => {
    setFChecks(p => {
      const x = { ...p, [n]: !p[n] };
      setAllF(mainFields.every(f => x[f.name]));
      return x;
    });
  };
  const toggleAll = () => {
    const v = !allF; setAllF(v);
    setFChecks(() => {
      const o = {}; mainFields.forEach(f => { o[f.name] = v; }); return o;
    });
  };


  return (
    <div className="flex-1 flex flex-col min-h-0">
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-[900px] mx-auto py-14 px-5 flex flex-col gap-6">

          {/* Header */}
          <div className="flex items-center gap-4">
            <button type="button" onClick={() => navigate(-1)}
              className="w-10 h-10 rounded-lg bg-[rgba(25,25,25,0.05)] flex items-center justify-center hover:bg-[rgba(25,25,25,0.1)] transition-colors shrink-0">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M12.5 15L7.5 10L12.5 5" stroke="#191919" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
            <h1 className="text-[30px] leading-9 font-medium tracking-[-0.3px] text-[#191919]"
              style={{ fontFamily: 'var(--font-extended)' }}>Создание загрузки</h1>
          </div>

          {/* Comment card */}
          <div className="bg-white rounded-[14px] shadow-[0px_4px_8px_rgba(0,0,0,0.05)] p-5">
            <div className="bg-[rgba(25,25,25,0.05)] rounded-xl px-5 py-3 min-h-[200px] flex flex-col">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-[#191919] leading-[18px] tracking-[0.14px]">
                  Общий коментарий к заявке
                </span>
                <span className="text-xs text-[#676767] leading-[15px] tracking-[0.12px]">
                  {comment.length > 0 ? `${String(comment.length).padStart(2,'0')} / 00` : '00 / 00'}
                </span>
              </div>
              <textarea value={comment} onChange={e => setComment(e.target.value)}
                placeholder="Текст комментария"
                className="flex-1 bg-transparent resize-none text-base leading-5 tracking-[0.16px] text-[#191919] placeholder:text-[#949494] outline-none w-full"
                rows={5} />
            </div>
          </div>



          {/* Main table card */}
          <div className="bg-white rounded-[20px] shadow-[0px_4px_8px_rgba(0,0,0,0.05)] p-5 flex flex-col gap-5">
            <div className="flex items-center justify-between">
              <span className="text-lg font-medium text-[#191919] leading-[22px]">public.table333</span>
              <Toggle checked={mainOn} onChange={setMainOn} />
            </div>
            {mainOn && (<>
              <div className="flex items-center gap-0 flex-wrap">
                {TECH_OPTIONS.map(t => (
                  <button key={t} type="button"
                    onClick={() => setTechs(p => ({...p, [t]: !p[t]}))}
                    className="flex items-center gap-3 py-3 cursor-pointer min-w-[215px]">
                    <Chk checked={!!techs[t]} onChange={() => setTechs(p => ({...p, [t]: !p[t]}))} />
                    <span className="text-base text-[#191919] leading-5 tracking-[0.16px]">{t}</span>
                  </button>
                ))}
              </div>
              <div className="bg-[rgba(25,25,25,0.05)] rounded-xl px-5 py-3 min-h-[115px] flex flex-col">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-[#191919] leading-[18px] tracking-[0.14px]">Уточнение</span>
                  <span className="text-xs text-[#676767]">
                    {clarif.length > 0 ? `${String(clarif.length).padStart(2,'0')} / 00` : '00 / 00'}
                  </span>
                </div>
                <textarea value={clarif} onChange={e => setClarif(e.target.value)}
                  placeholder="Если надо"
                  className="flex-1 bg-transparent resize-none text-base leading-5 text-[#191919] placeholder:text-[#949494] outline-none w-full"
                  rows={3} />
              </div>
              <FreqDropdown value={freq} onChange={setFreq} />
              {/* Fields table */}
              <div className="flex flex-col rounded-xl overflow-hidden">
                <div className="flex items-center gap-0.5">
                  <div className="bg-[rgba(25,25,25,0.05)] flex items-center justify-center px-4 h-12">
                    <Chk checked={allF} onChange={toggleAll} />
                  </div>
                  <div className="bg-[rgba(25,25,25,0.05)] flex items-center gap-3 px-5 h-12 w-[300px] shrink-0">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <path d="M5 12L1 8L5 4M11 4L15 8L11 12" stroke="#191919" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    <span className="text-xs font-medium text-[#191919]">Название</span>
                  </div>
                  <div className="bg-[rgba(25,25,25,0.05)] flex-1 flex items-center px-5 h-12">
                    <span className="text-xs font-medium text-[#191919]">Описание</span>
                  </div>
                </div>
                {displayFields.map(f => (
                  <div key={f.name} className="flex items-stretch gap-0.5 mt-0.5">
                    <div className="bg-[rgba(25,25,25,0.05)] flex items-center justify-center px-4 min-h-[60px]">
                      <Chk checked={!!fChecks[f.name]} onChange={() => toggleField(f.name)} />
                    </div>
                    <div className="bg-[rgba(25,25,25,0.05)] flex flex-col justify-center px-5 py-2.5 w-[300px] shrink-0 min-h-[60px]">
                      <span className="text-base text-[#191919] leading-5">{f.name}</span>
                      <span className="text-sm text-[#676767] leading-[18px]">{f.type}</span>
                    </div>
                    <div className="bg-[rgba(25,25,25,0.05)] flex-1 flex items-center px-5 py-2.5 min-h-[60px]">
                      <span className="text-base text-[#191919] leading-5">{f.description || ''}</span>
                    </div>
                  </div>
                ))}
              </div>
            </>)}
          </div>



          {/* Other tables */}
          <h2 className="text-xl font-medium text-[#191919] leading-6 mt-4">Другие таблицы сервиса</h2>

          <div className="relative">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="absolute left-4 top-1/2 -translate-y-1/2 text-[#949494]">
              <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="1.5"/>
              <path d="M14 14L18 18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
            <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Поиск"
              className="w-full bg-white rounded-[14px] shadow-[0px_4px_8px_rgba(0,0,0,0.05)] pl-12 pr-5 py-4 text-base text-[#191919] placeholder:text-[#949494] outline-none" />
          </div>

          <div className="flex flex-col gap-3">
            {filtered.map(t => (
              <div key={t.id} className="bg-white rounded-[20px] shadow-[0px_4px_8px_rgba(0,0,0,0.05)] px-5 py-3.5 flex items-center justify-between">
                <span className="text-lg font-medium text-[#191919] leading-[22px]">{t.name}</span>
                <Toggle checked={!!oToggles[t.id]} onChange={() => setOToggles(p => ({...p, [t.id]: !p[t.id]}))} />
              </div>
            ))}
          </div>

          <div className="h-20" />
        </div>
      </div>

      {/* Footer */}
      <div className="sticky bottom-0 bg-white border-t border-[rgba(25,25,25,0.08)] py-4 px-5 z-10">
        <div className="max-w-[900px] mx-auto flex items-center gap-4 justify-center">
          <button type="button" onClick={() => navigate(-1)}
            className="flex-1 max-w-[240px] h-12 rounded-xl border border-[rgba(25,25,25,0.15)] text-base font-medium text-[#191919] hover:bg-[#f5f5f5] transition-colors">
            Отменить
          </button>
          <button type="button" onClick={() => { navigate('/uploads'); }}
            className="flex-1 max-w-[240px] h-12 rounded-xl bg-[#835de1] text-white text-base font-medium hover:bg-[#7249d1] transition-colors">
            Продолжить
          </button>
        </div>
      </div>
    </div>
  );
}
