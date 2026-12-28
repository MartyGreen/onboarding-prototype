import React, { createContext, useContext, useState, useCallback } from 'react';

const RequestsContext = createContext();

let nextSeqId = 1;

export function RequestsProvider({ children }) {
  const [requests, setRequests] = useState([]);

  const addRequest = useCallback((data) => {
    const id = `DWH_INIT_${nextSeqId++}`;
    const request = {
      id,
      docId: data.docId || null,
      comment: data.comment || '',
      tables: data.tables || [],
      status: 'pending',        // pending | assigned | rejected | done
      author: data.author || 'Бесстрашный исследователь',
      createdAt: 'только что',
      assignedTo: null,
      jira: { key: `DEVEXP:${10 + nextSeqId}`, label: 'В работе' },
    };
    setRequests(prev => [request, ...prev]);
    return id;
  }, []);

  const updateRequest = useCallback((id, updates) => {
    setRequests(prev => prev.map(r => r.id === id ? { ...r, ...updates } : r));
  }, []);

  const getRequest = useCallback((id) => {
    return requests.find(r => r.id === id) || null;
  }, [requests]);

  return (
    <RequestsContext.Provider value={{ requests, addRequest, updateRequest, getRequest }}>
      {children}
    </RequestsContext.Provider>
  );
}

export function useRequests() {
  const ctx = useContext(RequestsContext);
  if (!ctx) throw new Error('useRequests must be used within RequestsProvider');
  return ctx;
}
