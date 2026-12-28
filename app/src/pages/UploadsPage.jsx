import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBiApiMethods } from '../data/BiApiMethodsContext';
import { useRequests } from '../data/RequestsContext';

const methodStatusStyles = {
  'Одобрен': { color: '#5cad9a', borderColor: '#5cad9a' },
  'На проверке': { color: '#949494', borderColor: '#949494' },
  'Отклонён': { color: '#d84d4d', borderColor: '#d84d4d' },
};

const uploadStatusStyles = {
  'Успешно': { color: '#5cad9a', borderColor: '#5cad9a' },
  'Загружается': { color: '#835de1', borderColor: '#835de1' },
  'Ошибка': { color: '#d84d4d', borderColor: '#d84d4d' },
  'Ожидание': { color: '#949494', borderColor: '#949494' },
};

const calcStatusStyles = {
  'Завершён': { color: '#5cad9a', borderColor: '#5cad9a' },
  'В процессе': { color: '#835de1', borderColor: '#835de1' },
  'Ошибка': { color: '#d84d4d', borderColor: '#d84d4d' },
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
  current: { name: 'Дежур Мажорный', daysLeft: 3, avatars: ['#F2C94C', '#7AC6B2'] },
};


function CheckCircleIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
      <path d="M12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2ZM16.7071 10.7071L11.7071 15.7071C11.3166 16.0976 10.6834 16.0976 10.2929 15.7071L7.29289 12.7071C6.90237 12.3166 6.90237 11.6834 7.29289 11.2929C7.68342 10.9024 8.31658 10.9024 8.70711 11.2929L11 13.5858L15.2929 9.29289C15.6834 8.90237 16.3166 8.90237 16.7071 9.29289C17.0976 9.68342 17.0976 10.3166 16.7071 10.7071Z" fill="white" fillOpacity="0.5"/>
    </svg>
  );
}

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
      <div className="flex-1 flex gap-4 mt-6 overflow-hidden">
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
  return (
    <div className="flex items-center gap-3 mt-6 px-5 py-3 bg-white rounded-xl shadow-[0px_4px_8px_rgba(0,0,0,0.05)] max-w-[555px]">
      <div className="flex items-center -space-x-2.5">
        {duty.current.avatars.map((color, i) => (
          <div key={i} className="w-10 h-10 shrink-0 relative" style={{ zIndex: duty.current.avatars.length - i }}>
            <svg width="40" height="40" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
              <path d="M20 0C33.6364 0 40 6.36364 40 20C40 33.6364 33.6364 40 20 40C6.36364 40 0 33.6364 0 20C0 6.36364 6.36364 0 20 0Z" fill={color} opacity={i === 0 ? 0.3 : 1} />
            </svg>
            <CheckCircleIcon />
          </div>
        ))}
      </div>
      <div className="flex-1 flex flex-col gap-0.5 min-w-0">
        <span className="text-sm text-[#676767] leading-[18px] tracking-[0.14px]">Текущий дежурный</span>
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
              style={{ flex: key === 'requests' ? '0 0 auto' : '1 1 0%', maxWidth: key === 'requests' ? 362 : 555 }}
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
        <span className="text-sm text-[#676767] leading-[18px] tracking-[0.14px]">Статус</span>
      </div>
      <div className="h-px bg-[rgba(25,25,25,0.1)]" />
      <div className="flex-1 overflow-y-auto">
        {topMethods.map((m) => {
          const st = methodStatusStyles[m.status] || methodStatusStyles['На проверке'];
          return (
            <div key={m.id} onClick={() => navigate(`/api/${m.id}`)}
              className="flex items-center gap-3 px-3.5 py-2.5 hover:bg-[rgba(25,25,25,0.02)] cursor-pointer transition-colors">
              <div className="w-10 h-10 shrink-0 relative">
                <svg width="40" height="40" viewBox="0 0 40 40"><path d="M20 0C33.6364 0 40 6.36364 40 20C40 33.6364 33.6364 40 20 40C6.36364 40 0 33.6364 0 20C0 6.36364 6.36364 0 20 0Z" fill={m.avatarColor}/></svg>
                <CheckCircleIcon />
              </div>
              <div className="flex-1 flex flex-col gap-0.5 min-w-0">
                <span className="text-base font-medium text-[#191919] leading-5 tracking-[0.16px] truncate">{m.name}</span>
                <span className="text-sm text-[#676767] leading-[18px] tracking-[0.14px] truncate">{m.description}</span>
              </div>
              <span className="inline-flex items-center px-2 h-6 rounded-md text-sm font-medium leading-[18px] border whitespace-nowrap shrink-0"
                style={{ color: st.color, borderColor: st.borderColor }}>{m.status}</span>
            </div>);
        })}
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
      <div className="flex-1 overflow-y-auto">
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
              <span className="inline-flex items-center px-2 h-6 rounded-md text-sm font-medium leading-[18px] border whitespace-nowrap shrink-0"
                style={{ color: st.color, borderColor: st.borderColor }}>{u.status}</span>
            </div>);
        })}
      </div>
    </>
  );
}

function RequestsCard() {
  const navigate = useNavigate();
  const { requests } = useRequests();

  const statusMap = {
    pending:  { label: 'Ожидает',    bg: '#FFF3DC', color: '#E8A530' },
    assigned: { label: 'Назначена',  bg: '#EDE5FB', color: '#835de1' },
    rejected: { label: 'Отклонена',  bg: '#f98e88', color: '#ffffff' },
    done:     { label: 'Выполнена',  bg: '#ddf8ef', color: '#5cad9a' },
  };

  return (
    <>
      <div className="flex items-center px-3.5 py-2 gap-2.5 cursor-grab active:cursor-grabbing">
        <LinesVerticalIcon />
        <span className="flex-1 text-base font-medium text-[#191919] leading-5 tracking-[0.16px]">Заявки</span>
      </div>
      <div className="h-px bg-[rgba(25,25,25,0.1)]" />
      {requests.length === 0 ? (
        <div className="flex-1 flex items-center justify-center px-5 py-6">
          <span className="text-sm text-[#676767] leading-[18px] tracking-[0.14px] text-center">Сейчас активных заявок нет</span>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto">
          {requests.map((r) => {
            const st = statusMap[r.status] || statusMap.pending;
            const tableName = r.tables?.[0]?.name || '—';
            return (
              <div key={r.id} onClick={() => navigate(`/uploads/request/${r.id}`)}
                className="flex items-center gap-3 px-3.5 py-2.5 hover:bg-[rgba(25,25,25,0.02)] cursor-pointer transition-colors">
                <div className="w-10 h-10 shrink-0 rounded-lg bg-[rgba(232,165,48,0.1)] flex items-center justify-center">
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M4 4H16V13H10L7 16V13H4V4Z" stroke="#E8A530" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M7 8H13M7 10.5H11" stroke="#E8A530" strokeWidth="1.3" strokeLinecap="round"/>
                  </svg>
                </div>
                <div className="flex-1 flex flex-col gap-0.5 min-w-0">
                  <span className="text-base font-medium text-[#191919] leading-5 tracking-[0.16px] truncate">{r.id}</span>
                  <span className="text-sm text-[#676767] leading-[18px] tracking-[0.14px] truncate">{tableName} · {r.createdAt}</span>
                </div>
                <span className="inline-flex items-center px-2 h-6 rounded-md text-[13px] font-medium leading-[18px] tracking-[0.14px] whitespace-nowrap shrink-0"
                  style={{ backgroundColor: st.bg, color: st.color }}>{st.label}</span>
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
                <span className="inline-flex items-center px-2 h-6 rounded-md text-sm font-medium leading-[18px] border whitespace-nowrap"
                  style={{ color: st.color, borderColor: st.borderColor }}>{u.status}</span>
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
                <span className="inline-flex items-center px-2 h-6 rounded-md text-sm font-medium leading-[18px] border whitespace-nowrap"
                  style={{ color: st.color, borderColor: st.borderColor }}>{c.status}</span>
              </div>
            </div>);
        })}
      </div>
    </div>
  );
}


