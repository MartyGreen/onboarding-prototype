import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBiApiMethods } from '../data/BiApiMethodsContext';
import { useRequests } from '../data/RequestsContext';


const uploadStatusStyles = {
  'Успешно': { bg: '#ddf8ef', color: '#5cad9a' },
  'Загружается': { bg: '#EDE5FB', color: '#835de1' },
  'Ошибка': { bg: '#f98e88', color: '#ffffff' },
  'Ожидание': { bg: '#e1e1e1', color: '#676767' },
};

const calcStatusStyles = {
  'Завершён': { bg: '#ddf8ef', color: '#5cad9a' },
  'В процессе': { bg: '#EDE5FB', color: '#835de1' },
  'Ошибка': { bg: '#f98e88', color: '#ffffff' },
};

const mockUploads = [
  { id: 1, name: 'salary_payments_q4.csv', size: '14.2 MB', date: '10 мин назад', author: 'zhenikhov', status: 'Успешно' },
  { id: 2, name: 'client_transactions_nov.parquet', size: '248 MB', date: '25 мин назад', author: 'sokol', status: 'Загружается' },
  { id: 3, name: 'acquiring_terminals_dump.sql', size: '1.8 GB', date: '1 час назад', author: 'ivanov', status: 'Ошибка' },
  { id: 4, name: 'dwh_access_log_2026.csv', size: '58 MB', date: '3 часа назад', author: 'petrov', status: 'Успешно' },
  { id: 5, name: 'flex_permissions_changelog.json', size: '3.4 MB', date: '5 часов назад', author: 'sidorova', status: 'Успешно' },
  { id: 6, name: 'phone_auth_logs_backup.tar.gz', size: '512 MB', date: 'вчера', author: 'kuznetsov', status: 'Ожидание' },
];

const mockCalculations = [
  { id: 1, name: 'Расчёт зарплатного проекта Q4', date: '2 часа назад', author: 'zhenikhov', status: 'Завершён' },
  { id: 2, name: 'Агрегация по терминалам', date: '5 часов назад', author: 'ivanov', status: 'В процессе' },
  { id: 3, name: 'Перерасчёт лимитов', date: 'вчера', author: 'sokol', status: 'Завершён' },
];

const mockDuty = {
  current: { name: 'Дежур Мажорный', daysLeft: 3, avatar: 'avatar-boy.jpg' },
  next: { name: 'Алексей Петров', avatar: 'avatar-boy-2.jpg' },
};



function UploadArrowIcon({ color = '#676767' }) {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M10 2v12M10 2l4 4M10 2L6 6M3 14v2a2 2 0 002 2h10a2 2 0 002-2v-2" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="2" y="4" width="16" height="14" rx="2" stroke="#676767" strokeWidth="1.4" />
      <path d="M2 8h16" stroke="#676767" strokeWidth="1.4" />
      <path d="M6 2v4M14 2v4" stroke="#676767" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

function LinesVerticalIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M7 4v12M13 4v12" stroke="#c8c8c8" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

function ShareIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="15" cy="4" r="2.5" stroke="#676767" strokeWidth="1.4" />
      <circle cx="5" cy="10" r="2.5" stroke="#676767" strokeWidth="1.4" />
      <circle cx="15" cy="16" r="2.5" stroke="#676767" strokeWidth="1.4" />
      <line x1="7.3" y1="8.9" x2="12.7" y2="5.1" stroke="#676767" strokeWidth="1.3" />
      <line x1="7.3" y1="11.1" x2="12.7" y2="14.9" stroke="#676767" strokeWidth="1.3" />
    </svg>
  );
}

const baseTabs = [
  { id: 'uploads', label: 'Загрузки' },
  { id: 'calculations', label: 'Расчёты' },
  { id: 'duty', label: 'Дежурство' },
];

export default function UploadsPage() {
  const navigate = useNavigate();
  const { methods } = useBiApiMethods();
  const { requests } = useRequests();
  const [activeTab, setActiveTab] = useState('duty');
  const [cardOrder, setCardOrder] = useState(['methods', 'uploads', 'requests']);
  const [dragIdx, setDragIdx] = useState(null);
  const [dropIndicator, setDropIndicator] = useState(null); // { idx, side: 'left'|'right' }
  const topMethods = useMemo(() => methods.slice(0, 5), [methods]);

  const tabs = useMemo(() => baseTabs.map(t =>
    t.id === 'duty' && requests.length > 0
      ? { ...t, badge: requests.length }
      : t
  ), [requests.length]);

  const handleDragStart = (e, idx) => {
    setDragIdx(idx);
    e.dataTransfer.effectAllowed = 'move';
  };
  const handleDragOver = (e, idx) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragIdx == null || dragIdx === idx) { setDropIndicator(null); return; }
    const rect = e.currentTarget.getBoundingClientRect();
    const midX = rect.left + rect.width / 2;
    const side = e.clientX < midX ? 'left' : 'right';
    setDropIndicator({ idx, side });
  };
  const handleDrop = (idx) => {
    if (dragIdx == null || dragIdx === idx) { setDragIdx(null); setDropIndicator(null); return; }
    const side = dropIndicator?.side || 'right';
    const next = [...cardOrder];
    const [moved] = next.splice(dragIdx, 1);
    let targetIdx = idx > dragIdx ? idx - 1 : idx;
    if (side === 'right') targetIdx += 1;
    next.splice(targetIdx, 0, moved);
    setCardOrder(next);
    setDragIdx(null);
    setDropIndicator(null);
  };
  const handleDragEnd = () => { setDragIdx(null); setDropIndicator(null); };

  return (
    <div className="flex-1 flex flex-col pt-5 px-6 pb-5 overflow-hidden bg-[#f9f9f9]">
      {/* Title */}
      <h1 className="text-[30px] font-semibold text-[#191919] leading-9 tracking-[-0.3px] m-0">
        Панель управления
      </h1>

      {/* Chip Tabs */}
      <div className="flex items-center gap-2 mt-4">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 h-10 px-4 rounded-xl text-base font-medium leading-5 tracking-[0.16px] transition-all cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'bg-transparent border-[1.6px] border-[#191919]'
                  : 'bg-[rgba(25,25,25,0.05)] border-[1.6px] border-transparent hover:bg-[rgba(25,25,25,0.1)]'
              }`}
              style={{ color: '#191919' }}
            >
              {tab.label}
              {tab.badge != null && (
                <span className="inline-flex items-center justify-center min-w-[16px] h-4 px-1 rounded-full bg-[#aeaeae] text-white text-xs font-semibold leading-[15px] tracking-[0.12px]">
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Duty card */}
      {activeTab === 'duty' && (
        <DutyCard duty={mockDuty} />
      )}

      {/* Content */}
      <div className="flex-1 flex gap-4 mt-6 overflow-y-auto items-start">
        {activeTab === 'duty' && (
          <DutyDashboard topMethods={topMethods} navigate={navigate}
            cardOrder={cardOrder} dragIdx={dragIdx} dropIndicator={dropIndicator}
            onDragStart={handleDragStart} onDragOver={handleDragOver}
            onDrop={handleDrop} onDragEnd={handleDragEnd} />
        )}
        {activeTab === 'uploads' && <UploadsTable />}
        {activeTab === 'calculations' && <CalculationsTable />}
      </div>
    </div>
  );
}



function DutyCard({ duty }) {
  const basePath = import.meta.env.BASE_URL;
  return (
    <div className="flex items-center gap-3 mt-6 px-5 py-3 bg-white rounded-xl shadow-[0px_4px_8px_rgba(0,0,0,0.05)] max-w-[500px]">
      <div className="flex items-center -space-x-2.5 shrink-0">
        <div className="relative group z-[1]">
          <img
            src={`${basePath}assets/${duty.next.avatar}`}
            alt={duty.next.name}
            className="w-10 h-10 rounded-full object-cover opacity-50 cursor-pointer"
          />
          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2.5 py-1.5 bg-[#191919] text-white text-xs rounded-lg whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity">
            {duty.next.name}
          </div>
        </div>
        <img
          src={`${basePath}assets/${duty.current.avatar}`}
          alt={duty.current.name}
          className="w-10 h-10 rounded-full object-cover relative z-[2]"
        />
      </div>
      <div className="flex-1 flex flex-col gap-0.5 min-w-0">
        <span className="text-sm text-[#676767] leading-[18px] tracking-[0.14px]">Дежурный</span>
        <span className="text-base font-medium text-[#191919] leading-5 tracking-[0.16px]">{duty.current.name}</span>
      </div>
      <div className="flex items-center gap-3 shrink-0">
        <span className="text-base text-[#191919] leading-5 tracking-[0.16px] whitespace-nowrap">Еще {duty.current.daysLeft} дня</span>
        <CalendarIcon />
      </div>
    </div>
  );
}


function DutyDashboard({ topMethods, navigate, cardOrder, dragIdx, dropIndicator, onDragStart, onDragOver, onDrop, onDragEnd }) {
  const cardMap = {
    methods: <MethodsCard topMethods={topMethods} navigate={navigate} />,
    uploads: <UploadsCard />,
    requests: <RequestsCard />,
  };

  const DropLine = () => (
    <div className="flex flex-col items-center justify-center self-stretch py-4 shrink-0" style={{ width: 20 }}>
      <div className="w-3 h-3 rounded-full bg-[#835de1]" />
      <div className="flex-1 w-[3px] bg-[#835de1] rounded-full" />
      <div className="w-3 h-3 rounded-full bg-[#835de1]" />
    </div>
  );

  return (
    <>
      {cardOrder.map((key, idx) => {
        const isDragging = dragIdx === idx;
        const showLineBefore = dropIndicator && dropIndicator.idx === idx && dropIndicator.side === 'left' && dragIdx !== idx;
        const showLineAfter = dropIndicator && dropIndicator.idx === idx && dropIndicator.side === 'right' && dragIdx !== idx;
        return (
          <React.Fragment key={key}>
            {showLineBefore && <DropLine />}
            <div
              draggable
              onDragStart={(e) => onDragStart(e, idx)}
              onDragOver={(e) => onDragOver(e, idx)}
              onDrop={() => onDrop(idx)}
              onDragEnd={onDragEnd}
              onDragLeave={() => {}}
              className={`flex flex-col rounded-xl overflow-hidden min-w-0 transition-all duration-200 ${
                isDragging
                  ? 'opacity-30 scale-[0.97] border-2 border-dashed border-[#c4b5e3] bg-[#f5f0ff] shadow-none'
                  : 'bg-white shadow-[0px_4px_16px_rgba(0,0,0,0.05)]'
              }`}
              style={{ flex: '1 1 0%', maxWidth: 500 }}
            >
              {!isDragging && cardMap[key]}
            </div>
            {showLineAfter && <DropLine />}
          </React.Fragment>
        );
      })}
    </>
  );
}
function MethodsCard({ topMethods, navigate }) {
  return (
    <>
      <div className="flex items-center px-3.5 py-2 gap-2.5 cursor-grab active:cursor-grabbing">
        <LinesVerticalIcon />
        <span className="flex-1 text-base font-medium text-[#191919] leading-5 tracking-[0.16px]">Методы API</span>
        <span className="text-sm text-[#676767] leading-[18px] tracking-[0.14px]">Ожидание</span>
      </div>
      <div className="h-px bg-[rgba(25,25,25,0.1)]" />
      <div>
        {topMethods.map((m) => (
          <div key={m.id} onClick={() => navigate(`/api/${m.id}`)}
            className="flex items-center gap-3 px-3.5 py-2.5 hover:bg-[rgba(25,25,25,0.02)] cursor-pointer transition-colors">
            <div className="w-10 h-10 shrink-0 rounded-lg bg-[rgba(25,25,25,0.05)] flex items-center justify-center">
              <UploadArrowIcon color="#676767" />
            </div>
            <div className="flex-1 flex flex-col gap-0.5 min-w-0">
              <span className="text-base font-medium text-[#191919] leading-5 tracking-[0.16px] truncate">{m.name}</span>
              <span className="text-sm text-[#676767] leading-[18px] tracking-[0.14px] truncate">{m.description}</span>
            </div>
            <span className="text-sm text-[#191919] leading-[18px] tracking-[0.14px] whitespace-nowrap shrink-0">{m.version || '00.09.07'}</span>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="shrink-0">
              <path d="M6 4L10 8L6 12" stroke="#c8c8c8" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
        ))}
      </div>
    </>
  );
}

function UploadsCard() {
  return (
    <>
      <div className="flex items-center px-3.5 py-2 gap-2.5 cursor-grab active:cursor-grabbing">
        <LinesVerticalIcon />
        <span className="flex-1 text-base font-medium text-[#191919] leading-5 tracking-[0.16px]">Загрузки</span>
        <span className="text-sm text-[#676767] leading-[18px] tracking-[0.14px]">Статус</span>
      </div>
      <div className="h-px bg-[rgba(25,25,25,0.1)]" />
      <div>
        {mockUploads.slice(0, 5).map((u) => {
          const st = uploadStatusStyles[u.status] || uploadStatusStyles['Ожидание'];
          return (
            <div key={u.id} className="flex items-center gap-3 px-3.5 py-2.5 hover:bg-[rgba(25,25,25,0.02)] cursor-pointer transition-colors">
              <div className="w-10 h-10 shrink-0 rounded-lg bg-[rgba(131,93,225,0.08)] flex items-center justify-center">
                <UploadArrowIcon color="#835de1" />
              </div>
              <div className="flex-1 flex flex-col gap-0.5 min-w-0">
                <span className="text-base font-medium text-[#191919] leading-5 tracking-[0.16px] truncate">{u.name}</span>
                <span className="text-sm text-[#676767] leading-[18px] tracking-[0.14px] truncate">{u.size} · {u.date}</span>
              </div>
              <span className="inline-flex items-center px-2 h-6 rounded-md text-[13px] font-medium leading-[18px] tracking-[0.14px] whitespace-nowrap shrink-0"
                style={{ backgroundColor: st.bg, color: st.color }}>{u.status}</span>
            </div>);
        })}
      </div>
    </>
  );
}

function RequestsCard() {
  const navigate = useNavigate();
  const { requests } = useRequests();
  const activeRequests = requests.filter(r => r.status !== 'rejected' && r.status !== 'done');

  return (
    <>
      <div className="flex items-center px-3.5 py-2 gap-2.5 cursor-grab active:cursor-grabbing">
        <LinesVerticalIcon />
        <span className="flex-1 text-base font-medium text-[#191919] leading-5 tracking-[0.16px]">Запросы на затягивание</span>
        <span className="text-sm text-[#676767] leading-[18px] tracking-[0.14px]">Ожидание</span>
      </div>
      <div className="h-px bg-[rgba(25,25,25,0.1)]" />
      {activeRequests.length === 0 ? (
        <div className="flex-1 flex items-center justify-center px-5 py-6">
          <span className="text-sm text-[#676767] leading-[18px] tracking-[0.14px] text-center">Сейчас активных заявок нет</span>
        </div>
      ) : (
        <div>
          {activeRequests.map((r) => {
            const tableCount = r.tables?.length || 0;
            return (
              <div key={r.id} onClick={() => navigate(`/uploads/request/${r.id}`)}
                className="flex items-center gap-3 px-3.5 py-3 hover:bg-[rgba(25,25,25,0.02)] cursor-pointer transition-colors">
                <div className="flex-1 flex flex-col gap-0.5 min-w-0">
                  <span className="text-base font-medium text-[#191919] leading-5 tracking-[0.16px] truncate">{r.id}</span>
                  <span className="text-sm text-[#676767] leading-[18px] tracking-[0.14px]">{tableCount} {tableCount === 1 ? 'таблица' : tableCount < 5 ? 'таблицы' : 'таблиц'}</span>
                </div>
                <span className="text-sm text-[#191919] leading-[18px] tracking-[0.14px] whitespace-nowrap shrink-0">{r.createdAt || '2 месяца, 22 дня'}</span>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}


function UploadsTable() {
  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="flex items-center px-5 py-2 pr-16">
        <div className="w-[400px]"><span className="text-sm text-[#676767] leading-[18px] tracking-[0.14px]">Файл</span></div>
        <div className="w-[140px]"><span className="text-sm text-[#676767] leading-[18px] tracking-[0.14px]">Размер</span></div>
        <div className="flex-1"><span className="text-sm text-[#676767] leading-[18px] tracking-[0.14px]">Загрузил</span></div>
        <div className="w-[140px]"><span className="text-sm text-[#676767] leading-[18px] tracking-[0.14px]">Когда</span></div>
        <div className="w-[120px]"><span className="text-sm text-[#676767] leading-[18px] tracking-[0.14px]">Статус</span></div>
      </div>
      <div className="h-px bg-[rgba(25,25,25,0.1)]" />
      <div className="flex-1 overflow-y-auto py-2">
        {mockUploads.map((u) => {
          const st = uploadStatusStyles[u.status] || uploadStatusStyles['Ожидание'];
          return (
            <div key={u.id} className="flex items-center gap-5 h-16 px-5 hover:bg-[rgba(25,25,25,0.02)] cursor-pointer transition-colors">
              <div className="w-[400px] flex items-center gap-3">
                <div className="w-10 h-10 shrink-0 rounded-lg bg-[rgba(131,93,225,0.08)] flex items-center justify-center">
                  <UploadArrowIcon color="#835de1" />
                </div>
                <span className="text-base font-medium text-[#191919] leading-5 tracking-[0.16px] truncate">{u.name}</span>
              </div>
              <div className="w-[140px]"><span className="text-sm text-[#676767] leading-[18px] tracking-[0.14px]">{u.size}</span></div>
              <div className="flex-1"><span className="text-base font-medium text-[#676767] leading-5 tracking-[0.16px]">{u.author}</span></div>
              <div className="w-[140px]"><span className="text-sm text-[#676767] leading-[18px] tracking-[0.14px]">{u.date}</span></div>
              <div className="w-[120px]">
                <span className="inline-flex items-center px-2 h-6 rounded-md text-[13px] font-medium leading-[18px] tracking-[0.14px] whitespace-nowrap"
                  style={{ backgroundColor: st.bg, color: st.color }}>{u.status}</span>
              </div>
            </div>);
        })}
      </div>
    </div>
  );
}


function CalculationsTable() {
  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="flex items-center px-5 py-2 pr-16">
        <div className="w-[500px]"><span className="text-sm text-[#676767] leading-[18px] tracking-[0.14px]">Название</span></div>
        <div className="flex-1"><span className="text-sm text-[#676767] leading-[18px] tracking-[0.14px]">Запустил</span></div>
        <div className="w-[160px]"><span className="text-sm text-[#676767] leading-[18px] tracking-[0.14px]">Когда</span></div>
        <div className="w-[120px]"><span className="text-sm text-[#676767] leading-[18px] tracking-[0.14px]">Статус</span></div>
      </div>
      <div className="h-px bg-[rgba(25,25,25,0.1)]" />
      <div className="flex-1 overflow-y-auto py-2">
        {mockCalculations.map((c) => {
          const st = calcStatusStyles[c.status] || calcStatusStyles['Завершён'];
          return (
            <div key={c.id} className="flex items-center gap-5 h-16 px-5 hover:bg-[rgba(25,25,25,0.02)] cursor-pointer transition-colors">
              <div className="w-[500px] flex items-center gap-3">
                <div className="w-10 h-10 shrink-0 rounded-lg bg-[rgba(131,93,225,0.08)] flex items-center justify-center">
                  <ShareIcon />
                </div>
                <span className="text-base font-medium text-[#191919] leading-5 tracking-[0.16px] truncate">{c.name}</span>
              </div>
              <div className="flex-1"><span className="text-base font-medium text-[#676767] leading-5 tracking-[0.16px]">{c.author}</span></div>
              <div className="w-[160px]"><span className="text-sm text-[#676767] leading-[18px] tracking-[0.14px]">{c.date}</span></div>
              <div className="w-[120px]">
                <span className="inline-flex items-center px-2 h-6 rounded-md text-[13px] font-medium leading-[18px] tracking-[0.14px] whitespace-nowrap"
                  style={{ backgroundColor: st.bg, color: st.color }}>{c.status}</span>
              </div>
            </div>);
        })}
      </div>
    </div>
  );
}


