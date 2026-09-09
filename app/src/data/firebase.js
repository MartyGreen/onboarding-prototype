/**
 * Общий модуль для работы с Firebase Realtime Database (REST API).
 * Единая точка определения URL и утилитных функций.
 */

export const FIREBASE_DB_URL = 'https://datagatetest-4f190-default-rtdb.firebaseio.com';

/**
 * GET-запрос к Firebase. Возвращает массив объектов с полем _key.
 */
export async function fbFetch(path) {
  try {
    const res = await fetch(`${FIREBASE_DB_URL}/${path}.json`);
    const data = await res.json();
    if (!data) return [];
    return Object.entries(data).map(([key, val]) => ({ ...val, _key: key }));
  } catch (err) {
    console.warn('Firebase fetch failed:', err);
    return [];
  }
}

/**
 * PATCH-запрос к Firebase (обновление полей).
 */
export async function fbUpdate(path, data) {
  try {
    await fetch(`${FIREBASE_DB_URL}/${path}.json`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
  } catch (err) {
    console.warn('Firebase update failed:', err);
  }
}

/**
 * POST-запрос к Firebase (создание записи). Возвращает сгенерированный ключ.
 */
export async function fbPush(path, data) {
  try {
    const res = await fetch(`${FIREBASE_DB_URL}/${path}.json`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const result = await res.json();
    return result?.name || null;
  } catch (err) {
    console.warn('Firebase push failed:', err);
    return null;
  }
}
