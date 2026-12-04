# SMARTINDIA CRM

**Going live, Meta leads and WhatsApp:** see [LAUNCH.md](LAUNCH.md).

CRM for leads, clients, projects and tasks, HR, and GST invoicing, with an AI assistant that talks to website visitors and helps assign work to developers.

Next.js 15, React 19, Prisma 6, PostgreSQL, Tailwind CSS 4.

## What it does

- **Leads:** manual entry, Meta Lead Ads webhook, website chat and contact form, conversion to client and project.
- **AI website assistant** (`/chat`): answers package questions using only the packages you add under *AI Assistant*, collects the visitor's details, creates a lead, assigns it to the least busy sales person and notifies them. Staff can read every transcript.
- **AI task planner** (Projects → *AI Plan & Assign*): suggests tasks and developers based on current workload. Nothing is created until a Super Admin or Project Manager approves it.
- **Email (Resend):** acknowledges website inquiries, alerts the assigned sales person, and tells developers about new tasks.
- **Delivery:** projects, milestones, task assignment, staff and client message threads, client portal.
- **HR and finance:** attendance, leave, quotations, invoices, payments, WhatsApp reminder links.

Access is enforced on the server by role: Super Admin, Sales Lead, Project Manager, Developer, HR Manager, Finance Officer and Client.

## Local development

Requires Node.js 20+ and PostgreSQL.

```bash
npm install
cp .env.example .env        # set DATABASE_URL, ADMIN_EMAIL, ADMIN_PASSWORD
npx prisma db push
npm run prisma:seed         # creates the first administrator
npm run dev
```

## Deployment (Docker / Coolify)

```bash
docker build -t smartindia-crm .
docker run -p 3000:3000 --env-file .env smartindia-crm
```

On start the container applies additive schema changes with `prisma db push` (it will not apply changes that lose data) and seeds only an empty database.

Checklist:

1. `NEXTAUTH_SECRET`: unique random value of 32+ characters. Sign-in fails in production without it.
2. `ADMIN_EMAIL` and `ADMIN_PASSWORD` for a new database.
3. If the database was seeded by an earlier version, change or delete the demo accounts: their passwords were published.
4. `GEMINI_API_KEY`, `OPENAI_API_KEY` or `ANTHROPIC_API_KEY` for the AI features. Without one, `/chat` gives built-in replies from your packages and `src/lib/knowledge.ts`.
5. `COMPANY_*` values, so invoices carry your real GSTIN and bank details.
6. Add your packages under *AI Assistant*.
7. For email: verify a domain in Resend, then set `RESEND_API_KEY` (sending-only key) and `EMAIL_FROM`. `NEXTAUTH_URL` is the link used in emails.
8. For Meta leads: `META_APP_SECRET`, `META_VERIFY_TOKEN`, `META_ACCESS_TOKEN`; webhook URL `/api/webhooks/meta`.

### Embedding the chat on your website

Set `CHAT_EMBED_ORIGINS` to your website's origin, then add:

```html
<iframe src="https://your-crm-domain/chat" title="Chat with us" style="width:380px;height:600px;border:0"></iframe>
```

## Known limitations

- Rate limits are held in memory, so they apply per server instance and reset on restart.
- WhatsApp reminders open a click-to-chat link; nothing is sent automatically.
- File uploads are not supported.
- Meta field mapping rules are not saved between sessions.
- Pausing a campaign changes its status in the CRM only, not in Meta.

## Documentation

Original requirement documents are in [`docs/`](./docs).

## License

Proprietary.
