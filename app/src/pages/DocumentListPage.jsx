import React, { useState, useMemo, useRef, useEffect, useLayoutEffect } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useDocuments } from '../data/DocumentsContext';

// Иконки аватаров по статусам из Figma

// Черновик — Stroked 2px/Pencil
function PencilIcon({ color = '#676767' }) {
  return (
    <svg width="20" height="20" viewBox="0 0 20.1717 20.1709" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M11.8783 0.878373C13.0499 -0.292735 14.95 -0.292847 16.1215 0.878373L19.2934 4.04927C20.4646 5.22072 20.4644 7.1209 19.2934 8.29244L9.70742 17.8784C9.57939 18.0063 9.41816 18.0971 9.24258 18.1411L1.24258 20.1411C0.902115 20.2261 0.541675 20.1263 0.293361 19.8784C0.0452224 19.6301 -0.055335 19.2688 0.0296889 18.9282L2.02969 10.9282C2.07369 10.7527 2.16546 10.5913 2.29336 10.4633L11.8783 0.878373ZM3.90274 11.6821L2.37442 17.7963L8.48867 16.268L14.5863 10.1704L10.0004 5.5854L3.90274 11.6821ZM14.7074 2.29244C14.317 1.90228 13.6838 1.90242 13.2934 2.29244L11.4145 4.17037L16.0004 8.7563L17.8783 6.87837C18.2684 6.48786 18.2686 5.85374 17.8783 5.46333L14.7074 2.29244Z" fill={color}/>
    </svg>
  );
}

// Нужны правки — Stroked 2px/Document List Acs Cross
function DocCrossIcon({ color = '#d84d4d' }) {
  return (
    <svg width="19" height="21" viewBox="0 0 19.0004 21.0004" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M17.2793 14.3066C17.6623 13.9089 18.2955 13.8965 18.6934 14.2793C19.0911 14.6623 19.1034 15.2955 18.7207 15.6934L16.9326 17.5498L18.7012 19.2861C19.0952 19.6731 19.1009 20.3072 18.7139 20.7012C18.3269 21.0952 17.6928 21.1009 17.2988 20.7139L15.5176 18.9639L13.6934 20.7207C13.2954 21.1036 12.6622 21.0913 12.2793 20.6934C11.8965 20.2954 11.9087 19.6622 12.3066 19.2793L14.1035 17.5488L12.2871 15.7012C11.9001 15.3074 11.9052 14.6743 12.2988 14.2871C12.6926 13.9001 13.3257 13.9052 13.7129 14.2988L15.5176 16.1348L17.2793 14.3066ZM15 0C16.6569 0 18 1.34315 18 3V9C18 9.55228 17.5523 10 17 10C16.4477 10 16 9.55228 16 9V3C16 2.44772 15.5523 2 15 2H3C2.44772 2 2 2.44772 2 3V17C2 17.5523 2.44772 18 3 18H8C8.55228 18 9 18.4477 9 19C9 19.5523 8.55228 20 8 20H3C1.34315 20 8.05319e-09 18.6569 0 17V3C0 1.34315 1.34315 0 3 0H15ZM8 13C8.55228 13 9 13.4477 9 14C9 14.5523 8.55228 15 8 15H6C5.44772 15 5 14.5523 5 14C5 13.4477 5.44772 13 6 13H8ZM12 9C12.5523 9 13 9.44772 13 10C13 10.5523 12.5523 11 12 11H6C5.44772 11 5 10.5523 5 10C5 9.44772 5.44772 9 6 9H12ZM12 5C12.5523 5 13 5.44772 13 6C13 6.55228 12.5523 7 12 7H6C5.44772 7 5 6.55228 5 6C5 5.44772 5.44772 5 6 5H12Z" fill={color}/>
    </svg>
  );
}

// Активен — Stroked 2px/Document List Acs Checkmark
function DocCheckIcon({ color = '#5cad9a' }) {
  return (
    <svg width="19" height="20" viewBox="0 0 18.9999 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M15 0C16.6569 0 18 1.34315 18 3V9C18 9.55228 17.5523 10 17 10C16.4477 10 16 9.55228 16 9V3C16 2.44772 15.5523 2 15 2H3C2.44772 2 2 2.44772 2 3V17C2 17.5523 2.44772 18 3 18H8C8.55228 18 9 18.4477 9 19C9 19.5523 8.55228 20 8 20H3C1.34315 20 8.05319e-09 18.6569 0 17V3C0 1.34315 1.34315 0 3 0H15ZM17.293 14.293C17.6835 13.9024 18.3165 13.9024 18.707 14.293C19.0976 14.6835 19.0976 15.3165 18.707 15.707L14.707 19.707C14.3165 20.0976 13.6835 20.0976 13.293 19.707L11.293 17.707C10.9024 17.3165 10.9024 16.6835 11.293 16.293C11.6835 15.9024 12.3165 15.9024 12.707 16.293L14 17.5859L17.293 14.293ZM8 13C8.55228 13 9 13.4477 9 14C9 14.5523 8.55228 15 8 15H6C5.44772 15 5 14.5523 5 14C5 13.4477 5.44772 13 6 13H8ZM12 9C12.5523 9 13 9.44772 13 10C13 10.5523 12.5523 11 12 11H6C5.44772 11 5 10.5523 5 10C5 9.44772 5.44772 9 6 9H12ZM12 5C12.5523 5 13 5.44772 13 6C13 6.55228 12.5523 7 12 7H6C5.44772 7 5 6.55228 5 6C5 5.44772 5.44772 5 6 5H12Z" fill={color}/>
    </svg>
  );
}

// Маппинг: статус → { bgColor, Icon }
const statusAvatars = {
  'Черновик': { bgColor: '#eeeeee', iconColor: '#c8c8c8', Icon: PencilIcon },
  'Нужны правки': { bgColor: '#f9ebea', iconColor: '#d84d4d', Icon: DocCrossIcon },
  'Активен': { bgColor: '#eeeeee', iconColor: '#676767', Icon: DocCheckIcon },
  'Актуально': { bgColor: '#eeeeee', iconColor: '#676767', Icon: DocCheckIcon },
};

// Иконка базы данных
function DatabaseIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" className="shrink-0">
      <ellipse cx="10" cy="5" rx="7" ry="2.5" stroke="#835de1" strokeWidth="1.4" fill="none" />
      <path d="M3 5v4c0 1.38 3.13 2.5 7 2.5s7-1.12 7-2.5V5" stroke="#835de1" strokeWidth="1.4" />
      <path d="M3 9v4c0 1.38 3.13 2.5 7 2.5s7-1.12 7-2.5V9" stroke="#835de1" strokeWidth="1.4" />
    </svg>
  );
}

// Подсветка совпадений поиска (оранжевый #F5A623)
function HighlightText({ text, highlight }) {
  if (!highlight || !highlight.trim()) return <>{text}</>;
  const escaped = highlight.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const parts = text.split(new RegExp(`(${escaped})`, 'gi'));
  return (
    <>
      {parts.map((part, i) =>
        part.toLowerCase() === highlight.toLowerCase()
          ? <mark key={i} style={{ background: '#fde68a', color: 'inherit', borderRadius: '2px', padding: '0 1px' }}>{part}</mark>
          : part
      )}
    </>
  );
}

// Теги в строке документа — показываем столько, сколько влезает по ширине
function DocumentRowTags({ tags, selectedTags, onTagClick, onExpandChange }) {
  const [expanded, setExpanded] = useState(false);
  const [visibleCount, setVisibleCount] = useState(tags?.length || 0);
  const containerRef = useRef(null);
  const measureRef = useRef(null);

  useEffect(() => {
    onExpandChange?.(expanded);
  }, [expanded]);

  useLayoutEffect(() => {
    if (expanded || !containerRef.current || !tags || tags.length === 0) return;

    const container = containerRef.current;
    const items = container.querySelectorAll('[data-tag]');
    const containerWidth = container.offsetWidth;
    const gap = 6; // gap-1.5 = 6px
    const badgeReserve = 36; // ширина "+N" кнопки (~36px)

    let totalWidth = 0;
    let fitCount = 0;

    for (let i = 0; i < items.length; i++) {
      const itemWidth = items[i].scrollWidth;
      const nextWidth = totalWidth + itemWidth + (i > 0 ? gap : 0);

      // Проверяем: если не последний тег — нужно оставить место для "+N"
      const needsBadge = i < tags.length - 1;
      const limit = needsBadge ? containerWidth - badgeReserve - gap : containerWidth;

      if (nextWidth <= limit) {
        totalWidth = nextWidth;
        fitCount++;
      } else {
        break;
      }
    }

    setVisibleCount(Math.max(1, fitCount));
  }, [tags, expanded, selectedTags]);

  if (!tags || tags.length === 0) return null;

  // Выбранные теги — вперёд, остальные — после
  const sortedTags = [...tags].sort((a, b) => {
    const aSelected = selectedTags.includes(a) ? 0 : 1;
    const bSelected = selectedTags.includes(b) ? 0 : 1;
    return aSelected - bSelected;
  });

  const displayTags = expanded ? sortedTags : sortedTags.slice(0, visibleCount);
  const hiddenCount = sortedTags.length - visibleCount;

  return (
    <div ref={containerRef} className={`flex gap-1.5 justify-start w-full ${expanded ? 'flex-wrap items-start content-start' : 'flex-nowrap overflow-hidden items-center'}`}>
      {sortedTags.map((tag, i) => {
        const isActive = selectedTags.includes(tag);
        const isVisible = expanded || i < visibleCount;
        return (
          <button
            key={tag}
            data-tag
            className={`inline-flex items-center h-7 px-2.5 rounded-lg text-[13px] font-medium leading-[18px] border cursor-pointer transition-all whitespace-nowrap ${
              isActive
                ? 'bg-[rgba(131,93,225,0.08)] text-[var(--primitive-brand)] border-[rgba(131,93,225,0.3)]'
                : 'bg-white text-[var(--primitive-primary)] border-[#c8c8c8] hover:bg-[rgba(131,93,225,0.06)] hover:text-[var(--primitive-brand)] hover:border-[rgba(131,93,225,0.3)]'
            }`}
            style={!isVisible ? { position: 'absolute', visibility: 'hidden', pointerEvents: 'none' } : undefined}
            onClick={(e) => { e.stopPropagation(); onTagClick(tag); }}
            title={`Фильтровать по тегу «${tag}»`}
          >
            {tag}
          </button>
        );
      })}
      {!expanded && hiddenCount > 0 && (
        <button
          className="inline-flex items-center justify-center h-7 px-2.5 rounded-lg text-[13px] font-semibold leading-[18px] bg-white text-[var(--primitive-secondary)] border border-[#c8c8c8] cursor-pointer transition-all hover:bg-[rgba(131,93,225,0.06)] hover:text-[var(--primitive-brand)] hover:border-[rgba(131,93,225,0.3)] whitespace-nowrap"
          onClick={(e) => { e.stopPropagation(); setExpanded(true); }}
          title="Показать все теги"
        >
          +{hiddenCount}
        </button>
      )}
      {expanded && hiddenCount > 0 && (
        <button
          className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-white text-[var(--primitive-secondary)] border border-[#c8c8c8] cursor-pointer transition-all hover:bg-[rgba(220,53,69,0.08)] hover:text-[#dc3545]"
          onClick={(e) => { e.stopPropagation(); setExpanded(false); }}
          title="Свернуть теги"
        >
          <svg width="8" height="8" viewBox="0 0 12 12" fill="none">
            <path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        </button>
      )}
    </div>
  );
}

// Иконка схемы
function SchemaIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg" className="shrink-0">
      <path d="M2 5l6-3 6 3v8l-6 3-6-3V5z" stroke="#676767" strokeWidth="1.3" strokeLinejoin="round" fill="none" />
      <path d="M2 5l6 3 6-3M8 8v8" stroke="#676767" strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  );
}

export default function DocumentListPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { documents, toggleStarred, statusConfig, marksConfig } = useDocuments();
  const [showStarredOnly, setShowStarredOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Переключатель вида: список / дерево
  const [viewMode, setViewMode] = useState('list'); // 'list' | 'tree'
  const [expandedNodes, setExpandedNodes] = useState(new Set());

  // Фильтр по владельцу (кругу) — одиночный выбор
  const [selectedOwner, setSelectedOwner] = useState(null);
  const [ownerDropdownOpen, setOwnerDropdownOpen] = useState(false);
  const [ownerSearchQuery, setOwnerSearchQuery] = useState('');
  const ownerDropdownRef = useRef(null);

  // Фильтр по автору — одиночный выбор
  const [selectedAuthor, setSelectedAuthor] = useState(null);
  const [authorDropdownOpen, setAuthorDropdownOpen] = useState(false);
  const [authorSearchQuery, setAuthorSearchQuery] = useState('');
  const authorDropdownRef = useRef(null);

  // Фильтр по базе данных
  const [selectedDatabase, setSelectedDatabase] = useState(null);
  const [databaseDropdownOpen, setDatabaseDropdownOpen] = useState(false);
  const databaseDropdownRef = useRef(null);
  const databaseTriggerRef = useRef(null);
  const databasePortalRef = useRef(null);
  const [databaseDropdownPos, setDatabaseDropdownPos] = useState({ top: 0, left: 0 });

  // Фильтр по схеме
  const [selectedSchema, setSelectedSchema] = useState(null);
  const [schemaDropdownOpen, setSchemaDropdownOpen] = useState(false);
  const schemaDropdownRef = useRef(null);
  const schemaTriggerRef = useRef(null);
  const schemaPortalRef = useRef(null);
  const [schemaDropdownPos, setSchemaDropdownPos] = useState({ top: 0, left: 0 });

  // Фильтр по статусу
  const [selectedStatus, setSelectedStatus] = useState(null);
  const [statusDropdownOpen, setStatusDropdownOpen] = useState(false);
  const statusDropdownRef = useRef(null);
  const statusTriggerRef = useRef(null);
  const statusPortalRef = useRef(null);
  const [statusDropdownPos, setStatusDropdownPos] = useState({ top: 0, left: 0 });

  // Фильтр по тегам — множественный выбор (инициализация из URL ?tag=)
  const [selectedTags, setSelectedTags] = useState(() => {
    const tagFromUrl = searchParams.get('tag');
    return tagFromUrl ? [tagFromUrl] : [];
  });
  const [tagDropdownOpen, setTagDropdownOpen] = useState(false);
  const [tagSearchQuery, setTagSearchQuery] = useState('');
  const [tagSearchFocused, setTagSearchFocused] = useState(false);
  const [tagDropdownPos, setTagDropdownPos] = useState({ top: 0, left: 0 });
  const tagDropdownRef = useRef(null);
  const tagTriggerRef = useRef(null);
  const tagPortalRef = useRef(null);

  // Трекинг раскрытых тегов по id документа
  const [expandedTagIds, setExpandedTagIds] = useState(new Set());

  // Горизонтальный скролл таблицы — тень на sticky-колонке
  const tableScrollRef = useRef(null);
  const [tableScrolled, setTableScrolled] = useState(false);
  const [tableScrolledRight, setTableScrolledRight] = useState(false);

  // Синхронизация selectedTags с URL (берём первый тег из URL)
  useEffect(() => {
    const tagFromUrl = searchParams.get('tag');
    if (tagFromUrl && !selectedTags.includes(tagFromUrl)) {
      setSelectedTags(prev => [...prev, tagFromUrl]);
    }
  }, [searchParams]);

  // При смене selectedTags обновляем URL
  useEffect(() => {
    const currentTag = searchParams.get('tag');
    if (selectedTags.length > 0 && selectedTags[0] !== currentTag) {
      setSearchParams({ tag: selectedTags[0] }, { replace: true });
    } else if (selectedTags.length === 0 && currentTag) {
      searchParams.delete('tag');
      setSearchParams(searchParams, { replace: true });
    }
  }, [selectedTags]);

  // Обработчики тегов
  const toggleTag = (tag) => {
    setSelectedTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };
  const removeTag = (tag) => {
    setSelectedTags(prev => prev.filter(t => t !== tag));
  };
  const clearAllTags = () => {
    setSelectedTags([]);
  };

  // Список уникальных владельцев (кругов)
  const allOwners = useMemo(() => {
    const ownerSet = new Set(
      documents
        .map(d => d.circles)
        .filter(Boolean)
        .map(c => c.replace(' (Якорный Круг)', '').trim())
        .filter(c => c && c !== 'Не указан')
    );
    return [...ownerSet].sort((a, b) => a.localeCompare(b, 'ru'));
  }, [documents]);

  // Владельцы, отфильтрованные по поиску
  const filteredOwners = useMemo(() => {
    if (!ownerSearchQuery.trim()) return allOwners;
    const q = ownerSearchQuery.toLowerCase();
    return allOwners.filter(o => o.toLowerCase().includes(q));
  }, [allOwners, ownerSearchQuery]);

  // Закрытие дропдауна владельцев при клике вне
  useEffect(() => {
    function handleClickOutside(e) {
      if (ownerDropdownRef.current && !ownerDropdownRef.current.contains(e.target)) {
        setOwnerDropdownOpen(false);
        setOwnerSearchQuery('');
      }
    }
    if (ownerDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [ownerDropdownOpen]);

  const selectOwner = (owner) => {
    setSelectedOwner(prev => prev === owner ? null : owner);
    setOwnerDropdownOpen(false);
    setOwnerSearchQuery('');
  };

  const clearOwnerFilter = () => {
    setSelectedOwner(null);
    setOwnerSearchQuery('');
  };

  // Список уникальных авторов
  const allAuthors = useMemo(() => {
    const authorSet = new Set(documents.map(d => d.author).filter(Boolean));
    return [...authorSet].sort((a, b) => a.localeCompare(b, 'ru'));
  }, [documents]);

  // Авторы, отфильтрованные по поиску внутри дропдауна
  const filteredAuthors = useMemo(() => {
    if (!authorSearchQuery.trim()) return allAuthors;
    const q = authorSearchQuery.toLowerCase();
    return allAuthors.filter(a => a.toLowerCase().includes(q));
  }, [allAuthors, authorSearchQuery]);

  // Закрытие дропдауна при клике вне
  useEffect(() => {
    function handleClickOutside(e) {
      if (authorDropdownRef.current && !authorDropdownRef.current.contains(e.target)) {
        setAuthorDropdownOpen(false);
        setAuthorSearchQuery('');
      }
    }
    if (authorDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [authorDropdownOpen]);

  const selectAuthor = (author) => {
    setSelectedAuthor(prev => prev === author ? null : author);
    setAuthorDropdownOpen(false);
    setAuthorSearchQuery('');
  };

  const clearAuthorFilter = () => {
    setSelectedAuthor(null);
    setAuthorSearchQuery('');
  };

  // Список уникальных баз данных
  const allDatabases = useMemo(() => {
    const dbSet = new Set(documents.map(d => d.database).filter(Boolean));
    return [...dbSet].sort((a, b) => a.localeCompare(b, 'ru'));
  }, [documents]);

  // Список уникальных схем
  const allSchemas = useMemo(() => {
    const schemaSet = new Set(documents.map(d => d.schema).filter(Boolean));
    return [...schemaSet].sort((a, b) => a.localeCompare(b, 'ru'));
  }, [documents]);

  // Список уникальных статусов
  const allStatuses = useMemo(() => {
    const statusSet = new Set(documents.map(d => d.status).filter(Boolean));
    return [...statusSet].sort((a, b) => a.localeCompare(b, 'ru'));
  }, [documents]);

  // Список уникальных тегов
  const allTags = useMemo(() => {
    const tagSet = new Set(
      documents.flatMap(d => d.tags || []).filter(Boolean)
    );
    return [...tagSet].sort((a, b) => a.localeCompare(b, 'ru'));
  }, [documents]);

  // Теги, отфильтрованные по поиску внутри дропдауна
  const filteredTags = useMemo(() => {
    let tags = allTags.filter(t => !selectedTags.includes(t));
    if (tagSearchQuery.trim()) {
      const q = tagSearchQuery.toLowerCase();
      tags = tags.filter(t => t.toLowerCase().includes(q));
    }
    return tags.slice(0, 5);
  }, [allTags, tagSearchQuery, selectedTags]);

  // Количество документов для каждого тега
  const tagCounts = useMemo(() => {
    const counts = {};
    documents.forEach(d => {
      (d.tags || []).forEach(t => {
        counts[t] = (counts[t] || 0) + 1;
      });
    });
    return counts;
  }, [documents]);

  // Закрытие дропдауна БД при клике вне (учитываем portal)
  useEffect(() => {
    function handleClickOutside(e) {
      const inTrigger = databaseDropdownRef.current && databaseDropdownRef.current.contains(e.target);
      const inPortal = databasePortalRef.current && databasePortalRef.current.contains(e.target);
      if (!inTrigger && !inPortal) {
        setDatabaseDropdownOpen(false);
      }
    }
    if (databaseDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [databaseDropdownOpen]);

  // Закрытие дропдауна Схемы при клике вне (учитываем portal)
  useEffect(() => {
    function handleClickOutside(e) {
      const inTrigger = schemaDropdownRef.current && schemaDropdownRef.current.contains(e.target);
      const inPortal = schemaPortalRef.current && schemaPortalRef.current.contains(e.target);
      if (!inTrigger && !inPortal) {
        setSchemaDropdownOpen(false);
      }
    }
    if (schemaDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [schemaDropdownOpen]);

  // Закрытие дропдауна Статуса при клике вне (учитываем portal)
  useEffect(() => {
    function handleClickOutside(e) {
      const inTrigger = statusDropdownRef.current && statusDropdownRef.current.contains(e.target);
      const inPortal = statusPortalRef.current && statusPortalRef.current.contains(e.target);
      if (!inTrigger && !inPortal) {
        setStatusDropdownOpen(false);
      }
    }
    if (statusDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [statusDropdownOpen]);

  // Закрытие дропдауна Тегов при клике вне (учитываем portal)
  useEffect(() => {
    function handleClickOutside(e) {
      const inTrigger = tagDropdownRef.current && tagDropdownRef.current.contains(e.target);
      const inPortal = tagPortalRef.current && tagPortalRef.current.contains(e.target);
      if (!inTrigger && !inPortal) {
        setTagDropdownOpen(false);
        setTagSearchQuery('');
      }
    }
    if (tagDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [tagDropdownOpen]);

  // Вычисление позиции portal-дропдауна тегов (с ограничением по краю экрана)
  useEffect(() => {
    if (tagDropdownOpen && tagTriggerRef.current) {
      const rect = tagTriggerRef.current.getBoundingClientRect();
      const dropdownWidth = 447;
      const viewportWidth = window.innerWidth;
      // Не даём dropdown выйти за правый край окна (8px отступ)
      const maxLeft = viewportWidth - dropdownWidth - 8;
      setTagDropdownPos({
        top: rect.bottom + 4,
        left: Math.min(rect.left, maxLeft),
      });
    }
  }, [tagDropdownOpen]);

  // Вычисление позиции portal-дропдауна статуса
  useEffect(() => {
    if (statusDropdownOpen && statusTriggerRef.current) {
      const rect = statusTriggerRef.current.getBoundingClientRect();
      const dropdownWidth = 220;
      const viewportWidth = window.innerWidth;
      const maxLeft = viewportWidth - dropdownWidth - 8;
      setStatusDropdownPos({
        top: rect.bottom + 4,
        left: Math.min(rect.left, maxLeft),
      });
    }
  }, [statusDropdownOpen]);

  // Вычисление позиции portal-дропдауна базы данных
  useEffect(() => {
    if (databaseDropdownOpen && databaseTriggerRef.current) {
      const rect = databaseTriggerRef.current.getBoundingClientRect();
      const dropdownWidth = 220;
      const viewportWidth = window.innerWidth;
      const maxLeft = viewportWidth - dropdownWidth - 8;
      setDatabaseDropdownPos({
        top: rect.bottom + 4,
        left: Math.min(rect.left, maxLeft),
      });
    }
  }, [databaseDropdownOpen]);

  // Вычисление позиции portal-дропдауна схемы
  useEffect(() => {
    if (schemaDropdownOpen && schemaTriggerRef.current) {
      const rect = schemaTriggerRef.current.getBoundingClientRect();
      const dropdownWidth = 220;
      const viewportWidth = window.innerWidth;
      const maxLeft = viewportWidth - dropdownWidth - 8;
      setSchemaDropdownPos({
        top: rect.bottom + 4,
        left: Math.min(rect.left, maxLeft),
      });
    }
  }, [schemaDropdownOpen]);

  // Отслеживание горизонтального скролла таблицы
  useEffect(() => {
    const el = tableScrollRef.current;
    if (!el) return;
    const onScroll = () => {
      setTableScrolled(el.scrollLeft > 0);
      setTableScrolledRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    // Hint: стартуем сдвинутыми, потом плавно доезжаем до начала — показываем наличие скролла
    const hintTimer = setTimeout(() => {
      if (el.scrollWidth > el.clientWidth) {
        const from = 60;
        const duration = 800;
        el.scrollLeft = from;
        const start = performance.now();
        const easeOut = (t) => 1 - Math.pow(1 - t, 3);
        const animate = (now) => {
          const elapsed = now - start;
          const progress = Math.min(elapsed / duration, 1);
          el.scrollLeft = from * (1 - easeOut(progress));
          if (progress < 1) requestAnimationFrame(animate);
        };
        requestAnimationFrame(animate);
      }
    }, 400);
    return () => {
      clearTimeout(hintTimer);
      el.removeEventListener('scroll', onScroll);
    };
  }, []);

  // Drag-to-scroll горизонтальный (grab & drag мышкой)
  useEffect(() => {
    const el = tableScrollRef.current;
    if (!el) return;
    let isDown = false;
    let startX = 0;
    let scrollLeft = 0;
    let hasDragged = false;

    const onMouseDown = (e) => {
      // Не перехватываем клики по интерактивным элементам
      if (e.target.closest('button, a, input, select, textarea, [role="button"]')) return;
      isDown = true;
      hasDragged = false;
      startX = e.pageX - el.offsetLeft;
      scrollLeft = el.scrollLeft;
      el.style.cursor = 'grabbing';
      el.style.userSelect = 'none';
      e.preventDefault();
    };
    const onMouseLeave = () => {
      if (!isDown) return;
      isDown = false;
      el.style.cursor = 'grab';
      el.style.userSelect = '';
    };
    const onMouseUp = () => {
      if (!isDown) return;
      isDown = false;
      el.style.cursor = 'grab';
      el.style.userSelect = '';
    };
    const onMouseMove = (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - el.offsetLeft;
      const delta = x - startX;
      if (Math.abs(delta) > 3) hasDragged = true;
      const walk = delta * 1.2; // скорость drag
      el.scrollLeft = scrollLeft - walk;
    };
    const onClickCapture = (e) => {
      if (hasDragged) {
        e.stopPropagation();
        e.preventDefault();
        hasDragged = false;
      }
    };

    el.style.cursor = 'grab';
    el.addEventListener('mousedown', onMouseDown);
    el.addEventListener('mouseleave', onMouseLeave);
    el.addEventListener('mouseup', onMouseUp);
    el.addEventListener('mousemove', onMouseMove);
    el.addEventListener('click', onClickCapture, true);
    return () => {
      el.style.cursor = '';
      el.removeEventListener('mousedown', onMouseDown);
      el.removeEventListener('mouseleave', onMouseLeave);
      el.removeEventListener('mouseup', onMouseUp);
      el.removeEventListener('mousemove', onMouseMove);
      el.removeEventListener('click', onClickCapture, true);
    };
  }, []);

  // Генерация инициалов из имени
  const getInitials = (name) => {
    const parts = name.split(' ').filter(Boolean);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return name.slice(0, 2).toUpperCase();
  };

  const filteredDocuments = useMemo(() => {
    let result = documents;
    if (showStarredOnly) {
      result = result.filter(d => d.starred);
    }
    if (selectedOwner) {
      result = result.filter(d => {
        const ownerName = d.circles?.replace(' (Якорный Круг)', '').trim();
        return ownerName === selectedOwner;
      });
    }
    if (selectedAuthor) {
      result = result.filter(d => d.author === selectedAuthor);
    }
    if (selectedDatabase) {
      result = result.filter(d => d.database === selectedDatabase);
    }
    if (selectedSchema) {
      result = result.filter(d => d.schema === selectedSchema);
    }
    if (selectedStatus) {
      result = result.filter(d => d.status === selectedStatus);
    }
    if (selectedTags.length > 0) {
      result = result.filter(d => d.tags && selectedTags.some(t => d.tags.includes(t)));
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(d =>
        d.name.toLowerCase().includes(q) ||
        (d.description && d.description.toLowerCase().includes(q)) ||
        (d.descriptionFull && d.descriptionFull.toLowerCase().includes(q)) ||
        (d.author && d.author.toLowerCase().includes(q)) ||
        (d.schema && d.schema.toLowerCase().includes(q)) ||
        (d.database && d.database.toLowerCase().includes(q)) ||
        (d.circles && d.circles.toLowerCase().includes(q)) ||
        (d.tags && d.tags.some(t => t.toLowerCase().includes(q))) ||
        (d.fields && d.fields.some(f =>
          f.name.toLowerCase().includes(q) ||
          (f.description && f.description.toLowerCase().includes(q))
        ))
      );
    }
    return result;
  }, [documents, showStarredOnly, searchQuery, selectedAuthor, selectedOwner, selectedDatabase, selectedSchema, selectedStatus, selectedTags]);

  // Построение дерева: database → schema → documents
  const treeData = useMemo(() => {
    const tree = {};
    filteredDocuments.forEach((doc) => {
      const db = doc.database || 'Не указана';
      const schema = doc.schema || 'Не указана';
      if (!tree[db]) tree[db] = {};
      if (!tree[db][schema]) tree[db][schema] = [];
      tree[db][schema].push(doc);
    });
    // Сортируем по имени
    const sorted = Object.keys(tree).sort((a, b) => a.localeCompare(b, 'ru'));
    return sorted.map((db) => ({
      key: db,
      label: db,
      schemas: Object.keys(tree[db]).sort((a, b) => a.localeCompare(b, 'ru')).map((schema) => ({
        key: `${db}/${schema}`,
        label: schema,
        docs: tree[db][schema],
      })),
    }));
  }, [filteredDocuments]);

  const toggleNode = (nodeKey) => {
    setExpandedNodes((prev) => {
      const next = new Set(prev);
      if (next.has(nodeKey)) {
        next.delete(nodeKey);
      } else {
        next.add(nodeKey);
      }
      return next;
    });
  };

  // При переключении на дерево — раскрываем всё
  const switchToTree = () => {
    setViewMode('tree');
    // Раскрываем все узлы при переключении
    const allKeys = new Set();
    treeData.forEach((db) => {
      allKeys.add(db.key);
      db.schemas.forEach((schema) => {
        allKeys.add(schema.key);
      });
    });
    setExpandedNodes(allKeys);
  };

  // Рендер строки документа в режиме дерева
  const renderTreeDoc = (doc) => (
    <div key={doc.id}
      className="group flex items-center pl-[76px] pr-5 py-1 hover:bg-[rgba(25,25,25,0.02)] cursor-pointer transition-colors"
      onClick={() => navigate(`/document/${doc.id}`)}>
      <div className="flex-1 flex items-center gap-3 py-2 min-w-0">
        <div className="w-8 h-8 shrink-0 relative">
          <svg width="32" height="32" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg" className="absolute inset-0">
            <path d="M16 0C26.9091 0 32 5.09091 32 16C32 26.9091 26.9091 32 16 32C5.09091 32 0 26.9091 0 16C0 5.09091 5.09091 0 16 0Z" fill={statusAvatars[doc.status]?.bgColor || '#676767'}/>
          </svg>
          <div className="absolute inset-0 flex items-center justify-center scale-[0.8]">
            {(() => { const a = statusAvatars[doc.status]; const I = a?.Icon || PencilIcon; return <I color={a?.iconColor} />; })()}
          </div>
        </div>
        <div className="flex flex-col gap-0.5 min-w-0">
          <span className="ts-500-m truncate" style={{ color: '#191919' }}><HighlightText text={doc.name} highlight={searchQuery} /></span>
          <span className="ts-400-s truncate" style={{ color: '#676767' }}><HighlightText text={doc.description} highlight={searchQuery} /></span>
        </div>
      </div>
      <div className="flex items-center gap-3 shrink-0">
        <span className="ts-400-s whitespace-nowrap" style={{ color: '#676767' }}>{doc.author}</span>
        <span className="inline-flex items-center justify-center px-2 h-6 rounded-md text-[13px] font-medium leading-[18px] tracking-[0.14px] whitespace-nowrap"
          style={{ backgroundColor: statusConfig[doc.status]?.filledBg || statusConfig[doc.status]?.bgColor, color: statusConfig[doc.status]?.textColor || '#676767' }}>{doc.status}</span>
        <button
          className={`border-none bg-transparent cursor-pointer p-1 rounded transition-opacity ${doc.starred ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}
          onClick={(e) => { e.stopPropagation(); toggleStarred(doc.id); }}
          title={doc.starred ? 'Убрать из избранного' : 'Добавить в избранное'}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill={doc.starred ? '#676767' : 'none'} stroke={doc.starred ? 'none' : '#676767'} strokeWidth={doc.starred ? '0' : '1.2'} xmlns="http://www.w3.org/2000/svg">
            <path d="M8 1.12l2.12 4.3 4.74.69-3.43 3.34.81 4.72L8 11.77l-4.24 2.4.81-4.72L1.14 6.11l4.74-.69L8 1.12z" />
          </svg>
        </button>
      </div>
    </div>
  );

  return (
    /* ── Уровень 1: Страница-контейнер — вертикальный скролл всей страницы ── */
    <div className="flex-1 flex flex-col min-w-0 h-full overflow-y-auto overflow-x-hidden bg-[#f9f9f9]">

      {/* ── Title + Toolbar ── */}
      <div className="px-6" style={{ paddingTop: 19 }}>

      {/* Title Row */}
      <div className="flex items-center gap-4">
        <h1 className="ts-600-3xl m-0 flex-1" style={{ color: '#191919' }}>
          Документация
        </h1>
      </div>

      {/* Toolbar */}
      <div className="flex items-center gap-4 mt-3 pb-4">
        {/* Поиск — слева */}
        <div className="search-field flex items-center w-[280px] h-10 px-3 rounded-xl bg-[rgba(25,25,25,0.05)] shrink-0">
          <img src={`${import.meta.env.BASE_URL}assets/icon-search-20.svg`} alt="" className="w-5 h-5 mr-2 shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Название, автор или раздел"
            className="flex-1 bg-transparent border-none outline-none text-sm text-[var(--primitive-primary)] leading-[18px] tracking-[0.14px] placeholder:text-[var(--primitive-neutral-4)]"
          />
        </div>
        {/* Переключатель вида: список / дерево */}
        <div className="flex items-center gap-4 flex-nowrap min-w-0">
          {/* Переключатель вида: список / дерево — один в один по макету Figma */}
          <div className="relative w-[80px] h-[40px] rounded-[8px] bg-[rgba(25,25,25,0.05)] overflow-hidden shrink-0">
            {/* Кнопка «Список» (List Bulleted) */}
            <button
              onClick={() => setViewMode('list')}
              className={`absolute top-0 left-0 w-[40px] h-[40px] flex items-center justify-center rounded-[8px] border-none cursor-pointer transition-colors ${
                viewMode === 'list' ? 'bg-[#ece8f8]' : 'bg-transparent'
              }`}
              title="Список"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M2 12C3.10446 12 3.99982 12.8956 4 14C4 15.1046 3.10457 16 2 16C0.89558 15.9998 0 15.1045 0 14C0.00017588 12.8957 0.895689 12.0002 2 12ZM15 13C15.5522 13 15.9998 13.4479 16 14C16 14.5523 15.5523 15 15 15H7C6.44786 14.9998 6 14.5522 6 14C6.00018 13.448 6.44797 13.0002 7 13H15ZM2 6C3.10446 6 3.99982 6.89558 4 8C4 9.10457 3.10457 10 2 10C0.89558 9.99982 0 9.10446 0 8C0.00017588 6.89569 0.895689 6.00018 2 6ZM15 7C15.5522 7 15.9998 7.44786 16 8C16 8.55229 15.5523 9 15 9H7C6.44786 8.99982 6 8.55218 6 8C6.00018 7.44797 6.44797 7.00018 7 7H15ZM2 0C3.10446 0 3.99982 0.89558 4 2C4 3.10457 3.10457 4 2 4C0.89558 3.99982 0 3.10446 0 2C0.00017588 0.895689 0.895689 0.00017588 2 0ZM15 1C15.5522 1 15.9998 1.44786 16 2C16 2.55228 15.5523 3 15 3H7C6.44786 2.99982 6 2.55218 6 2C6.00018 1.44797 6.44797 1.00018 7 1H15Z" fill={viewMode === 'list' ? '#835de1' : '#676767'} />
              </svg>
            </button>
            {/* Кнопка «Дерево» (Catalog) — иконка зеркалирована по X как в макете */}
            <button
              onClick={switchToTree}
              className={`absolute top-0 left-[40px] w-[40px] h-[40px] flex items-center justify-center rounded-[8px] border-none cursor-pointer transition-colors ${
                viewMode === 'tree' ? 'bg-[#ece8f8]' : 'bg-transparent'
              }`}
              title="Структура дерева"
            >
              <svg width="18" height="16" viewBox="0 0 18 16" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ transform: 'scaleX(-1)' }}>
                <path fillRule="evenodd" clipRule="evenodd" d="M2 3C2.55228 3 3 2.55228 3 2C3 1.44772 2.55228 1 2 1C1.44772 1 1 1.44772 1 2C1 2.55228 1.44772 3 2 3Z" stroke={viewMode === 'tree' ? '#835de1' : '#676767'} strokeWidth="2" />
                <path fillRule="evenodd" clipRule="evenodd" d="M2 9C2.55228 9 3 8.55228 3 8C3 7.44772 2.55228 7 2 7C1.44772 7 1 7.44772 1 8C1 8.55228 1.44772 9 2 9Z" stroke={viewMode === 'tree' ? '#835de1' : '#676767'} strokeWidth="2" />
                <path fillRule="evenodd" clipRule="evenodd" d="M16 9C16.5523 9 17 8.55228 17 8C17 7.44772 16.5523 7 16 7C15.4477 7 15 7.44772 15 8C15 8.55228 15.4477 9 16 9Z" stroke={viewMode === 'tree' ? '#835de1' : '#676767'} strokeWidth="2" />
                <path d="M12 8H10M10 8V3C10 2.44772 9.55228 2 9 2H7M10 8H7M10 8V13C10 13.5523 9.55228 14 9 14H7" stroke={viewMode === 'tree' ? '#835de1' : '#676767'} strokeWidth="1.7" strokeLinecap="round" />
                <path fillRule="evenodd" clipRule="evenodd" d="M2 15C2.55228 15 3 14.5523 3 14C3 13.4477 2.55228 13 2 13C1.44772 13 1 13.4477 1 14C1 14.5523 1.44772 15 2 15Z" stroke={viewMode === 'tree' ? '#835de1' : '#676767'} strokeWidth="2" />
              </svg>
            </button>
          </div>
          <div className="relative" ref={ownerDropdownRef}>
            <button
              onClick={() => {
                setOwnerDropdownOpen(!ownerDropdownOpen);
                if (!ownerDropdownOpen) setOwnerSearchQuery('');
              }}
              className={`flex items-center gap-2 h-10 px-3 rounded-xl border-none cursor-pointer transition-colors ${
                selectedOwner
                  ? 'bg-[var(--bg-brand-1)] hover:bg-[#e5e1f5]'
                  : 'bg-[rgba(25,25,25,0.05)] hover:bg-[rgba(25,25,25,0.1)]'
              }`}
            >
              <span className={`text-sm font-medium leading-[18px] tracking-[0.14px] ${
                selectedOwner ? 'text-[var(--primitive-brand)]' : 'text-[var(--primitive-primary)]'
              }`}>
                {selectedOwner || 'Вледелец'}
              </span>
              {selectedOwner ? (
                <svg
                  width="10" height="10" viewBox="0 0 16 16" fill="none"
                  className="shrink-0 cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    clearOwnerFilter();
                    setOwnerDropdownOpen(false);
                  }}
                >
                  <path d="M4 4l8 8M12 4l-8 8" stroke="#835de1" strokeWidth="2" strokeLinecap="round" />
                </svg>
              ) : (
                <svg width="10" height="10" viewBox="0 0 16 16" fill="none" className={`shrink-0 transition-transform ${ownerDropdownOpen ? 'rotate-180' : ''}`}>
                  <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </button>

            {/* Дропдаун владельцев */}
            {ownerDropdownOpen && (
              <div className="absolute top-full left-0 mt-1 w-[300px] bg-white rounded-[12px] shadow-[0px_20px_40px_rgba(0,0,0,0.1)] z-50 overflow-hidden">
                <div className="flex flex-col items-stretch py-[5px]">
                  {/* Поиск */}
                  <div className="px-[10px] pb-[6px]">
                    <div className="bg-[rgba(25,25,25,0.05)] rounded-[12px] px-[20px] overflow-hidden">
                      <div className="flex items-center">
                        <div className="flex-1 py-[12px]">
                          <input
                            type="text"
                            value={ownerSearchQuery}
                            onChange={(e) => setOwnerSearchQuery(e.target.value)}
                            placeholder="Поиск по названию"
                            className="w-full bg-transparent border-none outline-none text-[16px] text-[var(--primitive-primary)] leading-[20px] tracking-[0.16px] placeholder:text-[var(--primitive-neutral-4)] p-0 m-0"
                            autoFocus
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Список владельцев */}
                  <div className="max-h-[280px] overflow-y-auto">
                    {filteredOwners.length === 0 ? (
                      <div className="px-[10px] py-[12px] text-[14px] text-[var(--primitive-neutral-4)] text-center leading-[18px]">Ничего не найдено</div>
                    ) : (
                      filteredOwners.map((owner) => (
                        <button
                          key={owner}
                          onClick={() => selectOwner(owner)}
                          className={`flex items-center w-full px-[20px] py-[10px] border-none cursor-pointer transition-colors text-left ${
                            selectedOwner === owner ? 'bg-[rgba(131,93,225,0.06)]' : 'bg-transparent hover:bg-[rgba(25,25,25,0.04)]'
                          }`}
                        >
                          <span className={`text-[16px] leading-[20px] tracking-[0.16px] ${
                            selectedOwner === owner ? 'text-[var(--primitive-brand)] font-medium' : 'text-[var(--primitive-primary)]'
                          }`}>
                            {owner}
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
          <button className="flex items-center gap-2 h-10 px-3 rounded-xl bg-[rgba(25,25,25,0.05)] border-none cursor-pointer hover:bg-[rgba(25,25,25,0.1)] transition-colors">
            <span className="text-sm font-medium text-[var(--primitive-primary)] leading-[18px] tracking-[0.14px]">База данных</span>
            <img src={`${import.meta.env.BASE_URL}assets/icon-chevron-down.svg`} alt="" className="w-3 h-3" />
          </button>
          {/* Фильтр по тегу — portal dropdown */}
          <div ref={tagDropdownRef}>
            <button
              ref={tagTriggerRef}
              onClick={() => {
                setTagDropdownOpen(!tagDropdownOpen);
                if (!tagDropdownOpen) setTagSearchQuery('');
              }}
              className={`flex items-center gap-2 h-10 px-3 rounded-xl border-none cursor-pointer transition-colors ${
                selectedTags.length > 0
                  ? 'bg-[var(--bg-brand-1)] hover:bg-[#e5e1f5]'
                  : 'bg-[rgba(25,25,25,0.05)] hover:bg-[rgba(25,25,25,0.1)]'
              }`}
            >
              <span className={`text-sm font-medium leading-[18px] tracking-[0.14px] ${
                selectedTags.length > 0 ? 'text-[var(--primitive-brand)]' : 'text-[var(--primitive-primary)]'
              }`}>
                {selectedTags.length > 0 ? `Теги (${selectedTags.length})` : 'Теги'}
              </span>
              {selectedTags.length > 0 ? (
                <svg
                  width="10" height="10" viewBox="0 0 16 16" fill="none"
                  className="shrink-0 cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    clearAllTags();
                    setTagDropdownOpen(false);
                    setTagSearchQuery('');
                  }}
                >
                  <path d="M4 4l8 8M12 4l-8 8" stroke="#835de1" strokeWidth="2" strokeLinecap="round" />
                </svg>
              ) : (
                <svg width="10" height="10" viewBox="0 0 16 16" fill="none" className={`shrink-0 transition-transform ${tagDropdownOpen ? 'rotate-180' : ''}`}>
                  <path d="M4 6l4 4 4-4" stroke="#191919" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </button>
            {tagDropdownOpen && createPortal(
              <div
                ref={tagPortalRef}
                style={{ position: 'fixed', top: tagDropdownPos.top, left: tagDropdownPos.left, zIndex: 99999 }}
              >
                <div className="w-[447px] bg-white rounded-[12px] overflow-hidden"
                  style={{ boxShadow: '0px 20px 40px rgba(0,0,0,0.1)' }}
                >
                  <div className="flex flex-col items-stretch py-[5px]">
                    {/* Поиск + выбранные чипы */}
                    <div className="flex flex-col gap-[10px] px-[10px] pb-[6px]">
                      <div className={`bg-[rgba(25,25,25,0.05)] rounded-[12px] px-[20px] overflow-hidden transition-colors ${
                        tagSearchFocused ? 'ring-2 ring-[var(--primitive-brand)]' : ''
                      }`}>
                        <div className="flex items-center">
                          <div className="flex-1 py-[12px]">
                            <input
                              type="text"
                              value={tagSearchQuery}
                              onChange={(e) => setTagSearchQuery(e.target.value)}
                              onFocus={() => setTagSearchFocused(true)}
                              onBlur={() => setTagSearchFocused(false)}
                              placeholder="Поиск по тегу"
                              className="w-full bg-transparent border-none outline-none text-[16px] text-[var(--primitive-primary)] leading-[20px] tracking-[0.16px] placeholder:text-[var(--primitive-neutral-4)] p-0 m-0"
                              autoFocus
                            />
                          </div>
                        </div>
                      </div>
                      {/* Выбранные теги — chips по Figma */}
                      {selectedTags.length > 0 && (
                        <div className="flex flex-wrap gap-[6px] items-center">
                          {selectedTags.map((tag) => (
                            <div key={tag}
                              className="flex items-center gap-[10px] px-[10px] py-[7px] rounded-[10px] bg-[var(--bg-brand-2)] cursor-pointer hover:bg-[#d5ceed] transition-colors"
                              onClick={() => removeTag(tag)}
                            >
                              <span className="text-[14px] font-medium leading-[18px] tracking-[0.14px] text-[var(--primitive-brand)] whitespace-nowrap text-center">{tag}</span>
                              <svg width="10" height="10" viewBox="0 0 12 12" fill="none" className="shrink-0">
                                <path d="M2 2l8 8M10 2l-8 8" stroke="#835de1" strokeWidth="1.5" strokeLinecap="round" />
                              </svg>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  {/* Разделитель */}
                  <div className="mx-[10px] h-px bg-[rgba(25,25,25,0.08)]" />
                  {/* Список тегов */}
                  <div className="max-h-[280px] overflow-y-auto">
                    {filteredTags.length === 0 ? (
                      <div className="px-[10px] py-[12px] text-[14px] text-[var(--primitive-neutral-4)] text-center leading-[18px]">Ничего не найдено</div>
                    ) : (
                      filteredTags.map((tag) => (
                        <button
                          key={tag}
                          onClick={() => toggleTag(tag)}
                          className="flex items-center justify-between w-full px-[20px] py-[10px] border-none cursor-pointer transition-colors text-left bg-transparent hover:bg-[rgba(25,25,25,0.04)]"
                        >
                          <span className="text-[16px] leading-[20px] tracking-[0.16px] text-[var(--primitive-primary)]">{tag}</span>
                          <span className="inline-flex items-center justify-center min-w-[24px] h-[24px] px-[6px] rounded-full bg-[rgba(25,25,25,0.08)] text-[13px] font-medium leading-[18px] text-[var(--primitive-secondary)]">{tagCounts[tag] || 0}</span>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              </div>
              </div>,
              document.body
            )}
          </div>
        </div>
        {/* Spacer */}
        <div className="flex-1" />
        {/* Кнопка создания */}
        <button
          onClick={() => navigate('/new-document')}
          className="flex items-center gap-2 h-10 px-4 rounded-xl bg-[var(--primitive-brand)] border-none cursor-pointer hover:bg-[#7249d1] transition-colors shrink-0"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M8 3v10M3 8h10" stroke="white" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <span className="text-sm font-medium text-white whitespace-nowrap">
            Создание сущности
          </span>
        </button>
      </div>
      </div>{/* /shrink-0 */}

      {/* Table — белая карточка с горизонтальным скроллом */}
      <div style={{ display: 'grid', padding: '0 0 24px 24px' }}>
        <div ref={tableScrollRef} className="table-scroll-container" style={{ background: '#fff', borderRadius: '12px 0 0 12px', boxShadow: '0 4px 16px rgba(0,0,0,0.05)', overflowX: 'scroll', minWidth: 0 }}>
          <div style={{ minWidth: '2097px', display: 'inline-block', marginRight: '24px' }}>
        {/* Table Header */}
        <div className="bg-white" style={{ borderRadius: '12px 0 0 0' }}>
        <div className="flex items-center border-b border-[rgba(25,25,25,0.1)] min-w-fit" style={{ height: '57px' }}>
          <div className="w-[420px] shrink-0 pl-5 sticky left-0 z-10 bg-white flex items-center self-stretch" style={tableScrolled ? { boxShadow: '0.5px 0 0 0 rgba(25,25,25,0.12)' } : undefined}>
            <span className="text-sm leading-[18px] tracking-[0.14px] text-[var(--primitive-secondary)]">Название</span>
          </div>
          {viewMode === 'list' && (
          <>
            {/* Статус */}
            <div className="w-[145px] shrink-0 px-2.5" ref={statusDropdownRef}>
              <button
                ref={statusTriggerRef}
                onClick={() => setStatusDropdownOpen(!statusDropdownOpen)}
                className={`flex items-center gap-1.5 border-none cursor-pointer transition-colors rounded-lg px-2 py-1 -ml-2 ${
                  selectedStatus
                    ? 'bg-[var(--bg-brand-1)] hover:bg-[#e5e1f5]'
                    : 'bg-transparent hover:bg-[rgba(25,25,25,0.05)]'
                }`}
              >
                <span className={`text-sm leading-[18px] tracking-[0.14px] ${
                  selectedStatus ? 'text-[var(--primitive-brand)] font-medium' : 'text-[var(--primitive-secondary)]'
                }`}>
                  {selectedStatus || 'Статус'}
                </span>
                {selectedStatus ? (
                  <svg width="10" height="10" viewBox="0 0 16 16" fill="none" className="shrink-0 cursor-pointer"
                    onClick={(e) => { e.stopPropagation(); setSelectedStatus(null); setStatusDropdownOpen(false); }}>
                    <path d="M4 4l8 8M12 4l-8 8" stroke="#835de1" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                ) : (
                  <svg width="10" height="10" viewBox="0 0 16 16" fill="none" className={`shrink-0 transition-transform ${statusDropdownOpen ? 'rotate-180' : ''}`}>
                    <path d="M4 6l4 4 4-4" stroke="#676767" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>
              {statusDropdownOpen && createPortal(
                <div ref={statusPortalRef} style={{ position: 'fixed', top: statusDropdownPos.top, left: statusDropdownPos.left, zIndex: 99999 }}>
                  <div className="w-[220px] bg-white rounded-[12px] shadow-[0px_20px_40px_rgba(0,0,0,0.1)] overflow-hidden py-[5px]">
                    <div className="max-h-[280px] overflow-y-auto">
                      {allStatuses.map((status) => (
                        <button key={status}
                          onClick={() => { setSelectedStatus(prev => prev === status ? null : status); setStatusDropdownOpen(false); }}
                          className={`flex items-center gap-2 w-full px-[20px] py-[10px] border-none cursor-pointer transition-colors text-left ${
                            selectedStatus === status ? 'bg-[rgba(131,93,225,0.06)]' : 'bg-transparent hover:bg-[rgba(25,25,25,0.04)]'}`}>
                          <span className="inline-flex items-center justify-center px-2 h-6 rounded-md text-[13px] font-medium whitespace-nowrap"
                            style={{ backgroundColor: statusConfig[status]?.filledBg || statusConfig[status]?.bgColor, color: statusConfig[status]?.textColor || '#676767' }}>{status}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>,
                document.body
              )}
            </div>
            {/* Сервис */}
            <div className="w-[160px] shrink-0 px-2.5">
              <div className="flex items-center gap-1">
                <span className="text-sm leading-[18px] tracking-[0.14px] text-[var(--primitive-secondary)]">Сервис</span>
                <svg width="10" height="10" viewBox="0 0 16 16" fill="none" className="shrink-0">
                  <path d="M4 6l4 4 4-4" stroke="#676767" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </div>
            <div className="w-[160px] shrink-0 px-2.5" ref={databaseDropdownRef}>
              <button
                ref={databaseTriggerRef}
                onClick={() => setDatabaseDropdownOpen(!databaseDropdownOpen)}
                className={`flex items-center gap-1.5 border-none cursor-pointer transition-colors rounded-lg px-2 py-1 -ml-2 ${
                  selectedDatabase
                    ? 'bg-[var(--bg-brand-1)] hover:bg-[#e5e1f5]'
                    : 'bg-transparent hover:bg-[rgba(25,25,25,0.05)]'
                }`}
              >
                <span className={`text-sm leading-[18px] tracking-[0.14px] ${
                  selectedDatabase ? 'text-[var(--primitive-brand)] font-medium' : 'text-[var(--primitive-secondary)]'
                }`}>
                  {selectedDatabase || 'База данных'}
                </span>
                {selectedDatabase ? (
                  <svg
                    width="10" height="10" viewBox="0 0 16 16" fill="none"
                    className="shrink-0 cursor-pointer"
                    onClick={(e) => { e.stopPropagation(); setSelectedDatabase(null); setDatabaseDropdownOpen(false); }}
                  >
                    <path d="M4 4l8 8M12 4l-8 8" stroke="#835de1" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                ) : (
                  <svg width="10" height="10" viewBox="0 0 16 16" fill="none" className={`shrink-0 transition-transform ${databaseDropdownOpen ? 'rotate-180' : ''}`}>
                    <path d="M4 6l4 4 4-4" stroke="#676767" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>
              {databaseDropdownOpen && createPortal(
                <div ref={databasePortalRef} style={{ position: 'fixed', top: databaseDropdownPos.top, left: databaseDropdownPos.left, zIndex: 99999 }}>
                  <div className="w-[220px] bg-white rounded-[12px] shadow-[0px_20px_40px_rgba(0,0,0,0.1)] overflow-hidden py-[5px]">
                    <div className="max-h-[280px] overflow-y-auto">
                      {allDatabases.map((db) => (
                        <button
                          key={db}
                          onClick={() => { setSelectedDatabase(prev => prev === db ? null : db); setDatabaseDropdownOpen(false); }}
                          className={`flex items-center w-full px-[20px] py-[10px] border-none cursor-pointer transition-colors text-left ${
                            selectedDatabase === db ? 'bg-[rgba(131,93,225,0.06)]' : 'bg-transparent hover:bg-[rgba(25,25,25,0.04)]'
                          }`}
                        >
                          <span className={`text-[16px] leading-[20px] tracking-[0.16px] ${
                            selectedDatabase === db ? 'text-[var(--primitive-brand)] font-medium' : 'text-[var(--primitive-primary)]'
                          }`}>{db}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>,
                document.body
              )}
            </div>
            <div className="w-[230px] shrink-0 px-2.5" ref={schemaDropdownRef}>
              <button
                ref={schemaTriggerRef}
                onClick={() => setSchemaDropdownOpen(!schemaDropdownOpen)}
                className={`flex items-center gap-1.5 border-none cursor-pointer transition-colors rounded-lg px-2 py-1 -ml-2 ${
                  selectedSchema
                    ? 'bg-[var(--bg-brand-1)] hover:bg-[#e5e1f5]'
                    : 'bg-transparent hover:bg-[rgba(25,25,25,0.05)]'
                }`}
              >
                <span className={`text-sm leading-[18px] tracking-[0.14px] ${
                  selectedSchema ? 'text-[var(--primitive-brand)] font-medium' : 'text-[var(--primitive-secondary)]'
                }`}>
                  {selectedSchema || 'Схема'}
                </span>
                {selectedSchema ? (
                  <svg
                    width="10" height="10" viewBox="0 0 16 16" fill="none"
                    className="shrink-0 cursor-pointer"
                    onClick={(e) => { e.stopPropagation(); setSelectedSchema(null); setSchemaDropdownOpen(false); }}
                  >
                    <path d="M4 4l8 8M12 4l-8 8" stroke="#835de1" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                ) : (
                  <svg width="10" height="10" viewBox="0 0 16 16" fill="none" className={`shrink-0 transition-transform ${schemaDropdownOpen ? 'rotate-180' : ''}`}>
                    <path d="M4 6l4 4 4-4" stroke="#676767" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>
              {schemaDropdownOpen && createPortal(
                <div ref={schemaPortalRef} style={{ position: 'fixed', top: schemaDropdownPos.top, left: schemaDropdownPos.left, zIndex: 99999 }}>
                  <div className="w-[220px] bg-white rounded-[12px] shadow-[0px_20px_40px_rgba(0,0,0,0.1)] overflow-hidden py-[5px]">
                    <div className="max-h-[280px] overflow-y-auto">
                      {allSchemas.map((schema) => (
                        <button
                          key={schema}
                          onClick={() => { setSelectedSchema(prev => prev === schema ? null : schema); setSchemaDropdownOpen(false); }}
                          className={`flex items-center w-full px-[20px] py-[10px] border-none cursor-pointer transition-colors text-left ${
                            selectedSchema === schema ? 'bg-[rgba(131,93,225,0.06)]' : 'bg-transparent hover:bg-[rgba(25,25,25,0.04)]'
                          }`}
                        >
                          <span className={`text-[16px] leading-[20px] tracking-[0.16px] ${
                            selectedSchema === schema ? 'text-[var(--primitive-brand)] font-medium' : 'text-[var(--primitive-primary)]'
                          }`}>{schema}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>,
                document.body
              )}
            </div>
            {/* Теги */}
            <div className="w-[350px] shrink-0 px-2.5">
              <span className="text-sm leading-[18px] tracking-[0.14px] text-[var(--primitive-secondary)]">Теги</span>
            </div>
            {/* Автор */}
            <div className="w-[200px] shrink-0 px-2.5">
              <div className="flex items-center gap-1">
                <span className="text-sm leading-[18px] tracking-[0.14px] text-[var(--primitive-secondary)]">Автор</span>
                <svg width="10" height="10" viewBox="0 0 16 16" fill="none" className="shrink-0">
                  <path d="M4 6l4 4 4-4" stroke="#676767" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </div>
            {/* Метки */}
            <div className="w-[380px] shrink-0 px-2.5">
              <div className="flex items-center gap-1">
                <span className="text-sm leading-[18px] tracking-[0.14px] text-[var(--primitive-secondary)]">Метки</span>
                <svg width="10" height="10" viewBox="0 0 16 16" fill="none" className="shrink-0">
                  <path d="M4 6l4 4 4-4" stroke="#676767" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </div>
            {/* Избранное */}
            <div className="w-[52px] shrink-0 flex items-center justify-center self-stretch sticky right-0 z-10 bg-white" style={tableScrolledRight ? { boxShadow: '-0.5px 0 0 0 rgba(25,25,25,0.12)' } : undefined}>
              <button
                onClick={() => setShowStarredOnly(!showStarredOnly)}
                className={`flex items-center justify-center w-8 h-8 rounded-lg border-none cursor-pointer transition-colors ${
                  showStarredOnly
                    ? 'bg-[var(--bg-brand-1)] hover:bg-[#e5e1f5]'
                    : 'bg-transparent hover:bg-[rgba(25,25,25,0.05)]'
                }`}
                title="Избранное"
              >
                <svg width="20" height="20" viewBox="0 0 17.9002 16.9038" fill={showStarredOnly ? '#835de1' : '#676767'} xmlns="http://www.w3.org/2000/svg" className="shrink-0">
                  <path d="M8.15157 0.350462C8.57826 -0.116784 9.32259 -0.116857 9.74923 0.350462L9.83516 0.457884L12.5256 4.25769L17.1555 5.78406C17.8744 6.02155 18.1357 6.90494 17.6584 7.49499L14.6164 11.2538L14.9934 15.7274C15.0585 16.5031 14.3099 17.0908 13.5734 16.8485L8.94942 15.3241L4.32637 16.8485C3.5901 17.0905 2.84141 16.503 2.90645 15.7274L3.28341 11.2538L0.241413 7.49499C-0.235541 6.90484 0.0262741 6.02133 0.745319 5.78406L5.37325 4.25769L8.06563 0.457884L8.15157 0.350462ZM6.83223 5.66003C6.6982 5.84917 6.50627 5.99081 6.28633 6.06335L2.63008 7.26745L5.07051 10.2831C5.24591 10.5002 5.33117 10.7772 5.30782 11.0555L5.01583 14.5145L8.61055 13.3309L8.77852 13.2899C8.89182 13.2718 9.00799 13.2719 9.1213 13.2899L9.28926 13.3309L12.884 14.5145L12.593 11.0555C12.5696 10.7771 12.6548 10.5002 12.8303 10.2831L15.2688 7.26745L11.6135 6.06335C11.3938 5.99078 11.2025 5.84901 11.0686 5.66003L8.9504 2.66784L6.83223 5.66003Z" />
                </svg>
              </button>
            </div>
          </>
          )}
        </div>
        </div>{/* /sticky header wrapper */}

        {/* Table Body */}
        <div className="pb-5">
          {viewMode === 'list' ? (
            /* === РЕЖИМ СПИСКА === */
            filteredDocuments.map((doc) => (
              <div
                key={doc.id}
                className="group flex items-stretch hover:bg-[rgba(25,25,25,0.02)] cursor-pointer transition-colors min-w-fit"
                style={{ minHeight: '82px' }}
                onClick={() => navigate(`/document/${doc.id}`)}
              >
              <div className="w-[420px] shrink-0 flex items-start gap-3 pl-5 pt-[21px] sticky left-0 z-10 bg-white group-hover:bg-[#fafafa] self-stretch" style={tableScrolled ? { boxShadow: '0.5px 0 0 0 rgba(25,25,25,0.12)' } : undefined}>
                <div className="w-10 h-10 shrink-0 relative">
                  <svg width="40" height="40" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg" className="absolute inset-0">
                    <path d="M20 0C33.6364 0 40 6.36364 40 20C40 33.6364 33.6364 40 20 40C6.36364 40 0 33.6364 0 20C0 6.36364 6.36364 0 20 0Z" fill={statusAvatars[doc.status]?.bgColor || '#676767'}/>
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    {(() => {
                      const avatar = statusAvatars[doc.status];
                      const Icon = avatar?.Icon || PencilIcon;
                      return <Icon color={avatar?.iconColor} />;
                    })()}
                  </div>
                </div>
                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="ts-500-m truncate" style={{ color: '#191919' }}>
                    <HighlightText text={doc.name} highlight={searchQuery} />
                  </span>
                  <span className="ts-400-s truncate" style={{ color: '#676767' }}>
                    <HighlightText text={doc.description} highlight={searchQuery} />
                  </span>
                </div>
              </div>
                {/* Статус — filled badge */}
                <div className="w-[145px] shrink-0 px-2.5 flex items-start pt-[29px]">
                  <span
                    className="inline-flex items-center justify-center px-2 h-6 rounded-md text-[13px] font-medium leading-[18px] tracking-[0.14px] whitespace-nowrap"
                    style={{ backgroundColor: statusConfig[doc.status]?.filledBg || statusConfig[doc.status]?.bgColor, color: statusConfig[doc.status]?.textColor || '#676767' }}
                  >
                    {doc.status}
                  </span>
                </div>
                {/* Сервис */}
                <div className="w-[160px] shrink-0 px-2.5 flex items-start pt-[32px]">
                  <span className="ts-400-s truncate block" style={{ color: '#191919' }}>
                    {doc.service || '—'}
                  </span>
                </div>
                {/* База данных */}
                <div className="w-[160px] shrink-0 px-2.5 flex items-start pt-[32px]">
                  <span className="ts-400-s truncate block" style={{ color: '#191919' }}>
                    {doc.database}
                  </span>
                </div>
                {/* Схема */}
                <div className="w-[230px] shrink-0 px-2.5 flex items-start pt-[32px]">
                  <span className="ts-400-s truncate block" style={{ color: '#191919' }}>
                    {doc.schema}
                  </span>
                </div>
                {/* Теги */}
                <div className="w-[350px] shrink-0 px-2.5 flex items-start justify-start pt-[27px] pb-[27px]" onClick={(e) => e.stopPropagation()}>
                  <DocumentRowTags tags={doc.tags || []} selectedTags={selectedTags} onTagClick={toggleTag} onExpandChange={(exp) => setExpandedTagIds(prev => { const next = new Set(prev); if (exp) next.add(doc.id); else next.delete(doc.id); return next; })} />
                </div>
                {/* Автор */}
                <div className="w-[200px] shrink-0 px-2.5 flex items-start pt-[32px]">
                  <span className="ts-500-m truncate block" style={{ color: '#676767' }}>
                    {doc.author}
                  </span>
                </div>
                {/* Метки */}
                <div className="w-[380px] shrink-0 px-2.5 flex items-start pt-[27px]">
                  <div className="flex flex-wrap gap-1.5">
                    {(doc.marks || []).map((mark) => (
                      <span
                        key={mark}
                        className="inline-flex items-center px-2.5 h-7 rounded-lg text-[13px] font-medium leading-[18px] whitespace-nowrap"
                        style={{ backgroundColor: marksConfig[mark]?.bgColor || '#f9ebea', color: marksConfig[mark]?.textColor || '#191919' }}
                      >
                        {mark}
                      </span>
                    ))}
                  </div>
                </div>
                {/* Избранное */}
                <div className="w-[52px] shrink-0 flex items-start pt-[31px] justify-center self-stretch sticky right-0 z-10 bg-white group-hover:bg-[#fafafa]" style={tableScrolledRight ? { boxShadow: '-0.5px 0 0 0 rgba(25,25,25,0.12)' } : undefined}>
                  <button
                    className={`border-none bg-transparent cursor-pointer p-1 rounded transition-opacity ${
                      doc.starred ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                    }`}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleStarred(doc.id);
                    }}
                    title={doc.starred ? 'Убрать из избранного' : 'Добавить в избранное'}
                  >
                    {doc.starred ? (
                      <svg width="20" height="20" viewBox="0 0 16.5456 16.1406" fill="#676767" xmlns="http://www.w3.org/2000/svg">
                        <path d="M7.40924 0.495979C7.79511 -0.165363 8.75084 -0.16529 9.13678 0.495979L11.5362 4.61024C11.6859 4.86674 11.9425 5.04363 12.2354 5.09266L15.709 5.67176C16.5381 5.80994 16.8372 6.84677 16.209 7.40516L13.6749 9.65809C13.4244 9.88088 13.3014 10.2149 13.3487 10.5468L13.9844 14.997C14.102 15.8197 13.2226 16.4184 12.5001 16.0077L8.76666 13.8856C8.46037 13.7118 8.08457 13.7116 7.77838 13.8856L4.04498 16.0077C3.32253 16.4179 2.44408 15.8195 2.56158 14.997L3.19732 10.5468C3.24461 10.2148 3.12181 9.88089 2.87115 9.65809L0.335996 7.40516C-0.291363 6.84686 0.00779379 5.81047 0.835996 5.67176L4.30963 5.09266C4.60266 5.04382 4.85899 4.86671 5.00885 4.61024L7.40924 0.495979Z" />
                      </svg>
                    ) : (
                      <svg width="20" height="20" viewBox="0 0 17.9002 16.9038" fill="#676767" xmlns="http://www.w3.org/2000/svg">
                        <path d="M8.15157 0.350462C8.57826 -0.116784 9.32259 -0.116857 9.74923 0.350462L9.83516 0.457884L12.5256 4.25769L17.1555 5.78406C17.8744 6.02155 18.1357 6.90494 17.6584 7.49499L14.6164 11.2538L14.9934 15.7274C15.0585 16.5031 14.3099 17.0908 13.5734 16.8485L8.94942 15.3241L4.32637 16.8485C3.5901 17.0905 2.84141 16.503 2.90645 15.7274L3.28341 11.2538L0.241413 7.49499C-0.235541 6.90484 0.0262741 6.02133 0.745319 5.78406L5.37325 4.25769L8.06563 0.457884L8.15157 0.350462ZM6.83223 5.66003C6.6982 5.84917 6.50627 5.99081 6.28633 6.06335L2.63008 7.26745L5.07051 10.2831C5.24591 10.5002 5.33117 10.7772 5.30782 11.0555L5.01583 14.5145L8.61055 13.3309L8.77852 13.2899C8.89182 13.2718 9.00799 13.2719 9.1213 13.2899L9.28926 13.3309L12.884 14.5145L12.593 11.0555C12.5696 10.7771 12.6548 10.5002 12.8303 10.2831L15.2688 7.26745L11.6135 6.06335C11.3938 5.99078 11.2025 5.84901 11.0686 5.66003L8.9504 2.66784L6.83223 5.66003Z" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>
            ))
          ) : (
            /* === РЕЖИМ ДЕРЕВА === */
            treeData.map((dbNode) => (
              <div key={dbNode.key}>
                <div className="flex items-center gap-2 px-5 py-2.5 cursor-pointer hover:bg-[rgba(25,25,25,0.02)] transition-colors select-none"
                  onClick={() => toggleNode(dbNode.key)}>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none"
                    className={`shrink-0 transition-transform duration-150 ${expandedNodes.has(dbNode.key) ? 'rotate-90' : ''}`}>
                    <path d="M6 4l4 4-4 4" stroke="#676767" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <DatabaseIcon />
                  <span className="ts-600-m" style={{ color: '#191919' }}><HighlightText text={dbNode.label} highlight={searchQuery} /></span>
                  <span className="ts-400-s ml-0.5" style={{ color: 'var(--primitive-neutral-4)' }}>
                    {dbNode.schemas.reduce((s, n) => s + n.docs.length, 0)}
                  </span>
                </div>
                {expandedNodes.has(dbNode.key) && dbNode.schemas.map((sn) => (
                  <div key={sn.key}>
                    <div className="flex items-center gap-2 pl-11 pr-5 py-2 cursor-pointer hover:bg-[rgba(25,25,25,0.02)] transition-colors select-none"
                      onClick={() => toggleNode(sn.key)}>
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none"
                        className={`shrink-0 transition-transform duration-150 ${expandedNodes.has(sn.key) ? 'rotate-90' : ''}`}>
                        <path d="M6 4l4 4-4 4" stroke="#676767" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      <SchemaIcon />
                      <span className="ts-500-m" style={{ color: '#191919' }}><HighlightText text={sn.label} highlight={searchQuery} /></span>
                      <span className="ts-400-s ml-0.5" style={{ color: 'var(--primitive-neutral-4)' }}>{sn.docs.length}</span>
                    </div>
                    {expandedNodes.has(sn.key) && sn.docs.map((doc) => renderTreeDoc(doc))}
                  </div>
                ))}
              </div>
            ))
          )}
        </div>

          </div>{/* /min-width inner */}
        </div>{/* /white card (Table) */}
      </div>{/* /padding wrapper */}

    </div>
  );
}
