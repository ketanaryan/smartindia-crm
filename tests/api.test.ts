/**
 * End-to-end tests against the built app and a throwaway PostgreSQL database.
 * The database is wiped and re-seeded, so only a local one ending in "_test" is accepted.
 */
import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { ChildProcess, execFileSync, spawn } from 'node:child_process';
import { rm } from 'node:fs/promises';

const DATABASE_URL = process.env.TEST_DATABASE_URL || 'postgresql://postgres@localhost:5433/smartindia_crm_test?sslmode=disable';
const target = new URL(DATABASE_URL);
if (!['localhost', '127.0.0.1'].includes(target.hostname) || !target.pathname.endsWith('_test')) {
  throw new Error('TEST_DATABASE_URL must be a local database whose name ends in "_test".');
}

const PORT = 3100;
const BASE = `http://localhost:${PORT}`;
const env: NodeJS.ProcessEnv = {
  ...process.env,
  DATABASE_URL,
  NODE_ENV: 'production',
  NEXTAUTH_SECRET: 'test-only-secret-0123456789-abcdefghij',
  NEXTAUTH_URL: BASE,
  SEED_DEMO_DATA: 'true',
  // No outside services during tests.
  GEMINI_API_KEY: '', OPENAI_API_KEY: '', ANTHROPIC_API_KEY: '', ANTHROPIC_AUTH_TOKEN: '', RESEND_API_KEY: '', S3_ENDPOINT: '',
};
const run = (...args: string[]) => execFileSync(process.execPath, args, { env, stdio: 'pipe' });

let server: ChildProcess;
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
  run('node_modules/prisma/build/index.js', 'db', 'push', '--skip-generate', '--accept-data-loss');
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
  await Promise.all(uploaded.map((key) => rm(`uploads/${key}`, { force: true })));
});

describe('access control', () => {
  it('rejects a wrong password', async () => {
    assert.equal((await call('/api/auth/login', { body: { email: 'admin@crm.local', password: 'nope' } })).status, 401);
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
