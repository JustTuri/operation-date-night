/**
 * CLOUDFLARE WORKER — Real Email OTP Verification API
 * ---------------------------------------------------------------------------
 * Endpoints:
 *   POST /api/otp/request   { email }         -> Sends 6-digit OTP via Resend
 *   POST /api/otp/verify    { email, code }   -> Validates OTP (single-use!)
 *   GET  /api/health                          -> Health check
 *
 * Security controls:
 * - SHA-256 hashed OTPs in KV (never plaintext!)
 * - TTL expiration (default 10 min)
 * - Single-use deletion immediately on success
 * - Max verification attempts lockout (default 5)
 * - Resend cooldown per email (default 60s)
 * - Hourly IP rate limit (default 10)
 * - Strict CORS origin allowlist
 * - Zero PII logging
 */
import { generateOtpCode, generateSessionToken, sha256Hex, timingSafeEqualHex } from './crypto.js';
import { buildOtpEmail, buildNewsletterEmail } from './emailTemplate.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function getAllowedOrigins(env) {
  return String(env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

function corsHeaders(request, env) {
  const origin = request.headers.get('Origin') || '';
  const allowed = getAllowedOrigins(env);
  const headers = {
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Vary': 'Origin',
  };
  if (allowed.includes(origin)) {
    headers['Access-Control-Allow-Origin'] = origin;
  }
  return { headers, originAllowed: !origin || allowed.length === 0 || allowed.includes(origin) };
}

function jsonResponse(body, status, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });
}

export async function handleOtpRequest(request, env, fetchImpl = fetch) {
  const { headers: cors, originAllowed } = corsHeaders(request, env);

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: originAllowed ? 204 : 403, headers: cors });
  }

  if (!originAllowed) {
    return jsonResponse({ error: 'Origin not permitted by CORS allowlist.' }, 403, cors);
  }

  const url = new URL(request.url);

  if (url.pathname === '/api/health' && request.method === 'GET') {
    return jsonResponse({ ok: true, service: 'dra-otp-worker' }, 200, cors);
  }

  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed.' }, 405, cors);
  }

  const kv = env.OTP_KV;
  if (!kv) {
    return jsonResponse({ error: 'Server misconfigured: OTP_KV binding missing.' }, 500, cors);
  }

  const ttlSeconds = Number(env.OTP_TTL_SECONDS || 600);
  const cooldownSeconds = Number(env.RESEND_COOLDOWN_SECONDS || 60);
  const maxAttempts = Number(env.MAX_VERIFY_ATTEMPTS || 5);
  const ipLimit = Number(env.IP_RATE_LIMIT_PER_HOUR || 10);
  const now = Date.now();

  let payload;
  try {
    payload = await request.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON request body.' }, 400, cors);
  }

  const email = String(payload?.email || '').trim().toLowerCase();
  if (!EMAIL_RE.test(email) || email.length > 254) {
    return jsonResponse({ error: 'Please provide a valid email address.' }, 400, cors);
  }

  const emailKey = `otp:${await sha256Hex(email)}`;

  // ------------------------------------------------------------------
  // POST /api/otp/request
  // ------------------------------------------------------------------
  if (url.pathname === '/api/otp/request') {
    // Rate limit by client IP hash (no raw IP or email stored in KV!)
    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    const ipHash = await sha256Hex(ip);
    const rateKey = `rate:${ipHash}`;
    const rateRaw = await kv.get(rateKey);
    const rateCount = rateRaw ? Number(rateRaw) : 0;
    if (rateCount >= ipLimit) {
      return jsonResponse(
        { error: 'Too many requests from this network. Please wait before trying again.' },
        429,
        cors
      );
    }

    // Resend cooldown per email
    const coolKey = `cool:${await sha256Hex(email)}`;
    const coolActive = await kv.get(coolKey);
    if (coolActive) {
      return jsonResponse(
        { error: `Please wait ${cooldownSeconds} seconds before requesting another code.` },
        429,
        cors
      );
    }

    if (!env.RESEND_API_KEY) {
      return jsonResponse({ error: 'Server misconfigured: RESEND_API_KEY missing.' }, 500, cors);
    }

    const code = generateOtpCode();
    const codeHash = await sha256Hex(`${email}:${code}`);
    const expiresAt = now + ttlSeconds * 1000;

    // Dispatch email via Resend API
    const mail = buildOtpEmail({ code, ttlMinutes: Math.round(ttlSeconds / 60) });
    const resendResp = await fetchImpl('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: env.FROM_EMAIL,
        to: [email],
        subject: mail.subject,
        html: mail.html,
        text: mail.text,
      }),
    });

    if (!resendResp.ok) {
      const errData = await resendResp.json().catch(() => ({}));
      const reason = errData?.message || errData?.name || `HTTP ${resendResp.status}`;
      return jsonResponse(
        { error: `Email delivery failed: ${reason}` },
        502,
        cors
      );
    }

    // Persist hashed OTP, cooldown, and IP counter (never store raw code!)
    await kv.put(
      emailKey,
      JSON.stringify({ codeHash, expiresAt, attempts: 0 }),
      { expirationTtl: ttlSeconds }
    );
    await kv.put(coolKey, '1', { expirationTtl: cooldownSeconds });
    await kv.put(rateKey, String(rateCount + 1), { expirationTtl: 3600 });

    return jsonResponse({ ok: true, sent: true, cooldownSeconds }, 200, cors);
  }

  // ------------------------------------------------------------------
  // POST /api/newsletter (Federal Romance Gazette — Issue #01)
  // ------------------------------------------------------------------
  if (url.pathname === '/api/newsletter') {
    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    const ipHash = await sha256Hex(ip);
    const rateKey = `rate:${ipHash}`;
    const rateRaw = await kv.get(rateKey);
    const rateCount = rateRaw ? Number(rateRaw) : 0;
    if (rateCount >= ipLimit) {
      return jsonResponse(
        { error: 'Too many requests from this network. Please wait before trying again.' },
        429,
        cors
      );
    }

    // 1-hour per-email cooldown so nobody can abuse this as a spam cannon!
    const newsKey = `news:${await sha256Hex(email)}`;
    const alreadySent = await kv.get(newsKey);
    if (alreadySent) {
      return jsonResponse(
        { error: 'The Gazette already delivered Issue #01 to this inbox recently! Check your email (or spam folder).' },
        429,
        cors
      );
    }

    if (!env.RESEND_API_KEY) {
      return jsonResponse({ error: 'Server misconfigured: RESEND_API_KEY missing.' }, 500, cors);
    }

    const mail = buildNewsletterEmail();
    const resendResp = await fetchImpl('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: env.FROM_EMAIL,
        to: [email],
        subject: mail.subject,
        html: mail.html,
        text: mail.text,
      }),
    });

    if (!resendResp.ok) {
      const errData = await resendResp.json().catch(() => ({}));
      const reason = errData?.message || errData?.name || `HTTP ${resendResp.status}`;
      return jsonResponse({ error: `Gazette delivery failed: ${reason}` }, 502, cors);
    }

    await kv.put(newsKey, '1', { expirationTtl: 3600 });
    await kv.put(rateKey, String(rateCount + 1), { expirationTtl: 3600 });

    return jsonResponse({ ok: true, sent: true }, 200, cors);
  }

  // ------------------------------------------------------------------
  // POST /api/otp/verify
  // ------------------------------------------------------------------
  if (url.pathname === '/api/otp/verify') {
    const code = String(payload?.code || '').trim();
    if (!/^\d{6}$/.test(code)) {
      return jsonResponse({ error: 'Verification code must be exactly 6 digits.' }, 400, cors);
    }

    const raw = await kv.get(emailKey);
    if (!raw) {
      return jsonResponse({ error: 'No active verification code found or it expired.' }, 400, cors);
    }

    let record;
    try {
      record = JSON.parse(raw);
    } catch {
      await kv.delete(emailKey);
      return jsonResponse({ error: 'Stored code corrupted. Please request a new code.' }, 400, cors);
    }

    if (now > record.expiresAt) {
      await kv.delete(emailKey);
      return jsonResponse({ error: 'Code expired. Please request a fresh 6-digit code.' }, 400, cors);
    }

    if (record.attempts >= maxAttempts) {
      await kv.delete(emailKey);
      return jsonResponse({ error: 'Maximum attempts exceeded. Please request a new code.' }, 429, cors);
    }

    const submittedHash = await sha256Hex(`${email}:${code}`);
    if (!timingSafeEqualHex(submittedHash, record.codeHash)) {
      const nextAttempts = record.attempts + 1;
      if (nextAttempts >= maxAttempts) {
        await kv.delete(emailKey);
        return jsonResponse({ error: 'Too many invalid attempts. Code invalidated; please resend.' }, 429, cors);
      }
      const remainingTtl = Math.max(60, Math.ceil((record.expiresAt - now) / 1000));
      await kv.put(
        emailKey,
        JSON.stringify({ ...record, attempts: nextAttempts }),
        { expirationTtl: remainingTtl }
      );
      return jsonResponse(
        { error: `Invalid code. ${maxAttempts - nextAttempts} attempt(s) remaining.` },
        401,
        cors
      );
    }

    // SUCCESS — Single-use: immediately delete code from KV!
    await kv.delete(emailKey);
    const sessionToken = generateSessionToken();
    return jsonResponse({ ok: true, verified: true, sessionToken }, 200, cors);
  }

  return jsonResponse({ error: 'Not found.' }, 404, cors);
}

export default {
  fetch(request, env) {
    return handleOtpRequest(request, env);
  },
};
