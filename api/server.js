/**
 * JWT-signing microservice для интеграции прототипа с Data Gate.
 *
 * Фронтенд отправляет POST /api/completion с данными участника,
 * сервер подписывает StudyCompletionClaims приватным ключом Ed25519
 * и возвращает готовый JWT.
 *
 * Переменные окружения:
 *   PROTOTYPE_PRIVATE_KEY  — Ed25519 приватный ключ в PEM-формате (PKCS#8)
 *   PORT                   — порт сервера (по умолчанию 3001)
 *   ALLOWED_ORIGINS        — разрешённые CORS origins через запятую
 *                            (по умолчанию http://localhost:5173,http://localhost:5174,https://martygreen.github.io)
 */

import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import crypto from 'node:crypto';

const app = express();
const PORT = process.env.PORT || 3001;

// ── CORS ──

const defaultOrigins = [
  'http://localhost:5173',
  'http://localhost:5174',
  'https://martygreen.github.io',
];
const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(',').map(s => s.trim())
  : defaultOrigins;

app.use(cors({
  origin: (origin, cb) => {
    // Allow requests with no origin (curl, server-to-server)
    if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
    cb(new Error('CORS not allowed'));
  },
  methods: ['POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type'],
}));

app.use(express.json());

// ── Load private key ──

function loadPrivateKey() {
  const pem = process.env.PROTOTYPE_PRIVATE_KEY;
  if (!pem) {
    console.error('❌ PROTOTYPE_PRIVATE_KEY environment variable is not set!');
    console.error('   Set it to the Ed25519 private key in PEM format (PKCS#8).');
    process.exit(1);
  }

  // Normalize: env var may have literal \\n instead of newlines
  const normalizedPem = pem.replace(/\\n/g, '\n').trim();

  try {
    const key = crypto.createPrivateKey({
      key: normalizedPem,
      format: 'pem',
      type: 'pkcs8',
    });
    console.log('✅ Private key loaded successfully (Ed25519)');
    return key;
  } catch (err) {
    console.error('❌ Failed to load private key:', err.message);
    process.exit(1);
  }
}

const privateKey = loadPrivateKey();

// ── JWT helpers ──

function b64url(buf) {
  return Buffer.from(buf).toString('base64url');
}

function signJwt(payload) {
  const header = { alg: 'EdDSA', typ: 'JWT' };
  const headerB64 = b64url(JSON.stringify(header));
  const payloadB64 = b64url(JSON.stringify(payload));

  const signingInput = `${headerB64}.${payloadB64}`;
  const signature = crypto.sign(null, Buffer.from(signingInput), privateKey);

  return `${signingInput}.${b64url(signature)}`;
}

// ── POST /api/completion ──

app.post('/api/completion', (req, res) => {
  try {
    const { sub, study_id, status, summary } = req.body;

    // Validate required fields
    if (!sub || !study_id || !status) {
      return res.status(400).json({
        error: 'Missing required fields: sub, study_id, status',
      });
    }

    const validStatuses = ['completed', 'partial', 'abandoned'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        error: `Invalid status. Must be one of: ${validStatuses.join(', ')}`,
      });
    }

    const now = Math.floor(Date.now() / 1000);

    const claims = {
      sub: String(sub),
      study_id: String(study_id),
      status,
      jti: `${sub}-${now}-${crypto.randomBytes(4).toString('hex')}`,
      completed_at: now,
      summary: summary || null,
      iat: now,
      exp: now + 3600, // 1 hour
    };

    const jwt = signJwt(claims);

    console.log(`[completion] sub=${sub} study=${study_id} status=${status}`);

    res.json({ token: jwt });
  } catch (err) {
    console.error('[completion] Error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ── Health check ──

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'onboarding-prototype-api' });
});

// ── Start ──

app.listen(PORT, () => {
  console.log(`🚀 JWT signing server running on http://localhost:${PORT}`);
  console.log(`   POST /api/completion — sign StudyCompletionClaims`);
  console.log(`   GET  /api/health     — health check`);
});
