import React, { useState, useEffect, useCallback, useRef } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { DocumentsProvider } from './data/DocumentsContext';
import { BiApiMethodsProvider } from './data/BiApiMethodsContext';
import { CollectionProvider } from './data/CollectionContext';
import { RequestsProvider } from './data/RequestsContext';
import { TaskProvider } from './data/TaskContext';
import { verifyDataGateJwt, decodeJwtPayload } from './data/jwt';
import Layout from './components/Layout';
import DocumentListPage from './pages/DocumentListPage';
import DocumentListPageCompact from './pages/DocumentListPageCompact';
import DocumentPage from './pages/DocumentPage';
import NewDocumentPage from './pages/NewDocumentPage';
import EditFieldsPage from './pages/EditFieldsPage';
import BiApiMethodsPage from './pages/BiApiMethodsPage';
import BiApiMethodPage from './pages/BiApiMethodPage';
import EditBiApiMethodPage from './pages/EditBiApiMethodPage';
import NewBiApiMethodPage from './pages/NewBiApiMethodPage';
import ModerateBiApiMethodPage from './pages/ModerateBiApiMethodPage';
import UploadsPage from './pages/UploadsPage';
import CreateUploadPage from './pages/CreateUploadPage';
import DutyRequestPage from './pages/DutyRequestPage';

function PlaceholderPage({ title }) {
  return (
    <div className="flex-1 flex items-center justify-center bg-[#f5f5f5]">
      <div className="text-center">
        <h2 className="text-2xl font-medium text-[#191919] mb-2">{title}</h2>
        <p className="text-base text-[#949494]">Страница в разработке</p>
      </div>
    </div>
  );
}

function getStoredUser() {
  try {
    const raw = localStorage.getItem('onboarding_current_user');
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return null;
}

/**
 * Извлекает и верифицирует JWT от Data Gate из URL-параметра ?token=...
 * Сохраняет redirect_url и datagate claims в localStorage.
 */
function extractDataGateToken() {
  try {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');
    if (!token) return null;

    // Быстрое чтение payload (без верификации) для моментального доступа
    const payload = decodeJwtPayload(token);

    // Сохраняем state из URL-параметра (Data Gate передаёт его для идентификации сессии)
    const state = params.get('state') || null;

    // Сохраняем данные от Data Gate
    const dgSession = {
      token,
      redirect_url: payload.redirect_url || null,
      sub: payload.sub || null,
      study_id: payload.study_id || null,
      jti: payload.jti || null,
      state, // ← state от Data Gate, нужно прокинуть обратно при редиректе
      receivedAt: new Date().toISOString(),
    };
    localStorage.setItem('datagate_session', JSON.stringify(dgSession));

    // Убираем token и state из URL (чтобы не мешали навигации)
    params.delete('token');
    params.delete('state');
    const cleanUrl = params.toString()
      ? `${window.location.pathname}?${params.toString()}`
      : window.location.pathname;
    window.history.replaceState({}, '', cleanUrl);

    return dgSession;
  } catch (err) {
    console.warn('[DataGate] Failed to extract token:', err);
    return null;
  }
}

function getStoredDataGateSession() {
  try {
    const raw = localStorage.getItem('datagate_session');
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return null;
}

export default function App() {
  const [currentUser, setCurrentUser] = useState(getStoredUser);

  // Data Gate session: redirect_url, sub, study_id from incoming JWT
  const [dataGateSession, setDataGateSession] = useState(getStoredDataGateSession);

  // On mount: check for ?token= param from Data Gate
  const tokenCheckedRef = useRef(false);
  useEffect(() => {
    if (tokenCheckedRef.current) return;
    tokenCheckedRef.current = true;

    const session = extractDataGateToken();
    if (session) {
      setDataGateSession(session);

      // Async: verify signature (non-blocking — if invalid, log warning)
      verifyDataGateJwt(session.token).then((payload) => {
        console.log('[DataGate] JWT verified successfully:', payload);
      }).catch((err) => {
        console.warn('[DataGate] JWT verification failed:', err.message);
      });
    }
  }, []);

  const handleRegistrationComplete = useCallback((participant) => {
    setCurrentUser(participant);
  }, []);

  return (
    <TaskProvider currentUser={currentUser} dataGateSession={dataGateSession}>
    <DocumentsProvider>
    <BiApiMethodsProvider>
    <CollectionProvider>
    <RequestsProvider>
    <BrowserRouter basename="/onboarding-prototype">
      <Routes>
        <Route path="/" element={<Layout currentUser={currentUser} onRegistrationComplete={handleRegistrationComplete} />}>
          <Route index element={<DocumentListPage />} />
          <Route path="welcome" element={<DocumentListPage />} />
          <Route path="documents-compact" element={<DocumentListPageCompact />} />
          <Route path="document/:id" element={<DocumentPage />} />
          <Route path="document/:id/edit-fields" element={<EditFieldsPage />} />
          <Route path="document/:id/edit" element={<NewDocumentPage />} />
          <Route path="new-document" element={<NewDocumentPage />} />
          <Route path="team" element={<PlaceholderPage title="Команда" />} />
          <Route path="session" element={<PlaceholderPage title="Сессия" />} />
          <Route path="files" element={<PlaceholderPage title="Загрузчик файлов" />} />
          <Route path="api" element={<BiApiMethodsPage />} />
          <Route path="api/new" element={<NewBiApiMethodPage />} />
          <Route path="api/:id" element={<BiApiMethodPage />} />
          <Route path="api/:id/edit" element={<EditBiApiMethodPage />} />
          <Route path="api/:id/moderate" element={<ModerateBiApiMethodPage />} />
          <Route path="services" element={<PlaceholderPage title="Карта сервисов" />} />
          <Route path="sql" element={<PlaceholderPage title="Редактор SQL" />} />
          <Route path="uploads" element={<UploadsPage />} />
          <Route path="uploads/create" element={<CreateUploadPage />} />
          <Route path="uploads/request/:requestId" element={<DutyRequestPage />} />
          <Route path="idea" element={<PlaceholderPage title="Есть идея" />} />
          <Route path="help" element={<PlaceholderPage title="Нужна помощь" />} />
        </Route>
      </Routes>
    </BrowserRouter>
    </RequestsProvider>
    </CollectionProvider>
    </BiApiMethodsProvider>
    </DocumentsProvider>
    </TaskProvider>
  );
}
