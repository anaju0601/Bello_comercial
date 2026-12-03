import { createServer } from 'node:http';
import { createHash, createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import Busboy from 'busboy';
import nodemailer from 'nodemailer';

export const MAX_CV_BYTES = 5 * 1024 * 1024;
const EMAIL = /^[^\s@<>\r\n]+@[^\s@<>\r\n]+\.[^\s@<>\r\n]+$/;
const STATES = new Set('AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' '));
const recipients = value => (value || '').split(',').map(v => v.trim()).filter(Boolean);
const validRecipients = values => values.length > 0 && values.length <= 5 && values.every(value => EMAIL.test(value));

export function loadConfig(env = process.env) {
  const config = {
    origin: env.APP_ORIGIN || '', policy: env.PRIVACY_POLICY_URL || '', secret: env.FORM_TOKEN_SECRET || '',
    from: env.SMTP_FROM || '', quoteTo: recipients(env.QUOTE_TO), careersTo: recipients(env.CAREERS_TO),
    smtp: { host: env.SMTP_HOST || '', port: Number(env.SMTP_PORT || 587), secure: env.SMTP_PORT === '465',
      requireTLS: env.SMTP_PORT !== '465', auth: { user: env.SMTP_USER || '', pass: env.SMTP_PASS || '' },
      connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 20000, disableFileAccess: true, disableUrlAccess: true },
  };
  const isWebUrl = (value, protocols) => { try { return protocols.includes(new URL(value).protocol); } catch { return false; } };
  config.ready = isWebUrl(config.origin, ['http:', 'https:']) && isWebUrl(config.policy, ['https:']) && config.secret.length >= 32 &&
    EMAIL.test(config.from) && !!config.smtp.host && [465, 587].includes(config.smtp.port) && !!config.smtp.auth.user && !!config.smtp.auth.pass;
  return config;
}

function failure(status, message) { return Object.assign(new Error(message), { status }); }
function json(response, status, body) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
  response.end(JSON.stringify(body));
}
function signature(secret, value) { return createHmac('sha256', secret).update(value).digest('hex'); }
function verifyToken(token, kind, config, now) {
  const [time, nonce, flow, mac, extra] = String(token || '').split('.');
  const value = `${time}.${nonce}.${flow}`;
  if (extra || flow !== kind || !/^[a-f0-9-]{36}$/.test(nonce || '') || !/^[a-f0-9]{64}$/.test(mac || '') ||
    !timingSafeEqual(Buffer.from(mac), Buffer.from(signature(config.secret, value)))) throw failure(400, 'Atualize a página e tente novamente.');
  const age = now - Number(time);
  if (!Number.isFinite(age) || age < 3000) throw failure(400, 'Aguarde alguns segundos antes de enviar.');
  if (age > 30 * 60 * 1000) throw failure(400, 'Sua sessão expirou. Atualize a página antes de enviar.');
  return nonce;
}

async function readJson(request) {
  if (!request.headers['content-type']?.startsWith('application/json')) throw failure(415, 'Formato de envio inválido.');
  const chunks = []; let length = 0;
  for await (const chunk of request) {
    length += chunk.length;
    if (length > 24000) throw failure(413, 'A solicitação excede o limite permitido.');
    chunks.push(chunk);
  }
  try {
    const value = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error();
    return { fields: value };
  } catch { throw failure(400, 'Dados de envio inválidos.'); }
}

function readApplication(request) {
  return new Promise((resolve, reject) => {
    let parser;
    try { parser = Busboy({ headers: request.headers, limits: { fileSize: MAX_CV_BYTES, files: 1, fields: 24, parts: 25, fieldSize: 6000 } }); }
    catch { reject(failure(415, 'Envie os dados e o currículo pelo formulário.')); return; }
    const fields = Object.create(null); let attachment; let problem; let bytes = 0;
    const invalid = message => { problem ||= failure(400, message); };
    request.on('data', chunk => {
      bytes += chunk.length;
      if (bytes > MAX_CV_BYTES + 160000) { problem = failure(413, 'O currículo deve ter no máximo 5 MB.'); request.unpipe(parser); parser.destroy(problem); request.resume(); }
    });
    request.on('aborted', () => parser.destroy(failure(400, 'Envio interrompido.')));
    parser.on('field', (name, value, info) => {
      if (info.valueTruncated || Object.hasOwn(fields, name)) invalid('Um campo excede o limite ou está repetido.');
      fields[name] = value;
    });
    parser.on('file', (name, stream, info) => {
      const chunks = [];
      if (name !== 'resume' || !/\.pdf$/i.test(info.filename) || !['application/pdf', 'application/octet-stream'].includes(info.mimeType)) invalid('Anexe um currículo em PDF.');
      stream.on('limit', () => invalid('O currículo deve ter no máximo 5 MB.'));
      stream.on('data', chunk => chunks.push(chunk));
      stream.on('error', reject);
      stream.on('end', () => { attachment = Buffer.concat(chunks); if (stream.truncated) invalid('O currículo deve ter no máximo 5 MB.'); });
    });
    for (const event of ['filesLimit', 'fieldsLimit', 'partsLimit']) parser.on(event, () => invalid('Quantidade de campos ou arquivos inválida.'));
    parser.on('error', reject);
    parser.on('close', () => {
      if (!attachment?.length || attachment.subarray(0, 5).toString() !== '%PDF-' || !attachment.subarray(-2048).includes(Buffer.from('%%EOF'))) invalid('O arquivo não é um PDF válido.');
      // Active content is rejected; this is not a substitute for antivirus scanning by the mail provider.
      if (attachment && /\/(JavaScript|JS|Launch|EmbeddedFile|RichMedia|OpenAction)\b/.test(attachment.toString('latin1'))) invalid('Envie um PDF sem conteúdo ativo ou arquivos incorporados.');
      if (problem) reject(problem); else resolve({ fields, attachment });
    });
    request.pipe(parser);
  });
}

export function validateFields(fields, kind, policy) {
  const clean = {};
  const required = kind === 'quote' ? { fullName: 120, company: 160, phone: 30, email: 254 } :
    { fullName: 120, email: 254, phone: 30, city: 120, state: 2, experience: 4000, area: 120, availability: 500, representation: 20, interestState: 2, interestCity: 120, regions: 1000 };
  const optional = kind === 'quote' ? { serviceLocation: 180, message: 3000 } : {};
  for (const [name, max] of Object.entries({ ...required, ...optional })) {
    const value = fields[name];
    if (value !== undefined && typeof value !== 'string') throw failure(400, 'Há campos com formato inválido.');
    const text = (value || '').trim();
    if ((name in required && !text) || text.length > max || text.includes('\0')) throw failure(400, 'Revise os campos obrigatórios e seus limites.');
    clean[name] = text;
  }
  if (clean.fullName.length < 2 || !/\p{L}/u.test(clean.fullName) || !EMAIL.test(clean.email) ||
    !/^\+?[\d\s().-]+$/.test(clean.phone) || !/^\d{10,15}$/.test(clean.phone.replace(/\D/g, '')) || /^(\d)\1+$/.test(clean.phone.replace(/\D/g, ''))) throw failure(400, 'Informe nome, e-mail e telefone válidos.');
  if (![true, 'true'].includes(fields.privacyAcknowledged) || fields.privacyPolicyUrl !== policy) throw failure(400, 'Confirme a Política de Privacidade atual.');
  if (kind === 'careers' && (!STATES.has(clean.state) || !STATES.has(clean.interestState) || !['interno', 'externo'].includes(clean.representation))) throw failure(400, 'Revise os estados e o tipo de representação.');
  clean.privacyPolicyUrl = policy;
  clean.privacyAcknowledged = true;
  if (kind === 'quote') clean.marketingOptIn = fields.marketingOptIn === true;
  return clean;
}

export function createFormsServer({ config = loadConfig(), sendMail, now = () => Date.now() } = {}) {
  const transport = sendMail ? null : nodemailer.createTransport(config.smtp);
  const send = sendMail || (message => transport.sendMail(message));
  const limits = new Map(); const submissions = new Map();
  let inFlight = 0;
  function rateLimit(key, max, window) {
    const time = now();
    for (const [id, value] of limits) if (value.until <= time) limits.delete(id);
    if (limits.size >= 10000 && !limits.has(key)) throw failure(429, 'Serviço ocupado. Tente mais tarde.');
    const record = limits.get(key) || { count: 0, until: time + window };
    limits.set(key, record);
    if (++record.count > max) throw failure(429, 'Muitas tentativas. Aguarde antes de tentar novamente.');
  }
  const server = createServer(async (request, response) => {
    let reserved = false;
    try {
      const path = new URL(request.url, 'http://internal').pathname;
      const kind = path === '/api/quotes' ? 'quote' : path === '/api/careers' ? 'careers' : null;
      const ip = request.socket.remoteAddress; // Never trust client-supplied forwarding headers.
      if (request.method === 'GET' && path === '/api/forms') {
        rateLimit(`gate:${ip}`, 30, 60000);
        const flow = new URL(request.url, 'http://internal').searchParams.get('kind');
        if (!['quote', 'careers'].includes(flow)) throw failure(400, 'Formulário desconhecido.');
        const value = `${now()}.${randomUUID()}.${flow}`;
        json(response, 200, { available: config.ready && validRecipients(flow === 'quote' ? config.quoteTo : config.careersTo),
          privacyPolicyUrl: config.policy, token: config.secret.length >= 32 ? `${value}.${signature(config.secret, value)}` : '' });
        return;
      }
      if (request.method !== 'POST' || !kind) { json(response, 404, { accepted: false, message: 'Recurso não encontrado.' }); return; }
      if (!config.ready || !validRecipients(kind === 'quote' ? config.quoteTo : config.careersTo)) throw failure(503, 'O envio ainda não está configurado.');
      if (request.headers.origin !== config.origin || request.headers['sec-fetch-site'] === 'cross-site') throw failure(403, 'Origem de envio não autorizada.');
      rateLimit(`post:${ip}`, 5, 15 * 60000);
      if (inFlight >= 4) throw failure(503, 'Serviço ocupado. Aguarde e tente novamente.');
      inFlight++; reserved = true;
      const { fields, attachment } = kind === 'quote' ? await readJson(request) : await readApplication(request);
      if (fields.website) throw failure(400, 'Não foi possível validar a solicitação.');
      const nonce = verifyToken(fields.formToken, kind, config, now());
      const clean = validateFields(fields, kind, config.policy);
      const digest = createHash('sha256').update(JSON.stringify(clean)).update(attachment || '').digest('hex');
      for (const [id, value] of submissions) if (value.until < now()) submissions.delete(id);
      const previous = submissions.get(nonce);
      if (previous) {
        if (previous.digest === digest && previous.accepted) { json(response, 200, { accepted: true }); return; }
        throw failure(409, 'Uma solicitação já está em processamento. Aguarde ou atualize a página.');
      }
      if (submissions.size >= 10000) throw failure(503, 'Serviço ocupado. Tente mais tarde.');
      submissions.set(nonce, { digest, accepted: false, until: now() + 31 * 60000 });
      try {
        const to = kind === 'quote' ? config.quoteTo : config.careersTo;
        const result = await send({ from: config.from, to, replyTo: clean.email,
          subject: kind === 'quote' ? 'BELLO — Solicitação comercial pelo site' : 'BELLO — Candidatura pelo site',
          text: Object.entries(clean).map(([key, value]) => `${key}: ${String(value)}`).join('\n\n'),
          attachments: attachment ? [{ filename: 'curriculo.pdf', content: attachment, contentType: 'application/pdf', contentDisposition: 'attachment' }] : [],
          disableFileAccess: true, disableUrlAccess: true });
        if (!to.every(address => result.accepted?.some(value => String(value).toLowerCase() === address.toLowerCase()))) throw new Error('SMTP did not accept all recipients');
        submissions.get(nonce).accepted = true;
        json(response, 200, { accepted: true });
      } catch {
        submissions.delete(nonce);
        throw failure(502, 'Não foi possível confirmar o envio. Seus dados foram mantidos para tentar novamente.');
      }
    } catch (error) {
      if (!response.headersSent) json(response, error.status || 400, { accepted: false, message: error.status ? error.message : 'Não foi possível processar a solicitação.' });
    } finally { if (reserved) inFlight--; }
  });
  server.requestTimeout = 45000;
  server.headersTimeout = 10000;
  server.maxHeadersCount = 40;
  server.on('close', () => transport?.close());
  return server;
}
