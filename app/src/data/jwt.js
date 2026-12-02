/**
 * JWT (Ed25519) утилиты для интеграции с Data Gate — КЛИЕНТСКАЯ ЧАСТЬ.
 *
 * Схема:
 *   1. Data Gate открывает прототип с ?token=<JWT>, подписанным приватным ключом Data Gate.
 *      Прототип верифицирует его публичным ключом Data Gate и извлекает redirect_url.
 *   2. По завершении исследования фронтенд отправляет данные на серверный API (/api/completion),
 *      который подписывает StudyCompletionClaims приватным ключом и возвращает JWT.
 *
 * ⚠️  Приватный ключ прототипа НЕ хранится на фронте — он только на сервере (api/).
 *     Здесь только публичный ключ Data Gate (не секрет) для верификации входящих токенов.
 *
 * Используется Web Crypto API (SubtleCrypto) — Ed25519.
 */

// ── Публичный ключ Data Gate (не секрет) ──

/** Публичный ключ Data Gate (Ed25519, SPKI) — для верификации входящих токенов */
const DATAGATE_PUBLIC_KEY_PEM = `-----BEGIN PUBLIC KEY-----
MCowBQYDK2VwAyEAQ61XxL82uoiQgbevoG3D4bb+dfT/A50rrmHxCkpOCm8=
-----END PUBLIC KEY-----`;

// ── Helpers ──

function pemToArrayBuffer(pem) {
  const b64 = pem
    .replace(/-----BEGIN [A-Z ]+-----/g, '')
    .replace(/-----END [A-Z ]+-----/g, '')
    .replace(/\s/g, '');
  const binary = atob(b64);
  const buf = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) buf[i] = binary.charCodeAt(i);
  return buf.buffer;
}

/** Base64url decode */
function b64urlDecode(str) {
  let s = str.replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  const binary = atob(s);
  const buf = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) buf[i] = binary.charCodeAt(i);
  return buf;
}

function strToUint8(s) {
  return new TextEncoder().encode(s);
}

function uint8ToStr(buf) {
  return new TextDecoder().decode(buf);
}

// ── Import key ──

let _dgPublicKey = null;

async function getDataGatePublicKey() {
  if (_dgPublicKey) return _dgPublicKey;
  _dgPublicKey = await crypto.subtle.importKey(
    'spki',
    pemToArrayBuffer(DATAGATE_PUBLIC_KEY_PEM),
    { name: 'Ed25519' },
    false,
    ['verify']
  );
  return _dgPublicKey;
}

// ── JWT decode / verify ──

/**
 * Декодирует JWT без верификации (для быстрого чтения payload).
 * @param {string} token
 * @returns {object} payload
 */
export function decodeJwtPayload(token) {
  const parts = token.split('.');
  if (parts.length !== 3) throw new Error('Invalid JWT format');
  const payload = JSON.parse(uint8ToStr(b64urlDecode(parts[1])));
  return payload;
}

/**
 * Верифицирует JWT от Data Gate (подписанный приватным ключом Data Gate)
 * с помощью публичного ключа Data Gate.
 * @param {string} token — JWT строка
 * @returns {Promise<object>} — декодированный payload при успехе
 * @throws при невалидной подписи или истёкшем токене
 */
export async function verifyDataGateJwt(token) {
  const parts = token.split('.');
  if (parts.length !== 3) throw new Error('Invalid JWT format');

  const [headerB64, payloadB64, sigB64] = parts;

  // Верифицируем подпись
  const key = await getDataGatePublicKey();
  const data = strToUint8(`${headerB64}.${payloadB64}`);
  const signature = b64urlDecode(sigB64);

  const valid = await crypto.subtle.verify(
    { name: 'Ed25519' },
    key,
    signature,
    data
  );

  if (!valid) throw new Error('JWT signature verification failed');

  const payload = JSON.parse(uint8ToStr(b64urlDecode(payloadB64)));

  // Проверяем exp
  if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
    throw new Error('JWT expired');
  }

  return payload;
}

// ── API client for completion JWT ──

/**
 * URL серверного API для подписи JWT.
 * В dev — локальный сервер, в prod — переменная окружения VITE_API_URL.
 */
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

/**
 * Запрашивает подпись StudyCompletionClaims у серверного API.
 * Приватный ключ НИКОГДА не покидает сервер.
 *
 * @param {object} claims — { sub, study_id, status, summary }
 * @returns {Promise<string>} — подписанный JWT
 */
export async function requestCompletionJwt(claims) {
  const res = await fetch(`${API_BASE_URL}/api/completion`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(claims),
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `API error: ${res.status}`);
  }

  const { token } = await res.json();
  if (!token) throw new Error('API returned empty token');
  return token;
}
