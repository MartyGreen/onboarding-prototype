import React, { useState, useMemo, useRef } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { useDocuments } from '../data/DocumentsContext';
import { useRequests } from '../data/RequestsContext';
import AddFieldModal from '../components/AddFieldModal';
import WarningTooltip from '../components/WarningTooltip';
import { useAlert } from '../components/SuccessAlert';
import { useCollection } from '../data/CollectionContext';
import SmartSearch from '../components/SmartSearch';
import DropdownSelect from '../components/DropdownSelect';

/* Segmented Progress Bar — 4-segment progress for DWH pull status */
function SegmentedProgressBar({ segments = [100, 90, 0, 0] }) {
  return (
    <div className="flex flex-col gap-[10px]">
      <div className="flex gap-[5px] items-start">
        {segments.map((pct, i) => (
          <div key={i} className="flex-1 h-1 relative">
            {/* Track */}
            <div className="absolute inset-0 bg-[rgba(25,25,25,0.15)] rounded-[6px]" />
            {/* Fill */}
            {pct > 0 && (
              <div
                className="absolute inset-y-0 left-0 bg-[#835de1] rounded-[6px]"
                style={{ width: `${pct}%` }}
              />
            )}
          </div>
        ))}
      </div>
      <div className="flex gap-[5px] items-start">
        <span className="text-xs leading-[15px] tracking-[0.12px] text-[#191919]">Заявка создана</span>
        <span className="text-xs leading-[15px] tracking-[0.12px] text-[#676767]">·</span>
        <span className="text-xs leading-[15px] tracking-[0.12px] text-[#676767]">Настройка потока</span>
        <span className="text-xs leading-[15px] tracking-[0.12px] text-[#676767]">·</span>
        <span className="text-xs leading-[15px] tracking-[0.12px] text-[#676767]">Проверка</span>
        <span className="text-xs leading-[15px] tracking-[0.12px] text-[#676767]">·</span>
        <span className="text-xs leading-[15px] tracking-[0.12px] text-[#676767]">Завершено</span>
      </div>
    </div>
  );
}

/* Navigator Card — shows DWH pull status with progress bar */
function DwhStatusNavigator({ complete = false }) {
  return (
    <div className="rounded-[16px] overflow-hidden" style={{ filter: 'drop-shadow(0px 5px 7.5px rgba(0,0,0,0.05))' }}>
      {/* Header */}
      <div className="bg-white px-5 py-[22px] shadow-[0px_4px_16px_rgba(0,0,0,0.05)] rounded-t-[16px]">
        <span className="text-xl font-semibold leading-[26px] text-[#191919]" style={{ fontFamily: 'var(--font-extended)' }}>
          {complete ? 'Данные затянуты' : 'Статус затягивания данных'}
        </span>
      </div>
      {/* Progress content */}
      <div className="bg-white px-5 pt-4 pb-5">
        <SegmentedProgressBar segments={complete ? [100, 100, 100, 100] : [100, 90, 0, 0]} />
      </div>
    </div>
  );
}

/* Dependencies Tab Content Component */
function DependenciesTabContent({ doc }) {
  const deps = doc.dependencies || [];
  return (
    <div className="bg-white rounded-[20px] shadow-[0px_4px_16px_rgba(0,0,0,0.05)] px-10 pt-5 pb-10">
      <h3 className="text-lg font-medium leading-[22px] text-[#191919] py-2 mb-3">
        Зависимости
      </h3>
      {deps.length > 0 ? (
        <div className="flex flex-col gap-5">
          {deps.map((dep, depIdx) => (
            <DependencyTable key={depIdx} dep={dep} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center py-8 text-center">
          <svg width="48" height="48" viewBox="0 0 48 48" fill="none" className="mb-3 opacity-30">
            <path d="M8 8H28L40 20V40H8V8Z" stroke="#191919" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M28 8V20H40" stroke="#191919" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <span className="text-sm text-[#949494] leading-[18px]">Зависимостей пока нет</span>
        </div>
      )}
    </div>
  );
}

/* Single Dependency Table */
function DependencyTable({ dep }) {
  return (
    <div className="flex flex-col gap-0.5">
      {/* Table Header */}
      <div className="flex gap-0.5 items-center overflow-hidden rounded-t-xl">
        <div className="bg-[rgba(25,25,25,0.05)] w-[39%] min-w-0 px-5 py-2">
          <span className="text-xs font-medium leading-[15px] tracking-[0.12px] text-[#676767]">
            Название
          </span>
        </div>
        <div className="bg-[rgba(25,25,25,0.05)] flex-1 min-w-0 px-5 py-2">
          <span className="text-xs font-medium leading-[15px] tracking-[0.12px] text-[#676767]">
            Последний запуск ЕКБ
          </span>
        </div>
        <div className="bg-[rgba(25,25,25,0.05)] flex-1 min-w-0 px-5 py-2">
          <span className="text-xs font-medium leading-[15px] tracking-[0.12px] text-[#676767]">
            Следующий запуск ЕКБ
          </span>
        </div>
        <div className="bg-[rgba(25,25,25,0.05)] flex-1 min-w-0 px-5 py-2">
          <span className="text-xs font-medium leading-[15px] tracking-[0.12px] text-[#676767]">
            Статус
          </span>
        </div>
      </div>
      {/* Table Rows */}
      {dep.rows.map((row, rowIdx) => (
        <DependencyRow key={rowIdx} row={row} />
      ))}
    </div>
  );
}

/* Single Dependency Row */
function DependencyRow({ row }) {
  return (
    <div className="flex gap-0.5 items-stretch">
      {/* Name + Type */}
      <div className="bg-[rgba(25,25,25,0.05)] w-[39%] min-w-0 px-5 py-2.5 flex items-center">
        <div className="flex flex-col gap-0.5 flex-1 min-w-0">
          <span className="text-sm font-medium leading-[18px] tracking-[0.14px] text-[#191919] break-words">
            {row.name}
          </span>
          <span className="text-sm leading-[18px] tracking-[0.14px] text-[#676767]">
            Тип: {row.type}
          </span>
        </div>
      </div>
      {/* Last run */}
      <div className="bg-[rgba(25,25,25,0.05)] flex-1 min-w-0 px-5 py-2.5 flex items-center">
        <span className="text-sm leading-[18px] tracking-[0.14px]">
          <span className="font-medium text-[#191919]">{row.lastRunDate}</span>
          {' '}
          <span className="text-[#676767]">{row.lastRunTime}</span>
        </span>
      </div>
      {/* Next run */}
      <div className="bg-[rgba(25,25,25,0.05)] flex-1 min-w-0 px-5 py-2.5 flex items-center">
        <span className="text-sm leading-[18px] tracking-[0.14px]">
          <span className="font-medium text-[#191919]">{row.nextRunDate}</span>
          {' '}
          <span className="text-[#676767]">{row.nextRunTime}</span>
        </span>
      </div>
      {/* Status icons */}
      <div className="flex gap-0.5">
        <DependencyStatusIcon status={row.status} />
        <DependencyDocIcon />
      </div>
    </div>
  );
}

/* Status Icon (checkmark/cross/neutral) */
function DependencyStatusIcon({ status }) {
  return (
    <div className="bg-[rgba(25,25,25,0.05)] w-11 flex items-center justify-center">
      {status === 'success' ? (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="10" fill="#5cad9a"/>
          <path d="M7.5 12L10.5 15L16.5 9" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      ) : status === 'error' ? (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="10" fill="#e05252"/>
          <path d="M8 8L16 16M16 8L8 16" stroke="white" strokeWidth="2" strokeLinecap="round"/>
        </svg>
      ) : (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="10" fill="#aeaeae"/>
          <path d="M8 12H16" stroke="white" strokeWidth="2" strokeLinecap="round"/>
        </svg>
      )}
    </div>
  );
}

/* Document Icon */
function DependencyDocIcon() {
  return (
    <div className="bg-[rgba(25,25,25,0.05)] w-11 flex items-center justify-center cursor-pointer hover:bg-[rgba(25,25,25,0.1)] transition-colors">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <path d="M4 4H14L20 10V20H4V4Z" stroke="#676767" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M14 4V10H20" stroke="#676767" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M8 14H16" stroke="#676767" strokeWidth="2" strokeLinecap="round"/>
        <path d="M8 17H13" stroke="#676767" strokeWidth="2" strokeLinecap="round"/>
      </svg>
    </div>
  );
}

export default function DocumentPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { documents, updateDocument, statusConfig, toggleStarred, fieldLinks, tableOrigins } = useDocuments();
  const { requests } = useRequests();
  const { showAlert } = useAlert();
  const { collection, addToCollection, removeFromCollection, isInCollection, clearCollection, groupedByDoc } = useCollection();
  const [isCollectionOpen, setIsCollectionOpen] = useState(false);
  const [smartSearchOpen, setSmartSearchOpen] = useState(false);
  const [collectionSearch, setCollectionSearch] = useState('');
  const [expandedCollectionDesc, setExpandedCollectionDesc] = useState({}); // { docId: true }
  // SQL Generator state
  const [sqlStep, setSqlStep] = useState('idle'); // 'idle' | 'filters' | 'result'
  const [sqlDateFrom, setSqlDateFrom] = useState('');
  const [sqlDateTo, setSqlDateTo] = useState('');
  const [sqlLimit, setSqlLimit] = useState('100');
  const [generatedSql, setGeneratedSql] = useState('');
  const [sqlCopied, setSqlCopied] = useState(false);
  const doc = documents.find(d => d.id === id) || documents[0];
  const [fieldSearch, setFieldSearch] = useState('');
  const [isAddFieldOpen, setIsAddFieldOpen] = useState(false);
  const [openMenuIndex, setOpenMenuIndex] = useState(null); // индекс поля с открытым меню
  const [openMissingMenuIndex, setOpenMissingMenuIndex] = useState(null); // для missing fields
  const [editFieldIndex, setEditFieldIndex] = useState(null); // индекс поля для редактирования
  const [inlineEditIndex, setInlineEditIndex] = useState(null); // индекс поля для inline-редактирования в таблице
  const [suggestedDescriptions, setSuggestedDescriptions] = useState({}); // { [realIndex]: "предложение" }
  const [suggestedTableDesc, setSuggestedTableDesc] = useState(null); // AI-предложение для описания таблицы
  const [generatingTableDesc, setGeneratingTableDesc] = useState(false); // спиннер для описания таблицы
  const [generatingFieldDescs, setGeneratingFieldDescs] = useState(false); // спиннер для описания полей (кнопка в заголовке)
  const [generatingFieldIndex, setGeneratingFieldIndex] = useState(null); // спиннер для конкретного поля

  // AI-описания полей — реалистичные предложения по имени поля
  const aiFieldDescriptions = {
    seller_code: 'Внутренний код продавца из CRM. Формат: 2 буквы региона + 6 цифр',
    sign_date: 'Дата подписания договора с продавцом',
    region_code: 'Код региона по внутреннему классификатору',
    product_type: 'Тип продукта: marketplace, delivery, fintech и др.',
    value_code: 'Уникальный код значения внутри справочника',
    parent_id: 'Ссылка на родительский элемент иерархии (FK → id)',
    icon_url: 'URL иконки элемента справочника в CDN',
    color_hex: 'HEX-код цвета для отображения в интерфейсе',
    metadata_json: 'Дополнительные атрибуты элемента в формате JSON',
    kpp: 'КПП организации-клиента',
    ogrn: 'ОГРН / ОГРНИП организации-клиента',
    channel: 'Канал привлечения: organic, paid, referral, direct',
    utm_source: 'Источник трафика из UTM-метки рекламной кампании',
    notes: 'Произвольные заметки менеджера по клиенту',
  };
  const generateFieldDescription = (fieldName) =>
    aiFieldDescriptions[fieldName] || `Описание поля ${fieldName}`;
  const [activeTab, setActiveTab] = useState('description'); // 'description' | 'dependencies'
  const [addTagModalOpen, setAddTagModalOpen] = useState(false);
  const [tagSearch, setTagSearch] = useState('');
  const tagModalInputRef = useRef(null);

  // Подсветка полей из SmartSearch — одноразовый скролл
  const location = useLocation();
  const [highlightFields, setHighlightFields] = useState(() => {
    const params = new URLSearchParams(location.search);
    const h = params.get('highlight');
    if (!h) return new Set();
    return new Set(decodeURIComponent(h).split(','));
  });
  const hasScrolledToHighlight = useRef(false);

  // При смене location.search обновляем highlight
  React.useEffect(() => {
    const params = new URLSearchParams(location.search);
    const h = params.get('highlight');
    if (h) {
      setHighlightFields(new Set(decodeURIComponent(h).split(',')));
      hasScrolledToHighlight.current = false;
    } else {
      setHighlightFields(new Set());
    }
  }, [location.search]);

  // Показ алерта при переходе с ?submitted=true (после отправки заявки)
  const hasShownSubmittedAlert = useRef(false);
  React.useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('submitted') === 'true' && !hasShownSubmittedAlert.current) {
      hasShownSubmittedAlert.current = true;
      showAlert('Выша заявка на затягивание в обработке');
      // Убираем ?submitted из URL
      params.delete('submitted');
      const newSearch = params.toString();
      navigate(
        { pathname: location.pathname, search: newSearch ? `?${newSearch}` : '' },
        { replace: true }
      );
    }
  }, [location.search, showAlert, navigate, location.pathname]);

  // Discussions state
  const [expandedDiscussion, setExpandedDiscussion] = useState(null);
  const [isNewTopicOpen, setIsNewTopicOpen] = useState(false);
  const [newTopicTitle, setNewTopicTitle] = useState('');
  const [newTopicMessage, setNewTopicMessage] = useState('');
  const [replyText, setReplyText] = useState('');
  const [sentToChannel, setSentToChannel] = useState({});

  // === Add Tag Modal logic ===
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
  const docOwner = doc.circles?.replace(' (Якорный Круг)', '').replace('Круг ', '') || '';
  const ownerTags = docOwner ? (popularTagsByOwner[docOwner] || defaultPopularTags) : defaultPopularTags;
  const allTagsPool = [...new Set([...defaultPopularTags, ...Object.values(popularTagsByOwner).flat()])];
  const docTags = doc.tags || [];

  const filteredModalTags = tagSearch.trim()
    ? allTagsPool.filter(t => t.toLowerCase().includes(tagSearch.toLowerCase()) && !docTags.includes(t))
    : ownerTags.filter(t => !docTags.includes(t));
  const showTagCreateOption = tagSearch.trim()
    && !allTagsPool.some(t => t.toLowerCase() === tagSearch.trim().toLowerCase())
    && !docTags.includes(tagSearch.trim());

  const handleAddTag = (tag) => {
    const trimmed = tag.trim();
    if (trimmed && !docTags.includes(trimmed)) {
      updateDocument(doc.id, { tags: [...docTags, trimmed] });
    }
    setTagSearch('');
    setAddTagModalOpen(false);
  };

  React.useEffect(() => {
    if (addTagModalOpen) {
      setTagSearch('');
      setTimeout(() => tagModalInputRef.current?.focus(), 100);
    }
  }, [addTagModalOpen]);

  React.useEffect(() => {
    if (!addTagModalOpen) return;
    const handleEsc = (e) => { if (e.key === 'Escape') setAddTagModalOpen(false); };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [addTagModalOpen]);

  // Field links popup
  const [linksPopupField, setLinksPopupField] = useState(null); // fieldName or null
  const [linksSearch, setLinksSearch] = useState(''); // поиск внутри попапа связей

  // Right column DWH states
  const [showPreviousRequests, setShowPreviousRequests] = useState(false);
  const [showSchedule, setShowSchedule] = useState(false);
  const [cancelConfirmOpen, setCancelConfirmOpen] = useState(false);

  // Helper: get links for a field in current doc (both directions)
  const getFieldLinks = (fieldName) => {
    if (!fieldLinks) return [];
    return fieldLinks
      .filter(l =>
        (l.fromDoc === doc.id && l.fromField === fieldName) ||
        (l.toDoc === doc.id && l.toField === fieldName)
      )
      .map(l => {
        const isOutgoing = l.fromDoc === doc.id && l.fromField === fieldName;
        const targetDocId = isOutgoing ? l.toDoc : l.fromDoc;
        const targetField = isOutgoing ? l.toField : l.fromField;
        const targetDoc = documents.find(d => d.id === targetDocId);
        return { ...l, targetDocId, targetField, targetDoc };
      })
      .filter(l => l.targetDoc);
  };

  // Закрытие меню и попапов при клике вне
  React.useEffect(() => {
    if (openMenuIndex === null && openMissingMenuIndex === null && linksPopupField === null) return;
    const handleClick = () => {
      setOpenMenuIndex(null);
      setOpenMissingMenuIndex(null);
      setLinksPopupField(null);
      setLinksSearch('');
      setHighlightFields(new Set());
    };
    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, [openMenuIndex, openMissingMenuIndex, linksPopupField]);

  const handleDeleteField = (fieldIndex) => {
    const newFields = doc.fields.filter((_, i) => i !== fieldIndex);
    updateDocument(doc.id, { fields: newFields });
    setOpenMenuIndex(null);
  };

  const handleDeleteMissingField = (fieldIndex) => {
    const newMissingFields = doc.missingFields.filter((_, i) => i !== fieldIndex);
    updateDocument(doc.id, { missingFields: newMissingFields });
    setOpenMissingMenuIndex(null);
  };

  const handleDuplicateField = (fieldIndex) => {
    const field = doc.fields[fieldIndex];
    const newField = { ...field, name: `${field.name}_copy` };
    const newFields = [...doc.fields];
    newFields.splice(fieldIndex + 1, 0, newField);
    updateDocument(doc.id, { fields: newFields });
    setOpenMenuIndex(null);
  };

  const handleMoveFieldUp = (fieldIndex) => {
    if (fieldIndex === 0) return;
    const newFields = [...doc.fields];
    [newFields[fieldIndex - 1], newFields[fieldIndex]] = [newFields[fieldIndex], newFields[fieldIndex - 1]];
    updateDocument(doc.id, { fields: newFields });
    setOpenMenuIndex(null);
  };

  const handleMoveFieldDown = (fieldIndex) => {
    if (fieldIndex >= doc.fields.length - 1) return;
    const newFields = [...doc.fields];
    [newFields[fieldIndex], newFields[fieldIndex + 1]] = [newFields[fieldIndex + 1], newFields[fieldIndex]];
    updateDocument(doc.id, { fields: newFields });
    setOpenMenuIndex(null);
  };

  const handleAddField = ({ name, description }) => {
    const newField = {
      name,
      type: 'String',
      description: description || '—',
      hasInfo: false,
    };
    updateDocument(doc.id, {
      fields: [...doc.fields, newField],
    });
  };

  const handleEditField = ({ name, description }) => {
    if (editFieldIndex === null) return;
    const newFields = [...doc.fields];
    newFields[editFieldIndex] = {
      ...newFields[editFieldIndex],
      name,
      description: description || '—',
    };
    updateDocument(doc.id, { fields: newFields });
    setEditFieldIndex(null);
  };

  const filteredFields = useMemo(() => {
    if (!fieldSearch.trim()) return doc.fields;
    const q = fieldSearch.toLowerCase();
    return doc.fields.filter(f =>
      f.name.toLowerCase().includes(q) ||
      (f.description && f.description.toLowerCase().includes(q)) ||
      (f.type && f.type.toLowerCase().includes(q))
    );
  }, [doc.fields, fieldSearch]);

  return (
    <div className="flex-1 flex flex-col overflow-y-auto">
      {/* Content */}
      <div className="flex pb-8 flex-1 items-start" style={{ paddingLeft: 40, paddingRight: 32, paddingTop: 21 }}>
        {/* Left Column — centered in remaining space */}
        <div className="flex-1 flex justify-center min-w-0">
          <div className="flex flex-col gap-6 w-full max-w-[900px]">

      {/* Header */}
      <header className="flex items-center gap-4">
        <button
          onClick={() => window.history.length > 1 ? navigate(-1) : navigate('/')}
          className="flex items-center justify-center w-10 h-10 rounded-lg bg-[rgba(25,25,25,0.05)] border-none cursor-pointer hover:bg-[rgba(25,25,25,0.1)] transition-colors shrink-0"
        >
          <img src={`${import.meta.env.BASE_URL}assets/icon-arrow-left.svg`} alt="Back" className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <h1 className="m-0 truncate" style={{ fontWeight: 500, fontSize: 30, lineHeight: '36px', letterSpacing: '-0.3px', color: '#191919' }}>
            {doc.fullPath || doc.name}
          </h1>
        </div>
      </header>

      {/* Toolbar chips */}
      <div className="flex items-center gap-2">
        <button
          className={`px-3 h-10 rounded-xl text-sm font-medium leading-[18px] tracking-[0.14px] cursor-pointer transition-colors ${
            activeTab === 'description'
              ? 'border-[1.4px] border-[#191919] bg-transparent text-[#191919]'
              : 'border-none bg-[rgba(25,25,25,0.05)] text-[#c8c8c8] hover:bg-[rgba(25,25,25,0.1)]'
          }`}
          onClick={() => setActiveTab('description')}
        >
          Описание
        </button>
        <button
          className={`px-3 h-10 rounded-xl text-sm font-medium leading-[18px] tracking-[0.14px] cursor-pointer transition-colors ${
            activeTab === 'dependencies'
              ? 'border-[1.4px] border-[#191919] bg-transparent text-[#191919]'
              : 'border-none bg-[rgba(25,25,25,0.05)] text-[#c8c8c8] hover:bg-[rgba(25,25,25,0.1)]'
          }`}
          onClick={() => setActiveTab('dependencies')}
        >
          Зависимость
        </button>
      </div>

          {/* Navigator — DWH pull status (shown when dwhPending or dwhComplete) */}
          {(doc.dwhPending || doc.dwhComplete) && (
            <DwhStatusNavigator complete={!!doc.dwhComplete} />
          )}

          {activeTab === 'description' && (<>
          {/* Contextual Notification — DWH Warning (only for docs not yet in DWH and not pending) */}
          {doc.inDwh === false && !doc.dwhPending && !doc.dwhComplete && (
          <div className="flex items-start rounded-xl border border-[rgba(25,25,25,0.2)] px-5">
            <div className="flex items-start pt-3 pr-2.5 shrink-0">
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <path d="M9 1.5L16.5 15H1.5L9 1.5Z" fill="#E8A530" stroke="#E8A530" strokeWidth="1.2" strokeLinejoin="round"/>
                <path d="M9 7V10.5" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
                <circle cx="9" cy="12.5" r="0.75" fill="white"/>
              </svg>
            </div>
            <div className="flex flex-col gap-2 flex-1 py-3">
              <div className="flex flex-col gap-1.5">
                <span className="text-sm font-medium text-[#191919] leading-[18px] tracking-[0.14px]">
                  Данные из этой таблицы еще не затянуты в DWH
                </span>
                <span className="text-sm text-[#191919] leading-[18px] tracking-[0.14px]">
                  Описание того что это значит
                </span>
              </div>
              <button
                className="self-start bg-transparent border-none p-0 cursor-pointer text-sm font-medium text-[#835de1] leading-[18px] tracking-[0.14px] hover:underline"
                onClick={() => navigate(`/uploads/create?docId=${id}`)}
              >
                Загрузить в DWH
              </button>
            </div>
          </div>
          )}

          {/* Description Card — always visible */}
          <div
            className="bg-white rounded-[20px] shadow-[0px_4px_8px_rgba(0,0,0,0.05)] p-5"
            style={!doc.descriptionFull ? { border: '2px solid #835de1' } : undefined}
          >
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h3 className="m-0" style={{ fontWeight: 500, fontSize: 18, lineHeight: '22px', color: '#191919' }}>
                  Описание таблицы
                </h3>
                {!doc.descriptionFull && !suggestedTableDesc && (
                  <button
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border-none cursor-pointer transition-colors bg-[rgba(131,93,225,0.08)] hover:bg-[rgba(131,93,225,0.15)] text-[#835de1] disabled:opacity-60 disabled:cursor-default"
                    style={{ fontSize: 13, fontWeight: 500, lineHeight: '16px' }}
                    disabled={generatingTableDesc}
                    onClick={() => {
                      setGeneratingTableDesc(true);
                      setTimeout(() => {
                        const generatedDesc = `Таблица ${doc.name} содержит данные для аналитических целей. Используется для построения отчётности и витрин данных в DWH.`;
                        setSuggestedTableDesc(generatedDesc);
                        setGeneratingTableDesc(false);
                      }, 1500);
                    }}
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

              {/* Suggested description — accept/reject */}
              {suggestedTableDesc && (
                <div className="bg-[rgba(131,93,225,0.06)] rounded-xl px-5 py-4">
                  <div className="flex flex-col gap-3">
                    <span className="text-base text-[#835de1] leading-5 tracking-[0.16px] italic">
                      {suggestedTableDesc}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        className="flex items-center gap-1 px-2.5 py-1 rounded-md border-none cursor-pointer text-xs font-medium transition-colors bg-[#835de1] text-white hover:bg-[#6b45c9]"
                        onClick={() => {
                          updateDocument(doc.id, { descriptionFull: suggestedTableDesc });
                          setSuggestedTableDesc(null);
                          showAlert('Описание таблицы принято');
                        }}
                      >
                        <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2 6L5 9L10 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                        Принять
                      </button>
                      <button
                        className="flex items-center gap-1 px-2.5 py-1 rounded-md border border-[#c4c4c4] cursor-pointer text-xs font-medium transition-colors bg-white text-[#676767] hover:bg-[rgba(25,25,25,0.05)] hover:text-[#191919]"
                        onClick={() => {
                          setSuggestedTableDesc(null);
                        }}
                      >
                        <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M3 3L9 9M9 3L3 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
                        Отклонить
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Textarea for description — always visible */}
              <div className="bg-[rgba(25,25,25,0.05)] rounded-xl overflow-hidden">
                <div className="flex flex-col px-5 pt-3 min-h-[108px]">
                  <textarea
                    key={doc.id + '-' + (doc.descriptionFull || '')}
                    defaultValue={doc.descriptionFull || ''}
                    placeholder="Введите описание таблицы..."
                    className="w-full bg-transparent border-none outline-none text-base text-[#191919] leading-5 tracking-[0.16px] p-0 m-0 resize-none min-h-[80px] placeholder:text-[#949494]"
                    style={{ fontFamily: 'inherit' }}
                    onBlur={(e) => {
                      const val = e.target.value.trim();
                      if (val !== (doc.descriptionFull || '')) {
                        updateDocument(doc.id, { descriptionFull: val });
                        if (val) showAlert('Описание таблицы сохранено');
                      }
                    }}
                  />
                </div>
                <div className="flex items-center justify-end px-5 py-2 relative">
                  <div className="absolute top-0 left-0 right-0" style={{ height: '0.5px', backgroundColor: 'rgba(25,25,25,0.2)' }} />
                  <span className="text-xs text-[rgba(25,25,25,0.45)] leading-[15px] tracking-[0.12px] text-right">
                    {(doc.descriptionFull || '').length} / 5 000
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Fields Table Card */}
          <div className="bg-white rounded-[20px] shadow-[0px_4px_8px_rgba(0,0,0,0.05)] p-5">
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <h3 className="m-0 py-3" style={{ fontWeight: 500, fontSize: 18, lineHeight: '22px', color: '#191919' }}>
                  Описание полей
                </h3>
                {doc.fields.some(f => !f.description || f.description === '—' || f.description.trim() === '') && (
                  <button
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border-none cursor-pointer transition-colors bg-[rgba(131,93,225,0.08)] hover:bg-[rgba(131,93,225,0.15)] text-[#835de1] disabled:opacity-60 disabled:cursor-default"
                    style={{ fontSize: 13, fontWeight: 500, lineHeight: '16px' }}
                    disabled={generatingFieldDescs}
                    onClick={() => {
                      setGeneratingFieldDescs(true);
                      setTimeout(() => {
                        const suggestions = {};
                        doc.fields.forEach((f, idx) => {
                          if (!f.description || f.description === '—' || f.description.trim() === '') {
                            suggestions[idx] = generateFieldDescription(f.name);
                          }
                        });
                        setSuggestedDescriptions(suggestions);
                        setGeneratingFieldDescs(false);
                      }, 1500);
                    }}
                  >
                    {generatingFieldDescs ? (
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

            {doc.fields.length > 0 && (
              <>
            {/* Search */}
            <div className="w-full">
              <div className="flex items-center bg-[rgba(25,25,25,0.05)] rounded-lg h-10 px-3">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="w-5 h-5 mr-2 shrink-0">
                  <circle cx="9" cy="9" r="6" stroke="#949494" strokeWidth="1.5"/>
                  <path d="M13.5 13.5L17 17" stroke="#949494" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
                <input
                  type="text"
                  value={fieldSearch}
                  onChange={(e) => setFieldSearch(e.target.value)}
                  placeholder="Поиск"
                  className="flex-1 bg-transparent border-none outline-none text-sm text-[#191919] leading-[18px] tracking-[0.14px] placeholder:text-[#949494]"
                />
              </div>
            </div>

            {/* Table */}
            <div className="rounded-xl overflow-hidden">
              {/* Header */}
              <div className="flex gap-[2px] rounded-t-xl overflow-hidden">
                <div className="w-[300px] bg-[rgba(25,25,25,0.05)] px-5 py-2 flex items-center gap-3">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="shrink-0">
                    <path d="M4 6L8 10L12 6" stroke="#191919" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  <span className="text-xs font-medium text-[#191919] leading-[15px] tracking-[0.12px]">
                    Название
                  </span>
                </div>
                <div className="flex-1 bg-[rgba(25,25,25,0.05)] px-5 py-2">
                  <span className="text-xs font-medium text-[#191919] leading-[15px] tracking-[0.12px]">
                    Описание
                  </span>
                </div>
              </div>

              {/* Rows */}
              {filteredFields.map((row, i) => {
                const realIndex = doc.fields.indexOf(row);
                const isLast = i === filteredFields.length - 1;
                const isNearBottom = i >= filteredFields.length - 2;
                const isEmpty = !row.description || row.description === '—' || row.description.trim() === '';
                const isHighlighted = highlightFields.has(row.name);
                const hasLinks = getFieldLinks(row.name).length > 0;
                return (
                  <div
                    key={i}
                    ref={el => {
                      if (isHighlighted && el && !hasScrolledToHighlight.current) {
                        hasScrolledToHighlight.current = true;
                        setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'center' }), 300);
                      }
                    }}
                    className={`flex gap-[2px] mt-[2px] ${isHighlighted ? 'rounded-lg relative z-10' : ''}`}
                    style={isHighlighted ? {
                      boxShadow: '0 0 0 3px #835de1',
                      borderRadius: '12px',
                      animation: 'highlightPulse 2.5s ease-out',
                    } : {}}
                  >
                    <div className={`w-[300px] px-5 py-2.5 relative ${isLast ? 'rounded-bl-xl' : ''}`} style={isHighlighted ? { backgroundColor: 'rgba(131, 93, 225, 0.1)' } : { backgroundColor: 'rgba(25, 25, 25, 0.05)' }}>
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2">
                          {/* Collection checkbox — temporarily hidden */}
                          <button
                            style={{ display: 'none' }}
                            className={`w-[18px] h-[18px] rounded border-[1.5px] flex items-center justify-center shrink-0 cursor-pointer transition-all ${
                              isInCollection(doc.id, row.name)
                                ? 'bg-[#835de1] border-[#835de1]'
                                : 'bg-white border-[#c4c4c4] hover:border-[#835de1]'
                            }`}
                            onClick={(e) => {
                              e.stopPropagation();
                              if (isInCollection(doc.id, row.name)) {
                                removeFromCollection(doc.id, row.name);
                              } else {
                                addToCollection({
                                  docId: doc.id,
                                  docName: doc.name,
                                  fieldName: row.name,
                                  fieldType: row.type,
                                  fieldDescription: row.description || '',
                                });
                              }
                            }}
                          >
                            {isInCollection(doc.id, row.name) && (
                              <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                                <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                              </svg>
                            )}
                          </button>
                          <span className="text-base font-medium text-[#191919] leading-5 tracking-[0.16px]">
                            {row.name}
                          </span>
                          {(() => {
                            const links = getFieldLinks(row.name);
                            if (links.length === 0) return null;
                            const origin = tableOrigins?.[doc.id];
                            const originDoc = origin ? documents.find(d => d.id === origin.sourceDocId) : null;
                            return (
                              <DropdownSelect
                                sourceDoc={originDoc ? { id: originDoc.id, name: originDoc.name, circles: originDoc.circles } : null}
                                links={links.map(l => ({
                                  targetDocId: l.targetDocId,
                                  targetDoc: l.targetDoc ? { name: l.targetDoc.name, circles: l.targetDoc.circles } : null,
                                  targetField: l.targetField,
                                  joinType: l.joinType,
                                  description: l.description,
                                }))}
                                documents={documents}
                                onNavigate={(docId, fieldName) => {
                                  if (fieldName) {
                                    navigate(`/document/${docId}?highlight=${encodeURIComponent(fieldName)}`);
                                  } else {
                                    navigate(`/document/${docId}`);
                                  }
                                }}
                              />
                            );
                          })()}
                        </div>
                        <span className="text-sm text-[#676767] leading-[18px] tracking-[0.14px]">
                          {row.type}
                        </span>
                      </div>

                    </div>
                    <div
                      className={`flex-1 px-5 py-3.5 flex items-start gap-2 cursor-text bg-[rgba(25,25,25,0.05)] ${isLast ? '' : ''}`}
                      onClick={(e) => {
                        if (suggestedDescriptions[realIndex]) return;
                        if (!isEmpty && inlineEditIndex !== realIndex) {
                          setInlineEditIndex(realIndex);
                        } else {
                          const ta = e.currentTarget.querySelector('textarea');
                          if (ta) ta.focus();
                        }
                      }}
                    >
                      {suggestedDescriptions[realIndex] ? (
                        <div className="flex-1 flex flex-col gap-2">
                          <span className="text-base text-[#835de1] leading-5 tracking-[0.16px] italic">
                            {suggestedDescriptions[realIndex]}
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              className="flex items-center gap-1 px-2.5 py-1 rounded-md border-none cursor-pointer text-xs font-medium transition-colors bg-[#835de1] text-white hover:bg-[#6b45c9]"
                              onClick={(e) => {
                                e.stopPropagation();
                                const newFields = [...doc.fields];
                                newFields[realIndex] = { ...newFields[realIndex], description: suggestedDescriptions[realIndex] };
                                updateDocument(doc.id, { fields: newFields });
                                setSuggestedDescriptions(prev => { const next = { ...prev }; delete next[realIndex]; return next; });
                              }}
                            >
                              <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2 6L5 9L10 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                              Принять
                            </button>
                            <button
                              className="flex items-center gap-1 px-2.5 py-1 rounded-md border border-[#c4c4c4] cursor-pointer text-xs font-medium transition-colors bg-white text-[#676767] hover:bg-[rgba(25,25,25,0.05)] hover:text-[#191919]"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSuggestedDescriptions(prev => { const next = { ...prev }; delete next[realIndex]; return next; });
                              }}
                            >
                              <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M3 3L9 9M9 3L3 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
                              Отклонить
                            </button>
                          </div>
                        </div>
                      ) : isEmpty || inlineEditIndex === realIndex ? (
                        <>
                          <textarea
                            ref={(el) => {
                              if (el && inlineEditIndex === realIndex && !isEmpty) {
                                el.focus();
                                // Ставим курсор в конец
                                el.selectionStart = el.value.length;
                                el.selectionEnd = el.value.length;
                              }
                            }}
                            defaultValue={inlineEditIndex === realIndex && !isEmpty ? row.description : ''}
                            placeholder="Добавить описание..."
                            className="flex-1 bg-transparent border-none outline-none text-base text-[#191919] leading-5 tracking-[0.16px] placeholder:text-[#949494] p-0 m-0 resize-none"
                            rows={1}
                            style={{ overflow: 'hidden', fontFamily: 'inherit' }}
                            onInput={(e) => {
                              e.target.style.height = 'auto';
                              e.target.style.height = e.target.scrollHeight + 'px';
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                const newFields = [...doc.fields];
                                newFields[realIndex] = { ...newFields[realIndex], description: e.target.value.trim() };
                                updateDocument(doc.id, { fields: newFields });
                                setInlineEditIndex(null);
                              }
                              if (e.key === 'Escape') {
                                setInlineEditIndex(null);
                              }
                            }}
                            onBlur={(e) => {
                              const val = e.target.value.trim();
                              const newFields = [...doc.fields];
                              newFields[realIndex] = { ...newFields[realIndex], description: val };
                              updateDocument(doc.id, { fields: newFields });
                              setInlineEditIndex(null);
                            }}
                          />
                          {isEmpty && inlineEditIndex !== realIndex && (
                            <>
                              <WarningTooltip />
                              <button
                                className="shrink-0 border-none bg-transparent cursor-pointer p-0 flex items-center transition-colors text-[#c4c4c4] hover:text-[#835de1] disabled:cursor-default"
                                title="Сгенерировать описание"
                                disabled={generatingFieldIndex === realIndex}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setGeneratingFieldIndex(realIndex);
                                  setTimeout(() => {
                                    setSuggestedDescriptions(prev => ({
                                      ...prev,
                                      [realIndex]: generateFieldDescription(row.name),
                                    }));
                                    setGeneratingFieldIndex(null);
                                  }, 1500);
                                }}
                              >
                                {generatingFieldIndex === realIndex ? (
                                  <span className="inline-block w-[18px] h-[18px] border-2 border-[#835de1] border-t-transparent rounded-full animate-spin" />
                                ) : (
                                  <svg width="18" height="18" viewBox="0 0 16 16" fill="none">
                                    <path d="M8 1L9.5 5.5L14 7L9.5 8.5L8 13L6.5 8.5L2 7L6.5 5.5L8 1Z" fill="currentColor" opacity="0.9"/>
                                    <path d="M12.5 1.5L13.25 3.5L15 4L13.25 4.5L12.5 6.5L11.75 4.5L10 4L11.75 3.5L12.5 1.5Z" fill="currentColor" opacity="0.6"/>
                                  </svg>
                                )}
                              </button>
                            </>
                          )}
                        </>
                      ) : (
                        <>
                          <span className="text-base text-[#191919] leading-5 tracking-[0.16px] flex-1 break-words">
                            {row.description}
                          </span>
                        </>
                      )}
                    </div>
                    <div className={`bg-[rgba(25,25,25,0.05)] px-3 py-3.5 flex items-center relative ${isLast ? 'rounded-br-xl' : ''}`}>
                      <button
                        className="border-none bg-transparent cursor-pointer p-0"
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenMissingMenuIndex(null);
                          setOpenMenuIndex(openMenuIndex === realIndex ? null : realIndex);
                        }}
                      >
                        <img src={`${import.meta.env.BASE_URL}assets/icon-dots-three.svg`} alt="" className="w-5 h-5" />
                      </button>
                      {openMenuIndex === realIndex && (
                        <div
                          className="absolute right-full top-0 mr-1 z-50 bg-white rounded-xl shadow-[0px_20px_40px_rgba(0,0,0,0.1)] py-2.5 min-w-[255px]"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            className="flex items-center gap-3 w-full px-5 py-2.5 text-base font-medium text-[#191919] leading-5 tracking-[0.16px] bg-transparent border-none cursor-pointer hover:bg-[rgba(25,25,25,0.05)] transition-colors text-left"
                            onClick={() => {
                              setEditFieldIndex(realIndex);
                              setOpenMenuIndex(null);
                            }}
                          >
                            <img src={`${import.meta.env.BASE_URL}assets/icon-pencil-3.svg`} alt="" className="w-6 h-6" style={{ filter: 'brightness(0)' }} />
                            Редактировать
                          </button>
                          <button
                            className="flex items-center gap-3 w-full px-5 py-2.5 text-base font-semibold text-[#d74b4b] leading-5 tracking-[0.16px] bg-transparent border-none cursor-pointer hover:bg-[rgba(215,75,75,0.05)] transition-colors text-left"
                            onClick={() => handleDeleteField(realIndex)}
                          >
                            <img src={`${import.meta.env.BASE_URL}assets/icon-trash-red.svg`} alt="" className="w-6 h-6" />
                            Удалить
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Missing Fields — only for docs already in DWH */}
            {doc.inDwh !== false && doc.missingFields.length > 0 && (
              <div className="flex flex-col gap-1 py-2.5 mt-2">
                <div className="flex flex-col gap-0.5 py-2">
                  <span className="text-sm font-medium text-[#191919] leading-5 tracking-[0.14px]">Поля которых нет в таблице</span>
                  <span className="text-xs text-[#676767] leading-[15px] tracking-[0.12px]">Обратитесь к автору таблицы или удалите их</span>
                </div>
                <div className="flex flex-col gap-0.5 rounded-xl">
                  {doc.missingFields.map((field, i) => {
                    const isFirstMissing = i === 0;
                    const isLastMissing = i === doc.missingFields.length - 1;
                    return (
                    <div key={i} className="flex gap-[2px]">
                      <div className={`w-[300px] bg-[rgba(25,25,25,0.05)] px-5 py-2.5 ${isFirstMissing ? 'rounded-tl-xl' : ''} ${isLastMissing ? 'rounded-bl-xl' : ''}`}>
                        <div className="flex flex-col gap-0.5">
                          <span className="text-base text-[#191919] leading-5 tracking-[0.16px]">{field.name}</span>
                          <span className="text-sm text-[#676767] leading-[18px] tracking-[0.14px]">{field.type}</span>
                        </div>
                      </div>
                      <div className="flex-1 bg-[rgba(25,25,25,0.05)] px-5 py-2.5 flex items-center">
                        <span className="text-base text-[#191919] leading-5 tracking-[0.16px]">{field.description}</span>
                      </div>
                      <div className={`bg-[rgba(25,25,25,0.05)] px-3 py-2.5 flex items-center relative ${isFirstMissing ? 'rounded-tr-xl' : ''} ${isLastMissing ? 'rounded-br-xl' : ''}`}>
                        <button
                          className="border-none bg-transparent cursor-pointer p-0"
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenMenuIndex(null);
                            setOpenMissingMenuIndex(openMissingMenuIndex === i ? null : i);
                          }}
                        >
                          <img src={`${import.meta.env.BASE_URL}assets/icon-dots-three.svg`} alt="" className="w-5 h-5" />
                        </button>
                        {openMissingMenuIndex === i && (
                          <div
                            className="absolute right-full top-0 mr-1 z-50 bg-white rounded-xl shadow-[0px_20px_40px_rgba(0,0,0,0.1)] py-2.5 min-w-[255px]"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              className="flex items-center gap-3 w-full px-5 py-2.5 text-base font-semibold text-[#d74b4b] leading-5 tracking-[0.16px] bg-transparent border-none cursor-pointer hover:bg-[rgba(215,75,75,0.05)] transition-colors text-left"
                              onClick={() => handleDeleteMissingField(i)}
                            >
                              <img src={`${import.meta.env.BASE_URL}assets/icon-trash-red.svg`} alt="" className="w-6 h-6" />
                              Удалить
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                    );
                  })}
                </div>
              </div>
            )}

              </>
            )}

            {/* Add Field */}
            <div className="bg-[rgba(25,25,25,0.05)] rounded-xl px-5 py-4 mt-4 w-[300px]">
              <div>
                <div className="flex items-center gap-3 cursor-pointer" onClick={() => setIsAddFieldOpen(true)}>
                  <img src={`${import.meta.env.BASE_URL}assets/icon-plus-circle.svg`} alt="" className="w-6 h-6" />
                  <span className="text-base font-medium text-[#835de1] leading-5 tracking-[0.16px]">Добавить поле</span>
                </div>
              </div>
            </div>
          </div>
          </div>

          {/* Discussions Card */}
          {doc.inDwh === false ? (
            <div className="bg-white rounded-[20px] shadow-[0px_4px_16px_rgba(0,0,0,0.05)] p-5">
              <div className="flex items-center justify-between mb-2">
                <h3 className="ts-500-l m-0" style={{ color: 'var(--primitive-primary)' }}>
                  Обсуждения
                </h3>
                <span className="text-xs text-[#676767] leading-[15px] tracking-[0.12px]">
                  Канал: #{doc.name}
                </span>
              </div>
              <p className="text-sm text-[#676767] leading-[18px] tracking-[0.14px] m-0 mb-4">
                Вопросы и ответы по таблице. Новые темы автоматически отправляются в канал мессенджера с тегом <span className="font-medium text-[#835de1]">#{doc.name}</span>
              </p>
              <div className="bg-[rgba(25,25,25,0.05)] rounded-xl px-5 py-4 w-[300px]">
                <div
                  className="flex items-center gap-3 cursor-pointer"
                  onClick={() => setIsNewTopicOpen(true)}
                >
                  <img src={`${import.meta.env.BASE_URL}assets/icon-plus-circle.svg`} alt="" className="w-6 h-6" />
                  <span className="text-base font-medium text-[#835de1] leading-5 tracking-[0.16px]">Создать тему обсуждения</span>
                </div>
              </div>
            </div>
          ) : (
          <div className="bg-white rounded-[20px] shadow-[0px_4px_16px_rgba(0,0,0,0.05)] p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <h3 className="ts-500-l m-0" style={{ color: 'var(--primitive-primary)' }}>
                  Обсуждения
                </h3>
                {(doc.discussions || []).length > 0 && (
                  <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#835de1] text-xs font-medium text-white">
                    {(doc.discussions || []).length}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-[#676767] leading-[15px] tracking-[0.12px]">
                  Канал: #{doc.name}
                </span>
              </div>
            </div>

            {/* Subtitle */}
            <p className="text-sm text-[#676767] leading-[18px] tracking-[0.14px] m-0 mb-5">
              Вопросы и ответы по таблице. Новые темы автоматически отправляются в канал мессенджера с тегом <span className="font-medium text-[#835de1]">#{doc.name}</span>
            </p>

            {/* Discussion threads */}
            {(doc.discussions || []).length > 0 && (
              <div className="flex flex-col gap-2 mb-4">
                {(doc.discussions || []).map((discussion) => {
                  const isExpanded = expandedDiscussion === discussion.id;
                  const isResolved = discussion.status === 'resolved';
                  return (
                    <div key={discussion.id} className="rounded-xl border border-[rgba(25,25,25,0.1)] overflow-hidden">
                      {/* Thread header */}
                      <div
                        className="flex items-center gap-3 px-5 py-3.5 cursor-pointer hover:bg-[rgba(25,25,25,0.02)] transition-colors"
                        onClick={() => setExpandedDiscussion(isExpanded ? null : discussion.id)}
                      >
                        {/* Status indicator */}
                        <div className={`w-2.5 h-2.5 rounded-full shrink-0 ${isResolved ? 'bg-[#5cad9a]' : 'bg-[#835de1]'}`} />
                        
                        {/* Author avatar */}
                        <div className="w-8 h-8 rounded-full bg-[#e1e1e1] overflow-hidden shrink-0">
                          <img src={`${import.meta.env.BASE_URL}${discussion.authorAvatar}`} alt="" className="w-full h-full object-cover" />
                        </div>

                        {/* Title & meta */}
                        <div className="flex flex-col gap-0.5 flex-1 min-w-0">
                          <span className="text-base font-medium text-[#191919] leading-5 tracking-[0.16px] truncate">
                            {discussion.title}
                          </span>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-[#676767] leading-[15px] tracking-[0.12px]">
                              {discussion.author}
                            </span>
                            <span className="text-xs text-[#949494]">·</span>
                            <span className="text-xs text-[#949494] leading-[15px] tracking-[0.12px]">
                              {discussion.createdAt}
                            </span>
                          </div>
                        </div>

                        {/* Messages count & status */}
                        <div className="flex items-center gap-3 shrink-0">
                          <div className="flex items-center gap-1.5">
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                              <path d="M2 3C2 2.44772 2.44772 2 3 2H13C13.5523 2 14 2.44772 14 3V10C14 10.5523 13.5523 11 13 11H9.5L6 14V11H3C2.44772 11 2 10.5523 2 10V3Z" stroke="#949494" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                            <span className="text-xs text-[#949494] font-medium">{discussion.messages.length}</span>
                          </div>
                          {isResolved && (
                            <span className="inline-flex items-center px-2 h-5 rounded-md bg-[rgba(92,173,154,0.1)] text-xs font-medium text-[#5cad9a]">
                              Решено
                            </span>
                          )}
                          <svg
                            width="16" height="16" viewBox="0 0 16 16" fill="none"
                            className={`transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}
                          >
                            <path d="M4 6L8 10L12 6" stroke="#676767" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        </div>
                      </div>

                      {/* Expanded thread messages */}
                      {isExpanded && (
                        <div className="border-t border-[rgba(25,25,25,0.08)]">
                          <div className="flex flex-col gap-0">
                            {discussion.messages.map((msg, mi) => (
                              <div key={mi} className={`flex gap-3 px-5 py-3 ${mi > 0 ? 'border-t border-[rgba(25,25,25,0.05)]' : ''}`}>
                                <div className="w-8 h-8 rounded-full bg-[#e1e1e1] overflow-hidden shrink-0 mt-0.5">
                                  <img src={`${import.meta.env.BASE_URL}${msg.avatar}`} alt="" className="w-full h-full object-cover" />
                                </div>
                                <div className="flex flex-col gap-1 flex-1 min-w-0">
                                  <div className="flex items-center gap-2">
                                    <span className="text-sm font-medium text-[#191919] leading-[18px]">{msg.author}</span>
                                    <span className="text-xs text-[#949494] leading-[15px]">{msg.time}</span>
                                  </div>
                                  <p className="text-sm text-[#191919] leading-[20px] tracking-[0.14px] m-0">{msg.text}</p>
                                </div>
                              </div>
                            ))}
                          </div>

                          {/* Reply input */}
                          <div className="px-5 py-3 border-t border-[rgba(25,25,25,0.08)] bg-[rgba(25,25,25,0.02)]">
                            <div className="flex items-start gap-3">
                              <div className="w-8 h-8 rounded-full bg-[#e1e1e1] overflow-hidden shrink-0">
                                <img src={`${import.meta.env.BASE_URL}assets/avatar-girl-2.jpg`} alt="" className="w-full h-full object-cover" />
                              </div>
                              <div className="flex-1 flex gap-2">
                                <textarea
                                  value={replyText}
                                  onChange={(e) => setReplyText(e.target.value)}
                                  placeholder="Написать ответ..."
                                  className="flex-1 bg-white border border-[rgba(25,25,25,0.12)] rounded-lg px-3 py-2 text-sm text-[#191919] leading-[18px] tracking-[0.14px] placeholder:text-[#949494] resize-none outline-none focus:border-[#835de1] transition-colors"
                                  rows={1}
                                  style={{ fontFamily: 'inherit' }}
                                  onInput={(e) => {
                                    e.target.style.height = 'auto';
                                    e.target.style.height = Math.min(e.target.scrollHeight, 100) + 'px';
                                  }}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter' && !e.shiftKey && replyText.trim()) {
                                      e.preventDefault();
                                      const discussions = [...(doc.discussions || [])];
                                      const dIdx = discussions.findIndex(d => d.id === discussion.id);
                                      if (dIdx !== -1) {
                                        discussions[dIdx] = {
                                          ...discussions[dIdx],
                                          messages: [
                                            ...discussions[dIdx].messages,
                                            {
                                              author: 'Бесстрашный исследователь',
                                              avatar: 'assets/avatar-girl-2.jpg',
                                              text: replyText.trim(),
                                              time: 'только что',
                                            },
                                          ],
                                        };
                                        updateDocument(doc.id, { discussions });
                                        setReplyText('');
                                        showAlert('Ответ отправлен в тред и в канал мессенджера');
                                      }
                                    }
                                  }}
                                />
                                <button
                                  onClick={() => {
                                    if (!replyText.trim()) return;
                                    const discussions = [...(doc.discussions || [])];
                                    const dIdx = discussions.findIndex(d => d.id === discussion.id);
                                    if (dIdx !== -1) {
                                      discussions[dIdx] = {
                                        ...discussions[dIdx],
                                        messages: [
                                          ...discussions[dIdx].messages,
                                          {
                                            author: 'Бесстрашный исследователь',
                                            avatar: 'assets/avatar-girl-2.jpg',
                                            text: replyText.trim(),
                                            time: 'только что',
                                          },
                                        ],
                                      };
                                      updateDocument(doc.id, { discussions });
                                      setReplyText('');
                                      showAlert('Ответ отправлен в тред и в канал мессенджера');
                                    }
                                  }}
                                  className="self-end flex items-center justify-center w-9 h-9 rounded-lg bg-[#835de1] border-none cursor-pointer hover:bg-[#7249d1] transition-colors shrink-0 disabled:opacity-40 disabled:cursor-default"
                                  disabled={!replyText.trim()}
                                >
                                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                                    <path d="M2 9L16 2L12 16L9 10L2 9Z" fill="white" stroke="white" strokeWidth="1.2" strokeLinejoin="round"/>
                                  </svg>
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Empty state */}
            {(doc.discussions || []).length === 0 && !isNewTopicOpen && (
              <div className="flex flex-col items-center py-8 text-center">
                <svg width="48" height="48" viewBox="0 0 48 48" fill="none" className="mb-3 opacity-30">
                  <path d="M6 9C6 7.34315 7.34315 6 9 6H39C40.6569 6 42 7.34315 42 9V30C42 31.6569 40.6569 33 39 33H28.5L18 42V33H9C7.34315 33 6 31.6569 6 30V9Z" stroke="#191919" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                  <circle cx="16" cy="19.5" r="2" fill="#191919"/>
                  <circle cx="24" cy="19.5" r="2" fill="#191919"/>
                  <circle cx="32" cy="19.5" r="2" fill="#191919"/>
                </svg>
                <span className="text-sm text-[#949494] leading-[18px]">Обсуждений пока нет</span>
              </div>
            )}

            {/* New topic form */}
            {isNewTopicOpen && (
              <div className="rounded-xl border border-[#835de1] bg-[rgba(131,93,225,0.03)] p-5 mb-4">
                <div className="flex items-center gap-2 mb-4">
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M2.5 5C2.5 4.17157 3.17157 3.5 4 3.5H16C16.8284 3.5 17.5 4.17157 17.5 5V13C17.5 13.8284 16.8284 14.5 16 14.5H11.5L7.5 18V14.5H4C3.17157 14.5 2.5 13.8284 2.5 13V5Z" stroke="#835de1" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  <span className="text-sm font-medium text-[#835de1] leading-[18px]">Новая тема обсуждения</span>
                </div>

                <div className="flex flex-col gap-3">
                  <input
                    type="text"
                    value={newTopicTitle}
                    onChange={(e) => setNewTopicTitle(e.target.value)}
                    placeholder="Заголовок вопроса..."
                    className="w-full bg-white border border-[rgba(25,25,25,0.12)] rounded-lg px-4 py-2.5 text-base text-[#191919] leading-5 tracking-[0.16px] placeholder:text-[#949494] outline-none focus:border-[#835de1] transition-colors"
                    style={{ fontFamily: 'inherit' }}
                  />
                  <textarea
                    value={newTopicMessage}
                    onChange={(e) => setNewTopicMessage(e.target.value)}
                    placeholder="Опишите ваш вопрос подробнее..."
                    className="w-full bg-white border border-[rgba(25,25,25,0.12)] rounded-lg px-4 py-2.5 text-sm text-[#191919] leading-[20px] tracking-[0.14px] placeholder:text-[#949494] resize-none outline-none focus:border-[#835de1] transition-colors"
                    rows={3}
                    style={{ fontFamily: 'inherit' }}
                  />
                  <div className="flex items-center gap-2 px-1">
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                      <path d="M7 1V13M1 7H13" stroke="#835de1" strokeWidth="1.4" strokeLinecap="round"/>
                    </svg>
                    <span className="text-xs text-[#676767] leading-[15px]">
                      Будет отправлено в канал мессенджера с тегом <span className="font-medium text-[#835de1]">#{doc.name}</span>
                    </span>
                  </div>
                  <div className="flex items-center gap-2 justify-end mt-1">
                    <button
                      onClick={() => {
                        setIsNewTopicOpen(false);
                        setNewTopicTitle('');
                        setNewTopicMessage('');
                      }}
                      className="px-4 h-9 rounded-lg border border-[rgba(25,25,25,0.15)] bg-white text-sm font-medium text-[#191919] cursor-pointer hover:bg-[rgba(25,25,25,0.03)] transition-colors"
                    >
                      Отмена
                    </button>
                    <button
                      onClick={() => {
                        if (!newTopicTitle.trim() || !newTopicMessage.trim()) return;
                        const newDiscussion = {
                          id: `d_new_${Date.now()}`,
                          tag: `#${doc.name}`,
                          title: newTopicTitle.trim(),
                          author: 'Бесстрашный исследователь',
                          authorAvatar: 'assets/avatar-girl-2.jpg',
                          createdAt: 'только что',
                          status: 'open',
                          messages: [
                            {
                              author: 'Бесстрашный исследователь',
                              avatar: 'assets/avatar-girl-2.jpg',
                              text: newTopicMessage.trim(),
                              time: 'только что',
                            },
                          ],
                        };
                        updateDocument(doc.id, {
                          discussions: [...(doc.discussions || []), newDiscussion],
                        });
                        setIsNewTopicOpen(false);
                        setNewTopicTitle('');
                        setNewTopicMessage('');
                        setExpandedDiscussion(newDiscussion.id);
                        showAlert('Тема создана и отправлена в канал мессенджера');
                      }}
                      disabled={!newTopicTitle.trim() || !newTopicMessage.trim()}
                      className="px-4 h-9 rounded-lg border-none bg-[#835de1] text-sm font-medium text-white cursor-pointer hover:bg-[#7249d1] transition-colors disabled:opacity-40 disabled:cursor-default"
                    >
                      Создать и отправить в канал
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Create new topic button */}
            {!isNewTopicOpen && (
              <div className="bg-[rgba(25,25,25,0.05)] rounded-xl px-5 py-4 w-[300px]">
                <div
                  className="flex items-center gap-3 cursor-pointer"
                  onClick={() => setIsNewTopicOpen(true)}
                >
                  <img src={`${import.meta.env.BASE_URL}assets/icon-plus-circle.svg`} alt="" className="w-6 h-6" />
                  <span className="text-base font-medium text-[#835de1] leading-5 tracking-[0.16px]">Создать тему обсуждения</span>
                </div>
              </div>
            )}
          </div>
          )}

          {/* Experts Card */}
          {doc.inDwh === false ? (
            <div className="bg-white rounded-[20px] shadow-[0px_4px_16px_rgba(0,0,0,0.05)] p-5">
              <h3 className="ts-500-l m-0 mb-3" style={{ color: 'var(--primitive-primary)' }}>
                Эксперты по документу
              </h3>
              <div className="bg-[rgba(25,25,25,0.05)] rounded-xl px-5 py-4 w-[300px]">
                <div
                  className="flex items-center gap-3 cursor-pointer"
                  onClick={() => {
                    const selfExpert = {
                      name: 'Бесстрашный исследователь',
                      role: 'Эксперт',
                      avatar: 'assets/avatar-girl-2.jpg',
                      isSelf: true,
                    };
                    updateDocument(doc.id, { experts: [...doc.experts, selfExpert] });
                  }}
                >
                  <img src={`${import.meta.env.BASE_URL}assets/icon-plus-circle.svg`} alt="" className="w-6 h-6" />
                  <span className="text-base font-medium text-[#835de1] leading-5 tracking-[0.16px]">Добавить себя как эксперта</span>
                </div>
              </div>
            </div>
          ) : (
          <div className="bg-white rounded-[20px] shadow-[0px_4px_16px_rgba(0,0,0,0.05)] p-5">
            <h3 className="ts-500-l m-0 mb-3" style={{ color: 'var(--primitive-primary)' }}>
              Эксперты по документу
            </h3>

            <div className="flex flex-col gap-0.5">
              {doc.experts.map((expert, i) => (
                <div key={i} className="flex items-center gap-3 py-2">
                  <div className="w-10 h-10 rounded-full bg-[#e1e1e1] overflow-hidden shrink-0">
                    <img src={`${import.meta.env.BASE_URL}${expert.avatar}`} alt="" className="w-full h-full object-cover" />
                  </div>
                  <div className="flex flex-col gap-0.5 flex-1">
                    <span className="text-sm text-[#676767] leading-[18px] tracking-[0.14px]">{expert.role}</span>
                    <span className="text-base font-medium text-[#835de1] leading-5 tracking-[0.16px]">{expert.name}</span>
                  </div>
                  {expert.isSelf && (
                    <button
                      onClick={() => {
                        const newExperts = doc.experts.filter((_, idx) => idx !== i);
                        updateDocument(doc.id, { experts: newExperts });
                      }}
                      className="flex items-center justify-center w-8 h-8 rounded-lg border-none bg-transparent cursor-pointer hover:bg-[rgba(25,25,25,0.05)] transition-colors shrink-0"
                    >
                      <img src={`${import.meta.env.BASE_URL}assets/icon-trash-red.svg`} alt="Удалить" className="w-5 h-5" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Add Expert — скрываем если уже добавлен */}
            {!doc.experts.some(e => e.isSelf) && (
              <div className="bg-[rgba(25,25,25,0.05)] rounded-xl px-5 py-4 mt-3 w-[300px]">
                <div>
                  <div
                    className="flex items-center gap-3 cursor-pointer"
                    onClick={() => {
                      const selfExpert = {
                        name: 'Бесстрашный исследователь',
                        role: 'Эксперт',
                        avatar: 'assets/avatar-girl-2.jpg',
                        isSelf: true,
                      };
                      updateDocument(doc.id, { experts: [...doc.experts, selfExpert] });
                    }}
                  >
                    <img src={`${import.meta.env.BASE_URL}assets/icon-plus-circle.svg`} alt="" className="w-6 h-6" />
                    <span className="text-base font-medium text-[#835de1] leading-5 tracking-[0.16px]">Добавить себя как эксперта</span>
                  </div>
                </div>
              </div>
            )}
          </div>
          )}
          </>)}


          {/* Dependencies Tab Content */}
          {activeTab === 'dependencies' && (
            <DependenciesTabContent doc={doc} />
          )}
          </div>
        </div>

        {/* Right Column — pinned to the right */}
        <div className="w-[280px] shrink-0 flex flex-col gap-5 sticky top-[21px] self-start max-h-[calc(100vh-69px)] overflow-y-auto ml-8">

          {doc.dwhPending ? (
            /* ===== DWH PENDING — Затягивание в процессе (Figma variant 3) ===== */
            <>
              {/* Action buttons row */}
              <div className="flex items-center gap-2 justify-end">
                <button className="flex items-center justify-center w-10 h-10 rounded-lg bg-[rgba(25,25,25,0.05)] border-none cursor-pointer hover:bg-[rgba(25,25,25,0.1)] transition-colors">
                  <img src={`${import.meta.env.BASE_URL}assets/icon-refresh.svg`} alt="Refresh" className="w-5 h-5" />
                </button>
                <button onClick={() => navigate(`/document/${id}/edit`)} className="flex items-center justify-center w-10 h-10 rounded-lg bg-[rgba(25,25,25,0.05)] border-none cursor-pointer hover:bg-[rgba(25,25,25,0.1)] transition-colors">
                  <img src={`${import.meta.env.BASE_URL}assets/icon-pencil.svg`} alt="Edit" className="w-5 h-5" />
                </button>
                <button className="flex items-center justify-center w-10 h-10 rounded-lg bg-[rgba(25,25,25,0.05)] border-none cursor-pointer hover:bg-[rgba(25,25,25,0.1)] transition-colors">
                  <img src={`${import.meta.env.BASE_URL}assets/icon-layer-copy.svg`} alt="Copy" className="w-5 h-5" />
                </button>
              </div>

              {/* DWH entries info block */}
              <div className="flex flex-col pt-2">
                <span className="text-sm leading-[18px] tracking-[0.14px] text-[#676767] py-2">Наличие в DWH</span>
                <div className="flex flex-col">
                  {(doc.dwhEntries || []).map((entry, idx) => (
                    <div key={idx} className="flex items-center gap-3 py-2">
                      <div className="flex-1 flex flex-col gap-[2px]">
                        <span className="text-base font-medium leading-5 tracking-[0.16px] text-[#191919]">{entry.system}</span>
                        <span className="text-sm leading-[18px] tracking-[0.14px] text-[#835de1] cursor-pointer">{entry.table}</span>
                      </div>
                      <div className="flex items-center justify-center w-5 h-5 shrink-0">
                        {entry.status === 'done' ? (
                          <img src={`${import.meta.env.BASE_URL}assets/icon-checkmark-circle.svg`} alt="Done" className="w-5 h-5" />
                        ) : entry.status === 'pending' ? (
                          <img src={`${import.meta.env.BASE_URL}assets/icon-watch.svg`} alt="Pending" className="w-5 h-5" />
                        ) : (
                          <img src={`${import.meta.env.BASE_URL}assets/icon-minus-circle.svg`} alt="None" className="w-5 h-5" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Link to request */}
              {doc.dwhRequestId && (
                <div
                  className="flex items-center gap-3 py-2 cursor-pointer hover:bg-[rgba(25,25,25,0.03)] rounded-lg transition-colors -mx-1 px-1"
                  onClick={() => navigate(`/uploads/request/${doc.dwhRequestId}`)}
                >
                  <div className="flex-1 flex flex-col gap-[2px]">
                    <span className="text-sm leading-[18px] tracking-[0.14px] text-[#676767]">Заявка</span>
                    <span className="text-base font-medium leading-5 tracking-[0.16px] text-[#835de1]">{doc.dwhRequestId}</span>
                  </div>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="shrink-0">
                    <path d="M6 4L10 8L6 12" stroke="#835de1" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
              )}

              {/* Cancel request button + Schedule */}
              <div className="flex flex-col gap-2">
                <div className="flex flex-col pb-[14px]">
                  <button
                    className="w-full h-10 rounded-xl bg-[#835de1] text-white text-sm font-medium leading-[18px] tracking-[0.14px] border-none cursor-pointer hover:bg-[#7249d1] transition-colors"
                    onClick={() => setCancelConfirmOpen(true)}
                  >
                    Отменить заявку
                  </button>
                </div>
                {/* Расписание row */}
                <div className="flex items-center gap-3 py-2 cursor-pointer" onClick={() => setShowSchedule(!showSchedule)}>
                  <span className="flex-1 text-sm leading-[18px] tracking-[0.14px] text-[#676767]">Расписание</span>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className={`shrink-0 transition-transform ${showSchedule ? 'rotate-180' : ''}`}>
                    <path d="M4 6L8 10L12 6" stroke="#191919" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                {showSchedule && (
                  <div className="flex items-center gap-3 py-1 pb-2">
                    <img src={`${import.meta.env.BASE_URL}assets/icon-clock.svg`} alt="" className="w-5 h-5 opacity-60" />
                    <span className="text-sm leading-[18px] tracking-[0.14px] text-[#191919]">Ежедневно в 03:00 MSK</span>
                  </div>
                )}
              </div>

              <div className="h-px bg-[rgba(25,25,25,0.2)]" />

              {/* Создано */}
              <div className="flex flex-col gap-0.5">
                <span className="text-xs leading-[15px] tracking-[0.12px] text-[#676767]">Создано</span>
                <span className="text-sm font-medium leading-[18px] tracking-[0.14px] text-[#191919]">{doc.createdAt || '24.11.2026'}</span>
              </div>

              {/* Статус badge */}
              <div>
                <span className="inline-flex items-center px-2 h-5 rounded-md text-xs font-medium leading-[15px] tracking-[0.12px]"
                  style={{ backgroundColor: '#5cad9a', color: '#fff' }}>
                  Опубликовано
                </span>
              </div>

              <div className="h-px bg-[rgba(25,25,25,0.2)]" />

              {/* Частота обновления */}
              <div className="flex items-center gap-3 py-2">
                <div className="flex-1 flex flex-col gap-[2px]">
                  <span className="text-sm font-medium leading-[18px] tracking-[0.14px] text-[#191919]">Частота обновления</span>
                  <span className="text-sm leading-[18px] tracking-[0.14px] text-[#676767]">Раз в сутки</span>
                </div>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="shrink-0">
                  <path d="M4 6L8 10L12 6" stroke="#191919" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>

              {/* Cancel confirmation modal */}
              {cancelConfirmOpen && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center" style={{ backgroundColor: 'rgba(0,0,0,0.4)' }}>
                  <div className="bg-white rounded-2xl p-6 w-[400px] flex flex-col gap-5 shadow-xl">
                    <h3 className="m-0 text-lg font-semibold text-[#191919] leading-6">Отменить заявку?</h3>
                    <p className="m-0 text-sm text-[#676767] leading-[18px]">
                      Процесс затягивания будет остановлен. Затягивание в GREENPLUM не будет завершено.
                    </p>
                    <div className="flex gap-3">
                      <button className="flex-1 h-10 rounded-xl bg-[rgba(25,25,25,0.05)] text-sm font-medium text-[#191919] border-none cursor-pointer hover:bg-[rgba(25,25,25,0.1)] transition-colors" onClick={() => setCancelConfirmOpen(false)}>
                        Нет, оставить
                      </button>
                      <button className="flex-1 h-10 rounded-xl bg-[#d74b4b] text-white text-sm font-medium border-none cursor-pointer hover:bg-[#c23e3e] transition-colors" onClick={() => { setCancelConfirmOpen(false); updateDocument(id, { dwhPending: false, dwhEntries: (doc.dwhEntries || []).filter(e => e.status === 'done') }); showAlert('Заявка на затягивание отменена'); }}>
                        Да, отменить
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : doc.dwhComplete ? (
            /* ===== DWH COMPLETE — Готово (Figma variant 5) ===== */
            <>
              <div className="flex items-center gap-2 justify-end">
                <button className="flex items-center justify-center w-10 h-10 rounded-lg bg-[rgba(25,25,25,0.05)] border-none cursor-pointer hover:bg-[rgba(25,25,25,0.1)] transition-colors"><img src={`${import.meta.env.BASE_URL}assets/icon-refresh.svg`} alt="" className="w-5 h-5" /></button>
                <button onClick={() => navigate(`/document/${id}/edit`)} className="flex items-center justify-center w-10 h-10 rounded-lg bg-[rgba(25,25,25,0.05)] border-none cursor-pointer hover:bg-[rgba(25,25,25,0.1)] transition-colors"><img src={`${import.meta.env.BASE_URL}assets/icon-pencil.svg`} alt="" className="w-5 h-5" /></button>
                <button className="flex items-center justify-center w-10 h-10 rounded-lg bg-[rgba(25,25,25,0.05)] border-none cursor-pointer hover:bg-[rgba(25,25,25,0.1)] transition-colors"><img src={`${import.meta.env.BASE_URL}assets/icon-layer-copy.svg`} alt="" className="w-5 h-5" /></button>
              </div>
              <div className="flex flex-col pt-2">
                <span className="text-sm leading-[18px] tracking-[0.14px] text-[#676767] py-2">Наличие в DWH</span>
                <div className="flex flex-col">
                  {(doc.dwhEntries || []).map((entry, idx) => (
                    <div key={idx} className="flex items-center gap-3 py-2">
                      <div className="flex-1 flex flex-col gap-[2px]">
                        <span className="text-base font-medium leading-5 tracking-[0.16px] text-[#191919]">{entry.system}</span>
                        <span className="text-sm leading-[18px] tracking-[0.14px] text-[#835de1] cursor-pointer">{entry.table}</span>
                      </div>
                      <img src={`${import.meta.env.BASE_URL}assets/icon-checkmark-circle.svg`} alt="Done" className="w-5 h-5 shrink-0" />
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <div className="pb-[14px]"><button className="w-full h-10 rounded-xl bg-[rgba(25,25,25,0.05)] text-sm font-medium text-[#191919] border-none cursor-pointer hover:bg-[rgba(25,25,25,0.1)] transition-colors" onClick={() => navigate(`/uploads/create?docId=${id}`)}>Затянуть ещё раз</button></div>
                <div className="flex items-center gap-3 py-2 cursor-pointer" onClick={() => setShowPreviousRequests(!showPreviousRequests)}>
                  <span className="flex-1 text-sm leading-[18px] tracking-[0.14px] text-[#676767]">Предыдущие заявки</span>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className={`shrink-0 transition-transform ${showPreviousRequests ? 'rotate-180' : ''}`}><path d="M4 6L8 10L12 6" stroke="#191919" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>
                </div>
                {showPreviousRequests && (<div className="flex flex-col gap-1 pb-2">
                  {requests.filter(r => r.docId === id).length > 0 ? (
                    requests.filter(r => r.docId === id).map(r => {
                      const statusCfg = { pending: { label: 'Ожидает', bg: 'rgba(232,165,48,0.15)', color: '#E8A530' }, assigned: { label: 'В работе', bg: 'rgba(131,93,225,0.15)', color: '#835de1' }, done: { label: 'OK', bg: 'rgba(92,173,154,0.15)', color: '#5cad9a' }, rejected: { label: 'Откл.', bg: 'rgba(215,75,75,0.15)', color: '#d74b4b' } };
                      const st = statusCfg[r.status] || statusCfg.pending;
                      return (
                        <div key={r.id} className="flex items-center gap-3 py-1.5 cursor-pointer hover:bg-[rgba(25,25,25,0.03)] rounded-lg transition-colors -mx-1 px-1" onClick={() => navigate(`/uploads/request/${r.id}`)}>
                          <div className="flex-1 flex flex-col gap-[1px]">
                            <span className="text-sm font-medium text-[#835de1]">{r.id}</span>
                            <span className="text-xs text-[#676767]">{r.createdAt} — {st.label}</span>
                          </div>
                          <span className="inline-flex items-center px-1.5 h-[18px] rounded text-[11px] font-medium" style={{ backgroundColor: st.bg, color: st.color }}>{st.label}</span>
                        </div>
                      );
                    })
                  ) : (
                    <span className="text-sm text-[#676767] py-1">Нет заявок</span>
                  )}
                </div>)}
              </div>
              <div className="h-px bg-[rgba(25,25,25,0.2)]" />
              <div className="flex flex-col gap-0.5"><span className="text-xs font-medium text-[#676767]">Создано</span><span className="text-sm font-medium text-[#191919]">{doc.createdAt || '24.11.2026'}</span></div>
              <div><span className="inline-flex items-center px-2 h-5 rounded-md text-xs font-medium" style={{ backgroundColor: '#5cad9a', color: '#fff' }}>Опубликовано</span></div>
              <div className="h-px bg-[rgba(25,25,25,0.2)]" />
              <div className="flex items-center gap-3 py-2"><div className="flex-1 flex flex-col gap-[2px]"><span className="text-sm font-medium text-[#191919]">Частота обновления</span><span className="text-sm text-[#676767]">Раз в сутки</span></div><svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="shrink-0"><path d="M4 6L8 10L12 6" stroke="#191919" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg></div>
            </>
          ) : doc.inDwh === false ? (
            <>
              {/* Action buttons row */}
              <div className="flex items-center gap-2 justify-end">
                <button className="flex items-center justify-center w-10 h-10 rounded-lg bg-[rgba(25,25,25,0.05)] border-none cursor-pointer hover:bg-[rgba(25,25,25,0.1)] transition-colors">
                  <img src={`${import.meta.env.BASE_URL}assets/icon-layer-copy.svg`} alt="" className="w-5 h-5" />
                </button>
                <button
                  onClick={() => {
                    const wasStarred = doc.starred;
                    toggleStarred(doc.id);
                    showAlert(wasStarred ? 'Документ убран из избранного' : 'Документ добавлен в избранное');
                  }}
                  className="flex items-center justify-center w-10 h-10 rounded-lg bg-[rgba(25,25,25,0.05)] border-none cursor-pointer hover:bg-[rgba(25,25,25,0.1)] transition-colors"
                  title={doc.starred ? 'Убрать из избранного' : 'Добавить в избранное'}
                >
              {doc.starred ? (
                <svg width="20" height="20" viewBox="0 0 16.5456 16.1406" fill="#191919"><path d="M7.40924 0.495979C7.79511 -0.165363 8.75084 -0.16529 9.13678 0.495979L11.5362 4.61024C11.6859 4.86674 11.9425 5.04363 12.2354 5.09266L15.709 5.67176C16.5381 5.80994 16.8372 6.84677 16.209 7.40516L13.6749 9.65809C13.4244 9.88088 13.3014 10.2149 13.3487 10.5468L13.9844 14.997C14.102 15.8197 13.2226 16.4184 12.5001 16.0077L8.76666 13.8856C8.46037 13.7118 8.08457 13.7116 7.77838 13.8856L4.04498 16.0077C3.32253 16.4179 2.44408 15.8195 2.56158 14.997L3.19732 10.5468C3.24461 10.2148 3.12181 9.88089 2.87115 9.65809L0.335996 7.40516C-0.291363 6.84686 0.00779379 5.81047 0.835996 5.67176L4.30963 5.09266C4.60266 5.04382 4.85899 4.86671 5.00885 4.61024L7.40924 0.495979Z" /></svg>
              ) : (
                <svg width="20" height="20" viewBox="0 0 17.9002 16.9038" fill="none"><path d="M8.15157 0.350462C8.57826 -0.116784 9.32259 -0.116857 9.74923 0.350462L9.83516 0.457884L12.5256 4.25769L17.1555 5.78406C17.8744 6.02155 18.1357 6.90494 17.6584 7.49499L14.6164 11.2538L14.9934 15.7274C15.0585 16.5031 14.3099 17.0908 13.5734 16.8485L8.94942 15.3241L4.32637 16.8485C3.5901 17.0905 2.84141 16.503 2.90645 15.7274L3.28341 11.2538L0.241413 7.49499C-0.235541 6.90484 0.0262741 6.02133 0.745319 5.78406L5.37325 4.25769L8.06563 0.457884L8.15157 0.350462ZM6.83223 5.66003C6.6982 5.84917 6.50627 5.99081 6.28633 6.06335L2.63008 7.26745L5.07051 10.2831C5.24591 10.5002 5.33117 10.7772 5.30782 11.0555L5.01583 14.5145L8.61055 13.3309L8.77852 13.2899C8.89182 13.2718 9.00799 13.2719 9.1213 13.2899L9.28926 13.3309L12.884 14.5145L12.593 11.0555C12.5696 10.7771 12.6548 10.5002 12.8303 10.2831L15.2688 7.26745L11.6135 6.06335C11.3938 5.99078 11.2025 5.84901 11.0686 5.66003L8.9504 2.66784L6.83223 5.66003Z" fill="#191919" /></svg>
              )}
            </button>
                <button
                  onClick={() => navigate(`/document/${id}/edit`)}
                  className="flex items-center justify-center w-10 h-10 rounded-lg bg-[rgba(25,25,25,0.05)] border-none cursor-pointer hover:bg-[rgba(25,25,25,0.1)] transition-colors"
                >
                  <img src={`${import.meta.env.BASE_URL}assets/icon-pencil.svg`} alt="" className="w-5 h-5" />
                </button>
              </div>

              {/* DWH status block */}
              <div className="flex flex-col gap-4">
                <span className="text-sm leading-[18px] tracking-[0.14px] text-[#676767] py-2">Наличие в DWH</span>
                {doc.dwhEntries && doc.dwhEntries.length > 0 ? (
                  /* Has entries (e.g. ORACLE) but not in GREENPLUM — Figma variant 2 */
                  <>
                    <div className="flex flex-col">
                      {doc.dwhEntries.map((entry, idx) => (
                        <div key={idx} className="flex items-center gap-3 py-2">
                          <div className="flex-1 flex flex-col gap-[2px]">
                            <span className="text-base font-medium leading-5 tracking-[0.16px] text-[#191919]">{entry.system}</span>
                            <span className="text-sm leading-[18px] tracking-[0.14px] text-[#835de1] cursor-pointer">{entry.table}</span>
                          </div>
                          <div className="flex items-center justify-center w-5 h-5 shrink-0">
                            {entry.status === 'done' ? (
                              <img src={`${import.meta.env.BASE_URL}assets/icon-checkmark-circle.svg`} alt="Done" className="w-5 h-5" />
                            ) : (
                              <img src={`${import.meta.env.BASE_URL}assets/icon-minus-circle.svg`} alt="Missing" className="w-5 h-5" />
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                    <span className="text-sm leading-[18px] tracking-[0.14px] text-[#676767]">Не затянут в GREENPLUM</span>
                  </>
                ) : (
                  /* No entries at all — Figma variant 1 */
                  <div className="flex items-center gap-2">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <circle cx="8" cy="8" r="6" stroke="#d74b4b" strokeWidth="1.4"/>
                      <path d="M5.5 5.5L10.5 10.5M10.5 5.5L5.5 10.5" stroke="#d74b4b" strokeWidth="1.4" strokeLinecap="round"/>
                    </svg>
                    <span className="text-sm font-medium text-[#d74b4b] leading-[18px] tracking-[0.14px]">Нет в DWH</span>
                  </div>
                )}
                <button
                  className="w-full h-10 rounded-xl bg-[#835de1] text-white text-sm font-medium leading-[18px] tracking-[0.14px] border-none cursor-pointer hover:bg-[#7249d1] transition-colors"
                  onClick={() => navigate(`/uploads/create?docId=${id}`)}
                >
                  Загрузить в DWH (GREENPLUM)
                </button>
              </div>

              {/* Status + Circles card only */}
              <div className="flex flex-col gap-3">
                <div className="flex flex-col gap-2">
                  <span className="text-sm text-[#676767] leading-[18px] tracking-[0.14px]">Статус</span>
                  <span
                    className="inline-flex items-center justify-center self-start px-2 h-6 rounded-md text-[13px] font-medium leading-[18px] tracking-[0.14px]"
                    style={{ backgroundColor: statusConfig[doc.status]?.filledBg || statusConfig[doc.status]?.bgColor, color: '#fff' }}
                  >
                    {doc.status}
                  </span>
                </div>

                <div className="h-px bg-[rgba(25,25,25,0.1)]" />

                <div className="flex flex-col gap-1">
                  <span className="text-sm text-[#676767] leading-[18px] tracking-[0.14px]">Круги-владельцы</span>
                  <span className="text-sm font-medium text-[#835de1] leading-[18px] tracking-[0.14px] cursor-pointer">{doc.circles}</span>
                </div>
              </div>
            </>
          ) : (
            /* ===== IN DWH — full classic sidebar ===== */
            <div className="flex flex-col gap-4">
              {/* Action buttons */}
              <div className="flex items-center gap-2 justify-end">
                <button className="flex items-center justify-center w-10 h-10 rounded-lg bg-[rgba(25,25,25,0.05)] border-none cursor-pointer hover:bg-[rgba(25,25,25,0.1)] transition-colors">
                  <img src={`${import.meta.env.BASE_URL}assets/icon-layer-copy.svg`} alt="" className="w-5 h-5" />
                </button>
                <button
                  onClick={() => {
                    const wasStarred = doc.starred;
                    toggleStarred(doc.id);
                    showAlert(wasStarred ? 'Документ убран из избранного' : 'Документ добавлен в избранное');
                  }}
                  className="flex items-center justify-center w-10 h-10 rounded-lg bg-[rgba(25,25,25,0.05)] border-none cursor-pointer hover:bg-[rgba(25,25,25,0.1)] transition-colors"
                  title={doc.starred ? 'Убрать из избранного' : 'Добавить в избранное'}
                >
                  {doc.starred ? (
                    <svg width="20" height="20" viewBox="0 0 16.5456 16.1406" fill="#191919"><path d="M7.40924 0.495979C7.79511 -0.165363 8.75084 -0.16529 9.13678 0.495979L11.5362 4.61024C11.6859 4.86674 11.9425 5.04363 12.2354 5.09266L15.709 5.67176C16.5381 5.80994 16.8372 6.84677 16.209 7.40516L13.6749 9.65809C13.4244 9.88088 13.3014 10.2149 13.3487 10.5468L13.9844 14.997C14.102 15.8197 13.2226 16.4184 12.5001 16.0077L8.76666 13.8856C8.46037 13.7118 8.08457 13.7116 7.77838 13.8856L4.04498 16.0077C3.32253 16.4179 2.44408 15.8195 2.56158 14.997L3.19732 10.5468C3.24461 10.2148 3.12181 9.88089 2.87115 9.65809L0.335996 7.40516C-0.291363 6.84686 0.00779379 5.81047 0.835996 5.67176L4.30963 5.09266C4.60266 5.04382 4.85899 4.86671 5.00885 4.61024L7.40924 0.495979Z" /></svg>
                  ) : (
                    <svg width="20" height="20" viewBox="0 0 17.9002 16.9038" fill="none"><path d="M8.15157 0.350462C8.57826 -0.116784 9.32259 -0.116857 9.74923 0.350462L9.83516 0.457884L12.5256 4.25769L17.1555 5.78406C17.8744 6.02155 18.1357 6.90494 17.6584 7.49499L14.6164 11.2538L14.9934 15.7274C15.0585 16.5031 14.3099 17.0908 13.5734 16.8485L8.94942 15.3241L4.32637 16.8485C3.5901 17.0905 2.84141 16.503 2.90645 15.7274L3.28341 11.2538L0.241413 7.49499C-0.235541 6.90484 0.0262741 6.02133 0.745319 5.78406L5.37325 4.25769L8.06563 0.457884L8.15157 0.350462ZM6.83223 5.66003C6.6982 5.84917 6.50627 5.99081 6.28633 6.06335L2.63008 7.26745L5.07051 10.2831C5.24591 10.5002 5.33117 10.7772 5.30782 11.0555L5.01583 14.5145L8.61055 13.3309L8.77852 13.2899C8.89182 13.2718 9.00799 13.2719 9.1213 13.2899L9.28926 13.3309L12.884 14.5145L12.593 11.0555C12.5696 10.7771 12.6548 10.5002 12.8303 10.2831L15.2688 7.26745L11.6135 6.06335C11.3938 5.99078 11.2025 5.84901 11.0686 5.66003L8.9504 2.66784L6.83223 5.66003Z" fill="#191919" /></svg>
                  )}
                </button>
                <button
                  onClick={() => navigate(`/document/${id}/edit`)}
                  className="flex items-center justify-center w-10 h-10 rounded-lg bg-[rgba(25,25,25,0.05)] border-none cursor-pointer hover:bg-[rgba(25,25,25,0.1)] transition-colors"
                >
                  <img src={`${import.meta.env.BASE_URL}assets/icon-pencil.svg`} alt="" className="w-5 h-5" />
                </button>
              </div>

              <div className="h-px bg-[rgba(25,25,25,0.1)]" />

              {/* Author */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#e1e1e1] overflow-hidden shrink-0">
                  <img src={`${import.meta.env.BASE_URL}${doc.authorAvatar}`} alt="" className="w-full h-full object-cover" />
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm text-[#676767] leading-[18px] tracking-[0.14px]">Последний раз изменил</span>
                  <span className="text-sm font-medium text-[#191919] leading-[18px] tracking-[0.14px]">{doc.author}</span>
                </div>
              </div>

              {/* Roles */}
              {doc.roles && doc.roles.length > 0 && (
                <>
                  <div className="h-px bg-[rgba(25,25,25,0.1)]" />
                  <div className="flex flex-col gap-2">
                    <span className="text-sm text-[#676767] leading-[18px] tracking-[0.14px]">Роли</span>
                    <div className="flex flex-col gap-4">
                      {doc.roles.map((role, i) => (
                        <div key={i} className="flex flex-col gap-0.5">
                          <span className="text-sm font-medium text-[#191919] leading-[18px] tracking-[0.14px]">{role.name}</span>
                          <span className="text-sm font-medium text-[#835de1] leading-[18px] tracking-[0.14px] cursor-pointer">{role.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

              <div className="h-px bg-[rgba(25,25,25,0.1)]" />

              {/* Circles */}
              <div className="flex flex-col gap-0.5">
                <span className="text-sm text-[#676767] leading-[18px] tracking-[0.14px]">Круги-владельцы</span>
                <span className="text-sm font-medium text-[#835de1] leading-[18px] tracking-[0.14px] cursor-pointer">{doc.circles}</span>
              </div>

              <div className="h-px bg-[rgba(25,25,25,0.1)]" />

              {/* Status */}
              <div className="flex flex-col gap-2">
                <span className="text-sm text-[#676767] leading-[18px] tracking-[0.14px]">Статус</span>
                <span
                  className="inline-flex items-center justify-center self-start px-2 h-6 rounded-md text-[13px] font-medium leading-[18px] tracking-[0.14px]"
                  style={{ backgroundColor: statusConfig[doc.status]?.filledBg || statusConfig[doc.status]?.bgColor, color: '#fff' }}
                >
                  {doc.status}
                </span>
              </div>

              {/* Created */}
              <div className="flex flex-col gap-0.5">
                <span className="text-sm text-[#676767] leading-[18px] tracking-[0.14px]">Создано</span>
                <span className="text-sm font-medium text-[#191919] leading-[18px] tracking-[0.14px]">{doc.createdAt}</span>
              </div>

              {/* Updated */}
              <div className="flex flex-col gap-0.5">
                <span className="text-sm text-[#676767] leading-[18px] tracking-[0.14px]">Обновлено</span>
                <span className="text-sm font-medium text-[#191919] leading-[18px] tracking-[0.14px]">{doc.updatedAt}</span>
              </div>

              {/* Tags */}
              <div className="h-px bg-[rgba(25,25,25,0.1)]" />
              <div className="flex flex-col gap-2">
                <span className="text-sm text-[#676767] leading-[18px] tracking-[0.14px]">Теги</span>
                <div className="flex flex-wrap gap-1.5 items-center">
                  {doc.tags.map((tag, i) => (
                    <button
                      key={i}
                      onClick={() => navigate(`/?tag=${encodeURIComponent(tag)}`)}
                      className="inline-flex items-center h-[22px] px-2 rounded-full text-[11px] font-medium leading-[14px] border bg-[rgba(25,25,25,0.04)] text-[#676767] border-transparent cursor-pointer transition-all whitespace-nowrap hover:bg-[rgba(131,93,225,0.08)] hover:text-[#835de1] hover:border-[rgba(131,93,225,0.2)]"
                      title={`Фильтровать по тегу «${tag}»`}
                    >
                      {tag}
                    </button>
                  ))}
                  <button
                    onClick={() => setAddTagModalOpen(true)}
                    className="inline-flex items-center justify-center h-[22px] px-2 rounded-full text-[11px] font-semibold leading-[14px] bg-transparent text-[#835de1] border border-[#835de1] cursor-pointer transition-all hover:bg-[rgba(131,93,225,0.1)] hover:text-[#7249d1] hover:border-[#7249d1] whitespace-nowrap"
                    title="Добавить тег"
                  >
                    <svg width="10" height="10" viewBox="0 0 16 16" fill="none">
                      <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>

      {/* Add Field Modal */}
      <AddFieldModal
        isOpen={isAddFieldOpen}
        onClose={() => setIsAddFieldOpen(false)}
        onAdd={handleAddField}
      />

      {/* Edit Field Modal */}
      <AddFieldModal
        isOpen={editFieldIndex !== null}
        onClose={() => setEditFieldIndex(null)}
        onAdd={handleEditField}
        initialData={editFieldIndex !== null ? doc.fields[editFieldIndex] : null}
      />

      {/* Smart Search Modal */}
      <SmartSearch isOpen={smartSearchOpen} onClose={() => setSmartSearchOpen(false)} />

      {/* Add Tag Modal */}
      {addTagModalOpen && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center"
          style={{ background: 'rgba(0,0,0,0.45)' }}
          onClick={(e) => { if (e.target === e.currentTarget) setAddTagModalOpen(false); }}
        >
          <div
            className="flex flex-col overflow-hidden"
            style={{
              background: 'var(--popup-primary, #fff)',
              borderRadius: 'var(--rounding-5x, 20px)',
              boxShadow: '0px 4px 16px rgba(0,0,0,0.12)',
              width: '100%',
              maxWidth: 400,
              animation: 'dropdownFadeIn 0.2s ease',
            }}
          >
            {/* Header */}
            <div className="flex items-center justify-between" style={{ padding: '20px 24px 12px' }}>
              <h3 className="m-0" style={{ fontSize: 18, fontWeight: 600, color: 'var(--primitive-primary, #191919)' }}>
                Добавить тег
              </h3>
              <button
                onClick={() => setAddTagModalOpen(false)}
                className="inline-flex items-center justify-center border-none cursor-pointer"
                style={{ width: 28, height: 28, background: 'rgba(25,25,25,0.05)', borderRadius: 'var(--rounding-2x, 8px)' }}
              >
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                  <path d="M4 4l8 8M12 4l-8 8" stroke="#676767" strokeWidth="2" strokeLinecap="round"/>
                </svg>
              </button>
            </div>
            {/* Body */}
            <div className="flex flex-col" style={{ padding: '0 24px 20px', gap: 12 }}>
              <input
                ref={tagModalInputRef}
                value={tagSearch}
                onChange={(e) => setTagSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && tagSearch.trim()) {
                    e.preventDefault();
                    handleAddTag(tagSearch);
                  }
                }}
                placeholder="Поиск или создание тега..."
                className="w-full outline-none"
                style={{
                  padding: '12px 16px',
                  border: '1px solid rgba(25,25,25,0.08)',
                  borderRadius: 'var(--rounding-3x, 12px)',
                  fontFamily: 'inherit',
                  fontSize: 15,
                  color: 'var(--primitive-primary, #191919)',
                  transition: 'border-color 0.15s',
                }}
                onFocus={(e) => { e.target.style.borderColor = '#835de1'; }}
                onBlur={(e) => { e.target.style.borderColor = 'rgba(25,25,25,0.08)'; }}
              />
              <div
                className="flex flex-col overflow-y-auto"
                style={{
                  maxHeight: 240,
                  border: (filteredModalTags.length > 0 || showTagCreateOption) ? '1px solid rgba(25,25,25,0.08)' : 'none',
                  borderRadius: 'var(--rounding-3x, 12px)',
                }}
              >
                {filteredModalTags.map(tag => (
                  <button
                    key={tag}
                    onClick={() => handleAddTag(tag)}
                    className="flex items-center w-full border-none bg-transparent cursor-pointer text-left hover:bg-[rgba(25,25,25,0.04)] transition-colors"
                    style={{
                      padding: '10px 16px',
                      fontFamily: 'inherit',
                      fontSize: 15,
                      fontWeight: 500,
                      color: 'var(--primitive-primary, #191919)',
                      borderTop: 'none',
                    }}
                  >
                    {tag}
                  </button>
                ))}
                {showTagCreateOption && (
                  <button
                    onClick={() => handleAddTag(tagSearch)}
                    className="flex items-center w-full border-none bg-transparent cursor-pointer text-left hover:bg-[rgba(131,93,225,0.04)] transition-colors"
                    style={{
                      gap: 8,
                      padding: '10px 16px',
                      fontFamily: 'inherit',
                      fontSize: 15,
                      fontWeight: 500,
                      color: 'var(--primitive-brand, #835de1)',
                      borderTop: '1px solid rgba(25,25,25,0.08)',
                    }}
                  >
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                    </svg>
                    <span>Создать «{tagSearch.trim()}»</span>
                  </button>
                )}
                {filteredModalTags.length === 0 && !showTagCreateOption && (
                  <div className="text-center" style={{ padding: 16, fontSize: 14, color: '#949494' }}>
                    Все теги уже добавлены
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SQL Overlay backdrop */}
      {collection.length > 0 && (
        <div
          className="fixed inset-0 z-[99] pointer-events-none"
          style={{
            backgroundColor: sqlStep === 'result' ? 'rgba(0,0,0,0.5)' : sqlStep === 'filters' ? 'rgba(0,0,0,0.2)' : isCollectionOpen ? 'rgba(0,0,0,0.15)' : 'rgba(0,0,0,0)',
            transition: 'background-color 0.4s ease',
            pointerEvents: (sqlStep === 'filters' || sqlStep === 'result' || isCollectionOpen) ? 'auto' : 'none',
          }}
          onClick={() => {
            setHighlightFields(new Set());
            if (sqlStep !== 'idle') {
              setSqlStep('idle');
              setSqlDateFrom('');
              setSqlDateTo('');
              setSqlLimit('100');
            } else if (isCollectionOpen) {
              setIsCollectionOpen(false);
            }
          }}
        />
      )}

      {/* Collection Floating Bar */}
      {collection.length > 0 && (
        <div
          className="fixed z-[100] animate-[slideUp_0.3s_ease-out]"
          style={{
            bottom: '24px',
            left: '269px',
            right: '24px',
            maxHeight: 'calc(100vh - 48px)',
            display: 'flex',
            flexDirection: 'column',
            overflowY: 'auto',
          }}
        >
          <div className="bg-[#191919] rounded-2xl shadow-[0px_20px_60px_rgba(0,0,0,0.3)] px-6 py-3.5 flex items-center gap-5 min-w-[480px]">
            {/* Count */}
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#835de1] flex items-center justify-center">
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                  <path d="M3 3H7V7H3V3ZM11 3H15V7H11V3ZM3 11H7V15H3V11ZM11 13H15M13 11V15" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-semibold text-white leading-[18px]">
                  {collection.length} {collection.length === 1 ? 'поле' : collection.length < 5 ? 'поля' : 'полей'}
                </span>
                <span className="text-xs text-[rgba(255,255,255,0.5)] leading-[14px]">
                  из {groupedByDoc.length} {groupedByDoc.length === 1 ? 'таблицы' : 'таблиц'}
                </span>
              </div>
            </div>

            {/* Divider */}
            <div className="w-px h-8 bg-[rgba(255,255,255,0.15)]" />

            {/* Preview chips */}
            <div className="flex items-center gap-1.5 flex-1 min-w-0 overflow-hidden">
              {collection.slice(0, 4).map((item, i) => (
                <span
                  key={`${item.docId}-${item.fieldName}`}
                  className="inline-flex items-center gap-1 px-2 h-6 rounded-md bg-[rgba(255,255,255,0.1)] text-xs text-white whitespace-nowrap shrink-0"
                >
                  <span className="text-[rgba(255,255,255,0.5)]">{item.docName.length > 12 ? item.docName.slice(0, 12) + '…' : item.docName}.</span>
                  <span className="font-medium">{item.fieldName}</span>
                </span>
              ))}
              {collection.length > 4 && (
                <span className="text-xs text-[rgba(255,255,255,0.5)] shrink-0">+{collection.length - 4}</span>
              )}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 shrink-0">
              {groupedByDoc.length >= 2 && (
                <button
                  onClick={() => setSmartSearchOpen(true)}
                  className="flex items-center gap-1.5 px-4 h-9 rounded-lg border border-[#835de1] bg-transparent text-sm font-medium text-[#835de1] cursor-pointer hover:bg-[rgba(131,93,225,0.15)] transition-colors"
                >
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                    <circle cx="7" cy="7" r="5" stroke="#835de1" strokeWidth="1.5"/>
                    <path d="M11 11L14 14" stroke="#835de1" strokeWidth="1.5" strokeLinecap="round"/>
                  </svg>
                  Найти таблицу
                </button>
              )}
              <button
                onClick={() => {
                  const willClose = isCollectionOpen;
                  setIsCollectionOpen(!isCollectionOpen);
                  if (willClose) {
                    setHighlightFields(new Set());
                  }
                }}
                className="px-4 h-9 rounded-lg bg-[rgba(255,255,255,0.12)] border-none text-sm font-medium text-white cursor-pointer hover:bg-[rgba(255,255,255,0.2)] transition-colors"
              >
                {isCollectionOpen ? 'Скрыть' : 'Показать'}
              </button>
              <button
                onClick={() => {
                  clearCollection();
                  setHighlightFields(new Set());
                  // Убираем highlight из URL
                  const params = new URLSearchParams(location.search);
                  if (params.has('highlight')) {
                    params.delete('highlight');
                    navigate(`${location.pathname}${params.toString() ? '?' + params.toString() : ''}`, { replace: true });
                  }
                }}
                className="flex items-center justify-center w-9 h-9 rounded-lg bg-[rgba(255,255,255,0.08)] border-none cursor-pointer hover:bg-[rgba(255,75,75,0.2)] transition-colors"
                title="Очистить коллекцию"
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M4 4L12 12M12 4L4 12" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </button>
            </div>
          </div>

          {/* Expanded collection panel */}
          {isCollectionOpen && (
            <div className="mt-3 bg-white rounded-2xl shadow-[0px_20px_60px_rgba(0,0,0,0.2)] animate-[expandIn_0.25s_ease-out] origin-top">
              <div className="px-6 py-4 border-b border-[rgba(25,25,25,0.08)]">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-base font-semibold text-[#191919] m-0">Собранная коллекция полей</h4>
                  <span className="text-xs text-[#676767]">{collection.length} полей из {groupedByDoc.length} таблиц</span>
                </div>
                {/* Поиск в корзине */}
                <div className="flex items-center bg-[rgba(25,25,25,0.05)] rounded-lg h-9 px-3">
                  <svg width="16" height="16" viewBox="0 0 20 20" fill="none" className="shrink-0 mr-2">
                    <circle cx="9" cy="9" r="6" stroke="#949494" strokeWidth="1.5"/>
                    <path d="M13.5 13.5L17 17" stroke="#949494" strokeWidth="1.5" strokeLinecap="round"/>
                  </svg>
                  <input
                    type="text"
                    value={collectionSearch}
                    onChange={(e) => setCollectionSearch(e.target.value)}
                    placeholder="Поиск по полям в коллекции..."
                    className="flex-1 bg-transparent border-none outline-none text-sm text-[#191919] leading-[18px] placeholder:text-[#949494]"
                  />
                  {collectionSearch && (
                    <button onClick={() => setCollectionSearch('')} className="bg-transparent border-none cursor-pointer p-0 ml-1">
                      <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M4 4L10 10M10 4L4 10" stroke="#949494" strokeWidth="1.3" strokeLinecap="round"/></svg>
                    </button>
                  )}
                </div>
              </div>
              <div className="px-6 py-3" style={{ maxHeight: '50vh', overflowY: 'auto' }}>
                {groupedByDoc.map((group) => {
                  const groupDoc = documents.find(d => d.id === group.docId);
                  const groupDesc = groupDoc?.descriptionFull || groupDoc?.description || '';
                  const DESC_LIMIT = 120;
                  const isLongDesc = groupDesc.length > DESC_LIMIT;
                  const isDescExpanded = expandedCollectionDesc[group.docId];
                  // Фильтрация полей по поиску
                  const cq = collectionSearch.toLowerCase().trim();
                  const filteredGroupFields = cq
                    ? group.fields.filter(f =>
                        f.fieldName.toLowerCase().includes(cq) ||
                        (f.fieldType && f.fieldType.toLowerCase().includes(cq)) ||
                        (f.fieldDescription && f.fieldDescription.toLowerCase().includes(cq))
                      )
                    : group.fields;
                  if (cq && filteredGroupFields.length === 0) return null;
                  return (
                  <div key={group.docId} className="mb-4 last:mb-0">
                    <div className="flex flex-col gap-1 mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-[#835de1] shrink-0 mt-0.5" />
                        <span
                          className="text-sm font-medium text-[#835de1] leading-[18px] cursor-pointer hover:underline"
                          onClick={() => {
                            setIsCollectionOpen(false);
                            navigate(`/document/${group.docId}`);
                          }}
                        >
                          {group.docName}
                        </span>
                        {groupDoc?.tags?.length > 0 && (
                          <div className="flex items-center gap-1 ml-1">
                            {groupDoc.tags.map((tag, ti) => (
                              <span key={ti} className="inline-flex items-center px-1.5 h-[18px] rounded-full border border-[rgba(25,25,25,0.2)] text-[10px] font-medium text-[#949494] leading-none">{tag}</span>
                            ))}
                          </div>
                        )}
                        {/* Кнопка показа описания таблицы */}
                        {groupDesc && (
                          <button
                            className="flex items-center justify-center w-5 h-5 rounded bg-transparent border-none cursor-pointer hover:bg-[rgba(25,25,25,0.08)] transition-colors shrink-0"
                            title="Описание таблицы"
                            onClick={(e) => {
                              e.stopPropagation();
                              setExpandedCollectionDesc(prev => ({ ...prev, [group.docId]: !prev[group.docId] }));
                            }}
                          >
                            <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                              <circle cx="8" cy="8" r="6.5" stroke="#949494" strokeWidth="1.2"/>
                              <path d="M8 7V11" stroke="#949494" strokeWidth="1.3" strokeLinecap="round"/>
                              <circle cx="8" cy="5.5" r="0.8" fill="#949494"/>
                            </svg>
                          </button>
                        )}
                        <button
                          className="flex items-center justify-center w-5 h-5 rounded bg-transparent border-none cursor-pointer hover:bg-[rgba(25,25,25,0.08)] transition-colors shrink-0 ml-auto"
                          title="Открыть таблицу"
                          onClick={(e) => {
                            e.stopPropagation();
                            window.open(`${window.location.origin}${import.meta.env.BASE_URL}document/${group.docId}`, '_blank');
                          }}
                        >
                          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                            <path d="M11 7.5V11.5C11 12.05 10.55 12.5 10 12.5H2.5C1.95 12.5 1.5 12.05 1.5 11.5V4C1.5 3.45 1.95 3 2.5 3H6.5" stroke="#949494" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
                            <path d="M9 1.5H12.5V5" stroke="#949494" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
                            <path d="M6 8L12.5 1.5" stroke="#949494" strokeWidth="1.2" strokeLinecap="round"/>
                          </svg>
                        </button>
                      </div>
                      {/* Описание таблицы — раскрывается по клику */}
                      {isDescExpanded && groupDesc && (
                        <div className="ml-4 mt-1 mb-1 px-3 py-2 rounded-lg bg-[rgba(25,25,25,0.03)] border border-[rgba(25,25,25,0.08)]">
                          <p className="text-xs text-[#676767] leading-[17px] m-0">
                            {isLongDesc && !expandedCollectionDesc[group.docId + '_full']
                              ? groupDesc.slice(0, DESC_LIMIT) + '…'
                              : groupDesc
                            }
                          </p>
                          {isLongDesc && (
                            <button
                              className="text-xs text-[#835de1] bg-transparent border-none cursor-pointer mt-1 p-0 hover:underline"
                              onClick={() => setExpandedCollectionDesc(prev => ({ ...prev, [group.docId + '_full']: !prev[group.docId + '_full'] }))}
                            >
                              {expandedCollectionDesc[group.docId + '_full'] ? 'Свернуть' : 'Показать полностью'}
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-1.5 pl-4">
                      {filteredGroupFields.map((field) => {
                        // Проверяем, является ли поле ключом связи с другой таблицей в коллекции
                        // Выделяем только если и это поле, и парное поле на другой стороне связи оба в коллекции
                        const isLinkKey = fieldLinks?.some(l => {
                          const otherGroups = groupedByDoc.filter(g => g.docId !== field.docId);
                          if (l.fromDoc === field.docId && l.fromField === field.fieldName) {
                            const targetGroup = otherGroups.find(g => g.docId === l.toDoc);
                            return targetGroup && targetGroup.fields.some(f => f.fieldName === l.toField);
                          }
                          if (l.toDoc === field.docId && l.toField === field.fieldName) {
                            const targetGroup = otherGroups.find(g => g.docId === l.fromDoc);
                            return targetGroup && targetGroup.fields.some(f => f.fieldName === l.fromField);
                          }
                          return false;
                        });
                        return (
                        <span
                          key={field.fieldName}
                          className={`inline-flex items-center gap-1.5 px-2.5 h-7 rounded-lg text-sm ${
                            isLinkKey
                              ? 'bg-[rgba(131,93,225,0.12)] border border-[rgba(131,93,225,0.3)]'
                              : 'bg-[rgba(25,25,25,0.05)]'
                          }`}
                        >
                          {isLinkKey && (
                            <svg width="10" height="10" viewBox="0 0 16 16" fill="none" className="shrink-0">
                              <path d="M6.5 9.5L9.5 6.5" stroke="#835de1" strokeWidth="1.4" strokeLinecap="round"/>
                              <path d="M9 4L11.5 1.5C12.3284 0.671573 13.6716 0.671573 14.5 1.5C15.3284 2.32843 15.3284 3.67157 14.5 4.5L12 7L10.5 8.5" stroke="#835de1" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                              <path d="M7 12L4.5 14.5C3.67157 15.3284 2.32843 15.3284 1.5 14.5C0.671573 13.6716 0.671573 12.3284 1.5 11.5L4 9L5.5 7.5" stroke="#835de1" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                          )}
                          <span className={`font-medium ${isLinkKey ? 'text-[#835de1]' : 'text-[#191919]'}`}>{field.fieldName}</span>
                          <button
                            onClick={() => removeFromCollection(field.docId, field.fieldName)}
                            className="ml-0.5 flex items-center justify-center w-4 h-4 rounded bg-transparent border-none cursor-pointer hover:bg-[rgba(215,75,75,0.1)] transition-colors"
                          >
                            <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
                              <path d="M1 1L7 7M7 1L1 7" stroke="#949494" strokeWidth="1.3" strokeLinecap="round"/>
                            </svg>
                          </button>
                        </span>
                        );
                      })}
                    </div>
                  </div>
                  );
                })}
              </div>
              {/* SQL Generator Footer — показываем только при 2+ таблицах */}
              {groupedByDoc.length >= 2 && (
              <div className="px-6 py-3 border-t border-[rgba(25,25,25,0.08)]">
                {sqlStep === 'idle' && (
                  <div className="flex justify-end">
                    <button
                      className="flex items-center gap-2 px-5 h-10 rounded-xl bg-[#835de1] border-none text-sm font-semibold text-white cursor-pointer hover:bg-[#7249d1] transition-colors"
                      onClick={() => setSqlStep('filters')}
                    >
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <path d="M3 3H13L9 8V12L7 13V8L3 3Z" stroke="white" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                      Сформировать SQL
                    </button>
                  </div>
                )}

                {sqlStep === 'filters' && (
                  <div className="flex flex-col gap-3 animate-[expandIn_0.35s_ease-out]" style={{ transformOrigin: 'top center' }}>
                    <div className="flex items-center gap-2">
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <path d="M3 3H13L9 8V12L7 13V8L3 3Z" stroke="#835de1" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                      <span className="text-sm font-semibold text-[#191919]">Параметры запроса</span>
                    </div>
                    <p className="text-xs text-[#676767] m-0 -mt-1">Укажите фильтры для SQL-запроса. Оставьте пустыми для выборки без ограничений.</p>
                    <div className="flex items-center gap-3">
                      <div className="flex flex-col gap-1 flex-1">
                        <label className="text-xs text-[#676767]">Период от</label>
                        <input
                          type="date"
                          value={sqlDateFrom}
                          onChange={(e) => setSqlDateFrom(e.target.value)}
                          className="h-9 px-3 rounded-lg border border-[rgba(25,25,25,0.15)] bg-white text-sm text-[#191919] outline-none focus:border-[#835de1] transition-colors"
                          style={{ fontFamily: 'inherit' }}
                        />
                      </div>
                      <div className="flex flex-col gap-1 flex-1">
                        <label className="text-xs text-[#676767]">Период до</label>
                        <input
                          type="date"
                          value={sqlDateTo}
                          onChange={(e) => setSqlDateTo(e.target.value)}
                          className="h-9 px-3 rounded-lg border border-[rgba(25,25,25,0.15)] bg-white text-sm text-[#191919] outline-none focus:border-[#835de1] transition-colors"
                          style={{ fontFamily: 'inherit' }}
                        />
                      </div>
                      <div className="flex flex-col gap-1 w-[100px]">
                        <label className="text-xs text-[#676767]">Лимит</label>
                        <input
                          type="number"
                          value={sqlLimit}
                          onChange={(e) => setSqlLimit(e.target.value)}
                          placeholder="100"
                          className="h-9 px-3 rounded-lg border border-[rgba(25,25,25,0.15)] bg-white text-sm text-[#191919] outline-none focus:border-[#835de1] transition-colors"
                          style={{ fontFamily: 'inherit' }}
                        />
                      </div>
                    </div>
                    <div className="flex items-center gap-2 justify-end mt-1">
                      <button
                        onClick={() => { setSqlStep('idle'); setSqlDateFrom(''); setSqlDateTo(''); setSqlLimit('100'); }}
                        className="px-4 h-9 rounded-lg border border-[rgba(25,25,25,0.15)] bg-white text-sm font-medium text-[#191919] cursor-pointer hover:bg-[rgba(25,25,25,0.03)] transition-colors"
                      >
                        Отмена
                      </button>
                      <button
                        className="flex items-center gap-2 px-5 h-9 rounded-lg bg-[#835de1] border-none text-sm font-semibold text-white cursor-pointer hover:bg-[#7249d1] transition-colors"
                        onClick={() => {
                          // Generate SQL from collection
                          const groups = groupedByDoc;
                          if (groups.length === 0) return;
                          const mainGroup = groups[0];
                          const mainDoc = documents.find(d => d.id === mainGroup.docId);
                          const mainAlias = 't0';
                          // SELECT fields
                          const selectParts = [];
                          groups.forEach((g, gi) => {
                            const alias = `t${gi}`;
                            g.fields.forEach(f => {
                              selectParts.push(`  ${alias}.${f.fieldName}`);
                            });
                          });
                          // FROM
                          let sql = `SELECT\n${selectParts.join(',\n')}\nFROM ${mainDoc?.name || mainGroup.docName} AS ${mainAlias}`;
                          // JOINs for additional tables
                          for (let gi = 1; gi < groups.length; gi++) {
                            const g = groups[gi];
                            const targetDoc = documents.find(d => d.id === g.docId);
                            const alias = `t${gi}`;
                            // Find a link between main doc and this doc
                            const link = fieldLinks?.find(l =>
                              (l.fromDoc === mainGroup.docId && l.toDoc === g.docId) ||
                              (l.toDoc === mainGroup.docId && l.fromDoc === g.docId)
                            );
                            const joinType = link?.joinType || 'LEFT JOIN';
                            const onFrom = link ? (link.fromDoc === mainGroup.docId ? link.fromField : link.toField) : 'id';
                            const onTo = link ? (link.fromDoc === mainGroup.docId ? link.toField : link.fromField) : 'id';
                            sql += `\n${joinType} ${targetDoc?.name || g.docName} AS ${alias}\n  ON ${mainAlias}.${onFrom} = ${alias}.${onTo}`;
                          }
                          // WHERE
                          const whereParts = [];
                          // Ищем поле с датой в любой из таблиц коллекции
                          let dateField = null;
                          for (const g of groups) {
                            const d = documents.find(dd => dd.id === g.docId);
                            if (d) {
                              const df = d.fields?.find(f => f.type?.toLowerCase().includes('date') || f.type?.toLowerCase().includes('timestamp') || f.name?.toLowerCase().includes('date') || f.name?.toLowerCase().includes('created'));
                              if (df) {
                                const alias = `t${groups.indexOf(g)}`;
                                dateField = `${alias}.${df.name}`;
                                break;
                              }
                            }
                          }
                          if (sqlDateFrom && dateField) whereParts.push(`${dateField} >= '${sqlDateFrom}'`);
                          if (sqlDateTo && dateField) whereParts.push(`${dateField} <= '${sqlDateTo}'`);
                          if (!dateField && (sqlDateFrom || sqlDateTo)) {
                            // fallback — добавим как комментарий
                            if (sqlDateFrom) whereParts.push(`/* date_column */ created_at >= '${sqlDateFrom}'`);
                            if (sqlDateTo) whereParts.push(`/* date_column */ created_at <= '${sqlDateTo}'`);
                          }
                          if (whereParts.length > 0) {
                            sql += `\nWHERE ${whereParts.join('\n  AND ')}`;
                          }
                          if (sqlLimit && parseInt(sqlLimit) > 0) {
                            sql += `\nLIMIT ${parseInt(sqlLimit)}`;
                          }
                          sql += ';';
                          setGeneratedSql(sql);
                          setSqlStep('result');
                          setSqlCopied(false);
                        }}
                      >
                        Сгенерировать SQL
                      </button>
                    </div>
                  </div>
                )}

                {sqlStep === 'result' && (
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                          <rect x="2" y="2" width="12" height="12" rx="2" stroke="#5cad9a" strokeWidth="1.4"/>
                          <path d="M5 8L7 10L11 6" stroke="#5cad9a" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                        <span className="text-sm font-semibold text-[#191919]">SQL-запрос сформирован</span>
                      </div>
                      <button
                        onClick={() => { setSqlStep('filters'); setSqlCopied(false); }}
                        className="text-xs text-[#835de1] bg-transparent border-none cursor-pointer hover:underline font-medium"
                      >
                        Изменить параметры
                      </button>
                    </div>
                    <div className="relative">
                      <textarea
                        className="w-full bg-[#1e1e2e] text-[#cdd6f4] text-xs leading-[18px] rounded-xl p-4 m-0 overflow-y-auto border-none outline-none resize-vertical"
                        style={{ fontFamily: "'SF Mono', 'Fira Code', 'Consolas', monospace", minHeight: '420px', maxHeight: '600px' }}
                        value={generatedSql}
                        onChange={(e) => setGeneratedSql(e.target.value)}
                        spellCheck={false}
                      />
                    </div>
                    <div className="flex items-center gap-2 justify-end">
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(generatedSql);
                          setSqlCopied(true);
                          setTimeout(() => setSqlCopied(false), 2000);
                        }}
                        className={`flex items-center gap-1.5 px-4 h-9 rounded-lg border text-sm font-medium cursor-pointer transition-colors ${
                          sqlCopied
                            ? 'border-[#5cad9a] bg-[rgba(92,173,154,0.08)] text-[#5cad9a]'
                            : 'border-[rgba(25,25,25,0.15)] bg-white text-[#191919] hover:bg-[rgba(25,25,25,0.03)]'
                        }`}
                      >
                        {sqlCopied ? (
                          <>
                            <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                              <path d="M4 8L7 11L12 5" stroke="#5cad9a" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                            Скопировано
                          </>
                        ) : (
                          <>
                            <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                              <rect x="5" y="5" width="8" height="8" rx="1.5" stroke="#191919" strokeWidth="1.3"/>
                              <path d="M3 11V3H11" stroke="#191919" strokeWidth="1.3" strokeLinecap="round"/>
                            </svg>
                            Скопировать
                          </>
                        )}
                      </button>
                      <button
                        className="flex items-center gap-1.5 px-5 h-9 rounded-lg bg-[#835de1] border-none text-sm font-semibold text-white cursor-pointer hover:bg-[#7249d1] transition-colors"
                        onClick={() => {
                          showAlert('SQL-запрос открыт в SQL-редакторе Data Gate');
                          setSqlStep('idle');
                          setSqlDateFrom('');
                          setSqlDateTo('');
                          setSqlLimit('100');
                        }}
                      >
                        <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                          <path d="M2 4L8 8L2 12V4Z" fill="white"/>
                          <rect x="10" y="4" width="4" height="8" rx="0.5" fill="white"/>
                        </svg>
                        Открыть в SQL-редакторе
                      </button>
                    </div>
                  </div>
                )}
              </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
