/**
 * End-to-end tests against the built app and a throwaway PostgreSQL database.
 * The database is wiped and re-seeded, so only a local one ending in "_test" is accepted.
 */
import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ChildProcess, execFileSync, spawn } from 'node:child_process';
import { rm } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createHmac } from 'node:crypto';
import { PrismaClient } from '@prisma/client';

const DATABASE_URL = process.env.TEST_DATABASE_URL || 'postgresql://postgres@localhost:5433/smartindia_crm_test?sslmode=disable';
const target = new URL(DATABASE_URL);
if (!['localhost', '127.0.0.1'].includes(target.hostname) || !target.pathname.endsWith('_test')) {
  throw new Error('TEST_DATABASE_URL must be a local database whose name ends in "_test".');
}

const PORT = 3100;
const BASE = `http://localhost:${PORT}`;
const FAKE = 'http://127.0.0.1:3199';
const env: NodeJS.ProcessEnv = {
  ...process.env,
  DATABASE_URL,
  NODE_ENV: 'production',
  NEXTAUTH_SECRET: 'test-only-secret-0123456789-abcdefghij',
  NEXTAUTH_URL: BASE,
  SEED_DEMO_DATA: 'true',
  // No outside services during tests.
  GEMINI_API_KEY: '', ANTHROPIC_API_KEY: '', ANTHROPIC_AUTH_TOKEN: '', RESEND_API_KEY: '', S3_ENDPOINT: '',
  // Meta, WhatsApp and the AI provider are all played by the fake server below.
  OPENAI_API_KEY: 'test', OPENAI_BASE_URL: FAKE, META_GRAPH_URL: FAKE,
  META_APP_SECRET: 'test-app-secret', META_ACCESS_TOKEN: 'test', META_VERIFY_TOKEN: 'verify',
  WHATSAPP_ACCESS_TOKEN: 'test', WHATSAPP_PHONE_NUMBER_ID: '111', WHATSAPP_WELCOME_TEMPLATE: 'welcome',
  WHATSAPP_TEMPLATE_HAS_NAME: 'true', WHATSAPP_TEMPLATE_HAS_PACKAGE: 'true', WHATSAPP_REPLY_DELAY_MS: '0',
};
const run = (...args: string[]) => execFileSync(process.execPath, args, { env, stdio: 'pipe' });

/** Every run starts from the same data. Only ever runs against the "_test" database checked above. */
async function emptyTestDatabase() {
  const db = new PrismaClient({ datasourceUrl: DATABASE_URL });
  const tables = await db.$queryRaw<{ tablename: string }[]>`SELECT tablename FROM pg_tables WHERE schemaname = 'public'`;
  await db.$executeRawUnsafe(`TRUNCATE ${tables.map((t) => `"${t.tablename}"`).join(', ')} CASCADE`);
  await db.$disconnect();
}

let server: ChildProcess;
const sent: any[] = [];
const aiPrompts: string[] = [];
const fake = createServer((req, res) => {
  let raw = '';
  req.on('data', (c) => (raw += c));
  req.on('end', () => {
    const json = (status: number, body: unknown) => res.writeHead(status, { 'Content-Type': 'application/json' }).end(JSON.stringify(body));
    if (req.url!.endsWith('/chat/completions')) {
      const system = JSON.parse(raw).messages[0].content as string;
      // The website chat gets an outage, which exercises its built-in replies.
      if (!system.includes('WhatsApp assistant')) return json(500, { error: { message: 'down' } });
      aiPrompts.push(system);
      const answer = { reply: 'AI: happy to help', name: '', company: '', email: '', phone: '', interestedPackage: 'Business Website', requirements: 'Needs a clinic website', budgetInr: 0, timeline: '', needsHuman: false };
      return json(200, { choices: [{ message: { content: JSON.stringify(answer) } }] });
    }
    if (req.url!.endsWith('/111/messages')) {
      sent.push(JSON.parse(raw));
      return json(200, { messages: [{ id: `wamid.out.${sent.length}` }] });
    }
    json(200, { field_data: [
      { name: 'full_name', values: ['Meera Shah'] },
      { name: 'phone_number', values: ['+919000000010'] },
      { name: 'which_package', values: ['business_website'] },
    ] });
  });
});

/** Posts a webhook signed the way Meta signs it. */
async function webhook(path: string, payload: unknown) {
  const body = JSON.stringify(payload);
  const signature = `sha256=${createHmac('sha256', env.META_APP_SECRET!).update(body).digest('hex')}`;
  return (await fetch(BASE + path, { method: 'POST', headers: { 'x-hub-signature-256': signature }, body })).status;
}
const incoming = (from: string, id: string, text: string, extra: object = {}) =>
  webhook('/api/webhooks/whatsapp', { entry: [{ changes: [{ field: 'messages', value: {
    metadata: { phone_number_id: '111' },
    contacts: [{ wa_id: from, profile: { name: 'Ad Visitor' } }],
    messages: [{ from, id, type: 'text', timestamp: String(Math.floor(Date.now() / 1000)), text: { body: text }, ...extra }],
  } }] }] });

async function eventually<T>(read: () => Promise<T | undefined | false> | T | undefined | false): Promise<T> {
  for (let i = 0; i < 60; i++) {
    const value = await read();
    if (value) return value;
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error('Timed out waiting');
}
const findLead = async (phone: string) => {
  const { data } = await call('/api/leads', { as: 'admin' });
  return (data.leads || data).find((l: any) => String(l.phone).includes(phone));
};
const uploaded: string[] = [];
const cookies: Record<string, string> = {};

async function call(path: string, options: { as?: string; method?: string; body?: unknown; form?: FormData } = {}) {
  const res = await fetch(BASE + path, {
    method: options.method || (options.body || options.form ? 'POST' : 'GET'),
    headers: {
      ...(options.as ? { cookie: cookies[options.as] } : {}),
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: options.form || (options.body ? JSON.stringify(options.body) : undefined),
  });
  const json = await res.clone().json().catch(() => null);
  return { status: res.status, data: json?.data, res };
}

async function upload(as: string) {
  const form = new FormData();
  form.append('file', new Blob(['%PDF-1.4 test'], { type: 'application/pdf' }), 'quote.pdf');
  const { data } = await call('/api/storage/upload', { as, form });
  uploaded.push(data.key);
  return data;
}

before(async () => {
  await new Promise<void>((r) => fake.listen(3199, '127.0.0.1', r));
  run('node_modules/prisma/build/index.js', 'db', 'push', '--skip-generate', '--accept-data-loss');
  await emptyTestDatabase();
  run('node_modules/tsx/dist/cli.mjs', 'prisma/seed.ts');
  server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-p', String(PORT)], { env, stdio: 'ignore' });
  for (let i = 0; i < 60; i++) {
    if (await fetch(`${BASE}/api/health`).then((r) => r.ok, () => false)) break;
    await new Promise((r) => setTimeout(r, 1000));
  }
  const accounts = {
    admin: ['admin@crm.local', 'Admin@123'],
    sales: ['ananya@smartindia.internal', 'Password@123'],
    pm: ['sameer@smartindia.internal', 'Password@123'],
    client: ['rajesh@singhanialogistics.com', 'Client@123'],
    dev: ['amitav@smartindia.internal', 'Password@123'],
  };
  for (const [who, [email, password]] of Object.entries(accounts)) {
    const { res } = await call('/api/auth/login', { body: { email, password } });
    assert.equal(res.status, 200, `${who} can sign in`);
    cookies[who] = res.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ');
  }
}, { timeout: 180_000 });

after(async () => {
  server?.kill();
  fake.close();
  await Promise.all(uploaded.map((key) => rm(`uploads/${key}`, { force: true })));
});

describe('access control', () => {
  it('rejects a wrong password', async () => {
    assert.equal((await call('/api/auth/login', { body: { email: 'admin@crm.local', password: 'nope' } })).status, 401);
  });
  it('lets a signed out user ask for a password reset', async () => {
    assert.equal((await call('/api/auth/forgot-password', { body: { email: 'admin@crm.local' } })).res.status, 200);
  });
  it('requires sign in', async () => {
    assert.equal((await call('/api/leads')).status, 401);
  });
  it('keeps users admin only', async () => {
    assert.equal((await call('/api/users', { as: 'client' })).status, 403);
  });
  it('refuses weak passwords for new users', async () => {
    const { status } = await call('/api/users', { as: 'admin', body: { name: 'X', email: 'x@test.local', password: 'abc123' } });
    assert.equal(status, 400);
  });
});

describe('website chatbot to sales follow up', () => {
  it('saves a lead and alerts the sales person and admin', async () => {
    const reply = await call('/api/public/chat', { body: { message: 'Priya, 9000000002 I need a website' } });
    assert.equal(reply.status, 200);
    assert.match(reply.data.reply, /Thank you, Priya/);
    for (const as of ['sales', 'admin']) {
      const { data } = await call('/api/notifications', { as });
      assert.ok(data.some((n: any) => n.description.includes('9000000002')), `${as} is alerted`);
    }
  });
});

describe('client chat and files', () => {
  let projectId = '';
  before(async () => {
    const { data } = await call('/api/projects', { as: 'client' });
    projectId = (data.projects || data)[0].id;
  });
  const send = (as: string, extra: object) => call('/api/chat', { as, body: { channel: 'client', projectId, content: 'test', ...extra } });

  it('hides a staff file from the client until it is shared with them', async () => {
    const file = await upload('pm');
    assert.equal((await call(file.url, { as: 'client' })).status, 404);
    assert.equal((await send('pm', { attachment: file })).status, 201);
    assert.equal((await call(file.url, { as: 'client' })).status, 200);
  });
  it('stops a client from claiming a file that is not theirs', async () => {
    const file = await upload('pm');
    assert.equal((await send('client', { attachment: file })).status, 400);
    assert.equal((await call(file.url, { as: 'client' })).status, 404);
  });
  it('refuses unsafe attachment links', async () => {
    assert.equal((await send('pm', { attachment: { name: 'x', url: 'javascript:alert(1)' } })).status, 400);
  });
  it('keeps the internal room away from clients', async () => {
    assert.equal((await call('/api/chat', { as: 'client', body: { channel: 'internal', projectId, content: 'x' } })).status, 403);
    const { data } = await call('/api/chat', { as: 'client' });
    assert.ok(data.messages.every((m: any) => m.channel === 'client'));
  });
  it('alerts the other side about a new message', async () => {
    await send('client', {});
    await send('pm', {});
    for (const as of ['pm', 'admin', 'client']) {
      const { data } = await call('/api/notifications', { as });
      assert.ok(data.some((n: any) => n.title === 'New chat message'), `${as} is alerted`);
    }
  });
});

describe('project flow: client, project manager, developer', () => {
  let projectId = '';
  let developerId = '';
  let taskId = '';
  const alerts = async (as: string) => (await call('/api/notifications', { as })).data as { title: string; description: string }[];
  before(async () => {
    const { data } = await call('/api/projects', { as: 'client' });
    projectId = (data.projects || data)[0].id;
    developerId = (await (await call('/api/auth/me', { as: 'dev' })).res.json()).user.id;
  });

  it('lets the client send project details to the admin and project manager', async () => {
    const { status } = await call('/api/requirements', { as: 'client', body: { projectId, summary: 'Add online booking', details: 'Calendar and payments' } });
    assert.equal(status, 201);
    for (const as of ['pm', 'admin']) assert.ok((await alerts(as)).some((n) => n.title === 'Client sent project details'));
    const { data } = await call('/api/chat', { as: 'pm' });
    assert.ok(data.messages.some((m: any) => m.content.includes('Add online booking')));
  });
  it('hides client chats from everyone else', async () => {
    for (const as of ['dev', 'sales']) {
      const { data } = await call('/api/chat', { as });
      assert.ok(data.messages.every((m: any) => m.channel === 'internal'), as);
      assert.equal((await call('/api/chat', { as, body: { channel: 'client', projectId, content: 'x' } })).status, 403);
    }
  });
  it('lets only the project manager or admin assign tasks', async () => {
    const body = { title: 'Build booking page', deadline: '2030-01-01', assignedToId: developerId };
    assert.equal((await call(`/api/projects/${projectId}/tasks`, { as: 'dev', body })).status, 403);
    const made = await call(`/api/projects/${projectId}/tasks`, { as: 'pm', body });
    assert.equal(made.status, 201);
    taskId = made.data.id;
    assert.ok((await alerts('dev')).some((n) => n.title === 'Task assigned to you'));
  });
  it('shares developer progress with the project manager and client', async () => {
    const path = `/api/projects/${projectId}/tasks/${taskId}`;
    assert.equal((await call(path, { as: 'dev', method: 'PATCH', body: { deadline: '2031-01-01' } })).status, 403);
    assert.equal((await call(path, { as: 'dev', method: 'PATCH', body: { status: 'Completed' } })).status, 200);
    for (const as of ['pm', 'client']) assert.ok((await alerts(as)).some((n) => n.description.includes('Build booking page')), as);
    const { data } = await call('/api/projects', { as: 'client' });
    const task = (data.projects || data)[0].tasks.find((t: any) => t.id === taskId);
    assert.equal(task.status, 'Completed');
    assert.equal(task.description, undefined);
  });
});

describe('lead form ad to WhatsApp to CRM', () => {
  it('rejects an unsigned webhook', async () => {
    const res = await fetch(`${BASE}/api/webhooks/meta`, { method: 'POST', body: '{}' });
    assert.equal(res.status, 401);
  });
  it('saves the lead with its package, welcomes them and alerts the admin', async () => {
    assert.equal(await webhook('/api/webhooks/meta', { entry: [{ changes: [{ field: 'leadgen', value: { leadgen_id: 'L1' } }] }] }), 200);
    const welcome = await eventually(() => sent.find((m) => m.to === '919000000010' && m.type === 'template'));
    assert.deepEqual(welcome.template.components[0].parameters.map((p: any) => p.text), ['Meera', 'Business Website']);
    const lead = await findLead('9000000010');
    assert.match(lead.requirements, /Package of interest: Business Website/);
    assert.equal(lead.dealValue, 19999);
    const { data } = await call('/api/notifications', { as: 'admin' });
    assert.ok(data.some((n: any) => n.title === 'New Meta Lead Captured'));
  });
  it('answers their reply with the AI and keeps what they said', async () => {
    await incoming('919000000010', 'wamid.in.1', 'I need a website for my clinic');
    await eventually(() => sent.find((m) => m.to === '919000000010' && m.text?.body === 'AI: happy to help'));
    assert.match(aiPrompts.at(-1)!, /Business Website/);
    const lead = await eventually(async () => {
      const found = await findLead('9000000010');
      return found.requirements.includes('Needs a clinic website') && found;
    });
    assert.equal(lead.stage, 'Contacted');
  });
});

describe('click-to-WhatsApp ad to CRM', () => {
  it('creates a lead from the ad, replies without a template and alerts the admin', async () => {
    await incoming('919000000011', 'wamid.in.2', 'Hi, I saw your ad', { referral: { source_type: 'ad', headline: 'E-commerce Store offer', body: 'Sell online' } });
    await eventually(() => sent.find((m) => m.to === '919000000011' && m.type === 'text'));
    assert.ok(!sent.some((m) => m.to === '919000000011' && m.type === 'template'));
    assert.match(aiPrompts.at(-1)!, /Came from a WhatsApp ad: E-commerce Store offer/);
    const lead = await findLead('9000000011');
    assert.match(lead.requirements, /Package of interest: E-commerce Store/);
    const { data } = await call('/api/notifications', { as: 'admin' });
    assert.ok(data.some((n: any) => n.title.startsWith('New WhatsApp ad lead')));
  });
});

describe('client portal login', () => {
  it('lets the admin create a login that sees only that client', async () => {
    const made = await call('/api/clients', { as: 'admin', body: { companyName: 'Test Clinic', clientSpoc: 'Dr Rao', email: 'rao@testclinic.example', phone: '9000000012', gstin: '27ABCDE1234F1Z5', totalContractValue: 19999 } });
    assert.equal(made.status, 201);
    const path = `/api/clients/${made.data.client.id}/portal`;
    assert.equal((await call(path, { as: 'sales', method: 'POST' })).status, 403);
    const { status, data } = await call(path, { as: 'admin', method: 'POST' });
    assert.equal(status, 200);
    const token = new URL(data.setupLink).searchParams.get('token');
    assert.equal((await call('/api/auth/reset-password', { body: { token, newPassword: 'ClinicPass2030' } })).res.status, 200);
    const { res } = await call('/api/auth/login', { body: { email: data.email, password: 'ClinicPass2030' } });
    assert.equal(res.status, 200);
    cookies.newClient = res.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ');
    const projects = (await call('/api/projects', { as: 'newClient' })).data;
    assert.deepEqual((projects.projects || projects).map((p: any) => p.clientCompany), ['Test Clinic']);
  });
});
