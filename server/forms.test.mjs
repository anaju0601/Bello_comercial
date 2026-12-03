import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFormsServer, loadConfig, MAX_CV_BYTES } from './forms.mjs';

// Isolated test addresses; transport is always injected. No real email is sent.
const env = { APP_ORIGIN: 'http://127.0.0.1:5173', PRIVACY_POLICY_URL: 'https://policy.invalid/privacy', FORM_TOKEN_SECRET: 'test-only-secret-with-at-least-32-characters',
  SMTP_HOST: 'unused.invalid', SMTP_USER: 'test', SMTP_PASS: 'test-only', SMTP_FROM: 'site@test.invalid', QUOTE_TO: 'sales@test.invalid', CAREERS_TO: 'careers@test.invalid' };
const pdf = Buffer.from('%PDF-1.7\n1 0 obj\n<< /Type /Catalog >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF\n');

async function fixture(t, options = {}) {
  const config = loadConfig(options.env || env);
  const messages = [];
  let clock = Date.now();
  const server = createFormsServer({ config, now: () => clock, sendMail: options.sendMail || (async message => { messages.push(message); return { accepted: message.to }; }) });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => { server.closeAllConnections(); server.close(resolve); }));
  const base = `http://127.0.0.1:${server.address().port}`;
  async function gate(kind, wait = true) { const data = await (await fetch(`${base}/api/forms?kind=${kind}`)).json(); if (wait) clock += 4000; return data; }
  const quote = (token, extra = {}, origin = env.APP_ORIGIN) => fetch(`${base}/api/quotes`, { method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json' },
    body: JSON.stringify({ fullName: 'Pessoa Teste', company: 'Empresa de teste', email: 'person@test.invalid', phone: '11912345678', message: 'Teste isolado', serviceLocation: 'Cidade informada pelo usuário',
      privacyAcknowledged: true, marketingOptIn: false, privacyPolicyUrl: env.PRIVACY_POLICY_URL, formToken: token, website: '', ...extra }) });
  async function career(token, content = pdf, filename = 'curriculo.pdf', mime = 'application/pdf', extra = {}) {
    const data = new FormData();
    const values = { fullName: 'Pessoa Teste', email: 'person@test.invalid', phone: '11912345678', city: 'Cidade informada pelo usuário', state: 'SP', experience: 'Experiência de teste', area: 'Comercial', availability: 'A combinar', representation: 'externo', interestState: 'SP', interestCity: 'Cidade de interesse', regions: 'Região informada pelo usuário', privacyAcknowledged: 'true', privacyPolicyUrl: env.PRIVACY_POLICY_URL, formToken: token, website: '', ...extra };
    for (const [key, value] of Object.entries(values)) data.set(key, value);
    data.set('resume', new Blob([content], { type: mime }), filename);
    return fetch(`${base}/api/careers`, { method: 'POST', headers: { Origin: env.APP_ORIGIN }, body: data });
  }
  return { config, messages, gate, quote, career };
}

test('unconfigured service fails closed without sending', async t => {
  const f = await fixture(t, { env: {} });
  assert.equal((await f.gate('quote')).available, false);
  assert.equal((await f.gate('careers')).available, false);
  assert.equal((await f.quote('')).status, 503);
  assert.equal(f.messages.length, 0);
});

test('quote is confirmed only after transport acceptance; retry is idempotent', async t => {
  const f = await fixture(t);
  const gate = await f.gate('quote');
  assert.equal(gate.available, true);
  assert.equal((await f.quote(gate.token)).status, 200);
  assert.equal((await (await f.quote(gate.token)).json()).accepted, true);
  assert.equal(f.messages.length, 1);
  assert.deepEqual(f.messages[0].to, ['sales@test.invalid']);
  assert.equal(f.messages[0].attachments.length, 0);
  assert.match(f.messages[0].text, /serviceLocation/);
});

test('invalid fields and privacy acknowledgement never reach transport', async t => {
  const f = await fixture(t); const { token } = await f.gate('quote');
  for (const extra of [{ email: 'invalid' }, { privacyAcknowledged: false }, { privacyPolicyUrl: 'https://other.invalid' }, { website: 'spam' }]) assert.equal((await f.quote(token, extra)).status, 400);
  assert.equal(f.messages.length, 0);
});

test('origin, token signature, minimum fill time and flow are checked', async t => {
  const f = await fixture(t);
  const early = await f.gate('quote', false);
  assert.equal((await f.quote(early.token)).status, 400);
  const { token } = await f.gate('quote');
  assert.equal((await f.quote(token, {}, 'https://attacker.invalid')).status, 403);
  assert.equal((await f.quote(token + 'tampered')).status, 400);
  const careerGate = await f.gate('careers');
  assert.equal((await f.quote(careerGate.token)).status, 400);
  assert.equal(f.messages.length, 0);
});

test('mail failure is never reported as acceptance', async t => {
  const f = await fixture(t, { sendMail: async () => { throw new Error('private SMTP diagnostic'); } });
  const { token } = await f.gate('quote');
  const response = await f.quote(token);
  assert.equal(response.status, 502);
  const data = await response.json();
  assert.equal(data.accepted, false);
  assert.doesNotMatch(data.message, /private SMTP/);
});

test('careers uses separate recipients and attaches the original PDF in memory', async t => {
  const f = await fixture(t); const { token } = await f.gate('careers');
  const response = await f.career(token);
  assert.equal(response.status, 200);
  assert.deepEqual(f.messages[0].to, ['careers@test.invalid']);
  assert.deepEqual(f.messages[0].attachments[0].content, pdf);
  assert.equal(f.messages[0].attachments[0].filename, 'curriculo.pdf');
});

test('upload rejects invalid signature, extension, active content and oversize', async t => {
  const f = await fixture(t); const { token } = await f.gate('careers');
  assert.equal((await f.career(token, Buffer.from('not a PDF'))).status, 400);
  assert.equal((await f.career(token, pdf, 'resume.exe')).status, 400);
  assert.equal((await f.career(token, Buffer.from('%PDF-1.7\n/JavaScript\n%%EOF'))).status, 400);
  assert.ok([400, 413].includes((await f.career(token, Buffer.alloc(MAX_CV_BYTES + 1, 65))).status));
  assert.equal(f.messages.length, 0);
});

test('server validates states and enforces rate limit', async t => {
  const f = await fixture(t); const { token } = await f.gate('careers');
  assert.equal((await f.career(token, pdf, 'resume.pdf', 'application/pdf', { state: 'XX' })).status, 400);
  for (let i = 0; i < 4; i++) assert.equal((await f.quote('invalid')).status, 400);
  assert.equal((await f.quote('invalid')).status, 429);
  assert.equal(f.messages.length, 0);
});
