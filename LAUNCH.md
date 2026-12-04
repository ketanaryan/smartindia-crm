# Launch guide

## How a Meta lead flows through the CRM

1. Someone submits your Facebook or Instagram lead form.
2. Meta calls `/api/webhooks/meta`. The CRM reads the form answers, creates the lead, assigns it to the sales user with the fewest open leads, and notifies them.
3. If WhatsApp and a welcome template are configured, the lead gets that template automatically.
4. The customer replies. Meta calls `/api/webhooks/whatsapp`. The message is saved on the lead and the stage moves from New Lead to Contacted.
5. The AI answers using your published packages, and adds requirements, budget and timeline to the lead.
6. Sales can read everything under **WhatsApp** and reply by hand. Replying pauses the AI for that lead; the button at the top of the chat resumes it.

Rules that apply:

- Free text can only be sent within 24 hours of the customer's last message. After that, only the approved template.
- A customer who sends `STOP` is not messaged again unless they send `START`.
- Photos, voice notes and files are noted in the chat but not downloaded. Open them in WhatsApp's own tools if needed.

## Step 1: Deploy the CRM

1. **Back up the production database.**
2. Commit and push the code, then deploy (Coolify or any Docker host) behind HTTPS with your domain.
3. Set these environment variables:

| Variable | Value |
| --- | --- |
| `DATABASE_URL` | Your PostgreSQL connection string |
| `NEXTAUTH_SECRET` | New random value, 32+ characters (`openssl rand -base64 48`) |
| `NEXTAUTH_URL` | `https://your-crm-domain` | 
| `ANTHROPIC_API_KEY` | From console.anthropic.com, with billing enabled |
| `COMPANY_NAME` and other `COMPANY_*` | Used by the assistant and on invoices |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` | Only used if the database has no users |

4. The container adds the new tables and columns on start. Check the log for "Database schema synchronized".
5. Open `https://your-crm-domain/api/health`.

## Step 2: Set up the team (in the CRM)

1. Sign in as admin. Delete or change the password of any old demo account (`*@crm.local`).
2. Settings: create at least one **Sales Lead** (leads are assigned to them), your **Developer** accounts and a **Project Manager**. For each person use their real email.
3. **AI Assistant**: add your packages with real prices. The AI quotes only what is listed here.

## Step 3: Developer tasks

1. A project is created when you convert a won lead, or by onboarding a client.
2. In **Operations & Tasks**, add a task and pick a developer, or press **AI Plan & Assign**, review the suggestions and approve.
3. The developer sees the task and its description on their dashboard, logs hours and changes the status. Project progress updates from completed tasks.

## Step 4: Connect Meta Lead Ads

In developers.facebook.com, with a Business-type app owned by your business portfolio:

1. Copy the **App Secret** into `META_APP_SECRET`. Invent a random string for `META_VERIFY_TOKEN`.
2. Create a long-lived **Page access token** (a Business Settings system user is the usual way) with `leads_retrieval`, `pages_show_list`, `pages_read_engagement`, `pages_manage_metadata`, `pages_manage_ads` and `ads_management`. Put it in `META_ACCESS_TOKEN`. Redeploy.
3. Webhooks > **Page**: callback `https://your-crm-domain/api/webhooks/meta`, your verify token, subscribe to `leadgen`.
4. Subscribe the app to your Page: `POST /{page-id}/subscribed_apps?subscribed_fields=leadgen` with the Page token (Graph API Explorer works).
5. Check **Leads Access Manager** in Business Settings allows the app, and that the app is in Live mode (this needs a privacy policy URL).
6. Test with Meta's **Lead Ads Testing Tool**. The "Test" button on the webhook screen sends a made-up lead ID, so the CRM rejects it; that is expected.

## Step 5: Connect WhatsApp

1. In the same app, add the **WhatsApp** product. Add your business phone number and verify it. A number already used in the WhatsApp app normally has to be moved or set up for coexistence first, so a new number is simplest.
2. Add a payment method to the WhatsApp Business account.
3. Create a permanent system user token with `whatsapp_business_messaging` and `whatsapp_business_management`. Set `WHATSAPP_ACCESS_TOKEN` and `WHATSAPP_PHONE_NUMBER_ID` (the ID, not the number).
4. Create a message template and submit it for approval. Example, with one variable:

   > Hi {{1}}, thank you for your enquiry with SmartIndia. I am our automated assistant. What would you like us to build for you? Reply STOP to opt out.

   Set `WHATSAPP_WELCOME_TEMPLATE` to its name and `WHATSAPP_TEMPLATE_LANG` to its language code (for example `en`). Redeploy.
5. WhatsApp > Configuration: callback `https://your-crm-domain/api/webhooks/whatsapp`, the same verify token, subscribe to `messages`. Make sure the app is subscribed to your WhatsApp Business account (`POST /{waba-id}/subscribed_apps`).
6. **Consent:** add a line to your lead form such as "I agree to receive messages from SmartIndia on WhatsApp about my enquiry." WhatsApp requires opt-in naming your business.

## Both kinds of ads

- **Lead form ads:** add a question "Which package are you interested in?" whose choices are your package names. The CRM saves the package, and the welcome template can name it: add `{{2}}` to the template and set `WHATSAPP_TEMPLATE_HAS_PACKAGE=true`.
- **Click-to-WhatsApp ads:** no template is needed, because the customer writes first. Put the package name in the ad headline or text so the CRM and the AI know which one they came for. Use the same WhatsApp number as the CRM.

## Client portal logins

In **Operations & Tasks**, open the client directory and press **Create portal login** (Super Admin).

## Step 6: Test before running ads

- [ ] Sign in as admin, sales and developer.
- [ ] Assign a task; the developer sees it.
- [ ] Send a test lead from the Lead Ads Testing Tool using your own number; it appears in Pipeline.
- [ ] The welcome message arrives on your phone.
- [ ] Reply; the AI answers and both messages show under **WhatsApp**.
- [ ] Reply by hand from the CRM.
- [ ] Open `/chat` on your site and ask about a package.

## Costs and limits

- Claude is billed per use. `WHATSAPP_AI_DAILY_LIMIT` and `CHAT_DAILY_LIMIT` cap daily replies.
- WhatsApp charges per delivered template. Non-template replies have a monthly free allowance per number, then are charged. Check Meta's current rate card.
- Run one app instance: rate limits and reply ordering are held in memory.
- If the server restarts while the AI is composing, that reply is lost. The chat shows "Waiting for reply".

## Optional: email

Set `RESEND_API_KEY` (a sending-only key) and `EMAIL_FROM` (an address on a domain verified in Resend).

## If something does not work

| Symptom | Check |
| --- | --- |
| Meta will not verify the webhook | `META_VERIFY_TOKEN` matches, the app is redeployed, the URL is HTTPS |
| Leads do not appear | Server log for "Meta lead ... could not be read" (token or permissions), Page subscription, Leads Access Manager |
| No welcome message | Notification in the CRM shows Meta's error; check template approval, language code, payment method |
| Customer replies do not appear | `messages` subscription, WhatsApp account subscribed to the app, `META_APP_SECRET` belongs to this app |
| AI does not answer | `ANTHROPIC_API_KEY`, AI not paused on that chat |
