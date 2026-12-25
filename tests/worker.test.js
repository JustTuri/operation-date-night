import test from 'node:test';
import assert from 'node:assert/strict';
import { handleOtpRequest } from '../worker/src/index.js';

function createMemoryKv() {
  const map = new Map();
  return {
    async get(key) {
      return map.has(key) ? map.get(key) : null;
    },
    async put(key, val) {
      map.set(key, val);
    },
    async delete(key) {
      map.delete(key);
    },
    _dump() {
      return map;
    },
  };
}

function makeEnv(kv) {
  return {
    OTP_KV: kv,
    ALLOWED_ORIGINS: 'https://date-auth.example.com',
    FROM_EMAIL: 'DRA <verify@example.com>',
    RESEND_API_KEY: 're_test_secret',
    OTP_TTL_SECONDS: '600',
    RESEND_COOLDOWN_SECONDS: '60',
    MAX_VERIFY_ATTEMPTS: '3',
    IP_RATE_LIMIT_PER_HOUR: '5',
  };
}

function makeReq(path, body, origin = 'https://date-auth.example.com', ip = '1.2.3.4') {
  return new Request(`https://worker.example.com${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Origin: origin,
      'CF-Connecting-IP': ip,
    },
    body: JSON.stringify(body),
  });
}

test('worker: full OTP lifecycle (hashed storage, cooldown, single-use, CORS, lockout)', async () => {
  const kv = createMemoryKv();
  const env = makeEnv(kv);
  let capturedCode = null;

  const mockFetch = async (_url, opts) => {
    const payload = JSON.parse(opts.body);
    const match = payload.text.match(/(\d{6})/);
    capturedCode = match ? match[1] : null;
    return new Response(JSON.stringify({ id: 'email_123' }), { status: 200 });
  };

  // Disallowed CORS origin rejected
  const badOrigin = await handleOtpRequest(
    makeReq('/api/otp/request', { email: 'her@example.com' }, 'https://evil.example.net'),
    env,
    mockFetch
  );
  assert.equal(badOrigin.status, 403);

  // Invalid email rejected
  const badEmail = await handleOtpRequest(
    makeReq('/api/otp/request', { email: 'not-an-email' }),
    env,
    mockFetch
  );
  assert.equal(badEmail.status, 400);

  // Valid OTP request succeeds & sends 6-digit code
  const reqOk = await handleOtpRequest(
    makeReq('/api/otp/request', { email: 'her@example.com' }),
    env,
    mockFetch
  );
  assert.equal(reqOk.status, 200);
  assert.match(capturedCode, /^\d{6}$/);

  // Raw OTP must NOT be stored plaintext anywhere in KV!
  for (const val of kv._dump().values()) {
    assert.equal(val.includes(capturedCode), false, 'Plaintext OTP leaked in KV!');
  }

  // Immediate resend hits cooldown (429)
  const cool = await handleOtpRequest(
    makeReq('/api/otp/request', { email: 'her@example.com' }),
    env,
    mockFetch
  );
  assert.equal(cool.status, 429);

  // Wrong code rejected with 401
  const wrong = await handleOtpRequest(
    makeReq('/api/otp/verify', { email: 'her@example.com', code: '000000' === capturedCode ? '111111' : '000000' }),
    env,
    mockFetch
  );
  assert.equal(wrong.status, 401);

  // Correct code succeeds!
  const verified = await handleOtpRequest(
    makeReq('/api/otp/verify', { email: 'her@example.com', code: capturedCode }),
    env,
    mockFetch
  );
  assert.equal(verified.status, 200);
  const vJson = await verified.json();
  assert.equal(vJson.verified, true);
  assert.ok(vJson.sessionToken);

  // Reusing same code fails (SINGLE-USE!)
  const replay = await handleOtpRequest(
    makeReq('/api/otp/verify', { email: 'her@example.com', code: capturedCode }),
    env,
    mockFetch
  );
  assert.equal(replay.status, 400);
});

test('worker: locks out after MAX_VERIFY_ATTEMPTS invalid tries', async () => {
  const kv = createMemoryKv();
  const env = makeEnv(kv);
  let code = null;
  const mockFetch = async (_u, opts) => {
    code = JSON.parse(opts.body).text.match(/(\d{6})/)[1];
    return new Response('{}', { status: 200 });
  };

  await handleOtpRequest(makeReq('/api/otp/request', { email: 'lock@example.com' }), env, mockFetch);
  const wrongCode = code === '999999' ? '888888' : '999999';

  assert.equal((await handleOtpRequest(makeReq('/api/otp/verify', { email: 'lock@example.com', code: wrongCode }), env, mockFetch)).status, 401);
  assert.equal((await handleOtpRequest(makeReq('/api/otp/verify', { email: 'lock@example.com', code: wrongCode }), env, mockFetch)).status, 401);
  // 3rd wrong attempt invalidates & deletes code!
  assert.equal((await handleOtpRequest(makeReq('/api/otp/verify', { email: 'lock@example.com', code: wrongCode }), env, mockFetch)).status, 429);
  // Even real code now fails because it was invalidated
  assert.equal((await handleOtpRequest(makeReq('/api/otp/verify', { email: 'lock@example.com', code }), env, mockFetch)).status, 400);
});

test('worker: rejects expired OTP cleanly', async () => {
  const kv = createMemoryKv();
  const env = makeEnv(kv);
  let code = null;
  const mockFetch = async (_u, opts) => {
    code = JSON.parse(opts.body).text.match(/(\d{6})/)[1];
    return new Response('{}', { status: 200 });
  };

  await handleOtpRequest(makeReq('/api/otp/request', { email: 'exp@example.com' }), env, mockFetch);
  // Force expiry timestamp into the past
  for (const [k, v] of kv._dump().entries()) {
    if (k.startsWith('otp:')) {
      const rec = JSON.parse(v);
      rec.expiresAt = Date.now() - 5000;
      kv._dump().set(k, JSON.stringify(rec));
    }
  }
  const resp = await handleOtpRequest(makeReq('/api/otp/verify', { email: 'exp@example.com', code }), env, mockFetch);
  assert.equal(resp.status, 400);
});

test('worker: /api/newsletter delivers Gazette Issue #01 and enforces 1-hr cooldown', async () => {
  const kv = createMemoryKv();
  const env = makeEnv(kv);
  let sentSubject = '';
  const mockFetch = async (_u, opts) => {
    sentSubject = JSON.parse(opts.body).subject;
    return new Response(JSON.stringify({ id: 'news_1' }), { status: 200 });
  };

  const bad = await handleOtpRequest(makeReq('/api/newsletter', { email: 'nope' }), env, mockFetch);
  assert.equal(bad.status, 400);

  const ok = await handleOtpRequest(makeReq('/api/newsletter', { email: 'val@example.com' }), env, mockFetch);
  assert.equal(ok.status, 200);
  assert.match(sentSubject, /Federal Romance Gazette/i);

  const dup = await handleOtpRequest(makeReq('/api/newsletter', { email: 'val@example.com' }), env, mockFetch);
  assert.equal(dup.status, 429);
});
