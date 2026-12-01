import { NextResponse } from 'next/server';
import crypto from 'crypto';
import prisma from '@/lib/prisma';

const META_GRAPH_VERSION = 'v19.0';

function verifyMetaSignature(rawBody: string, signatureHeader: string | null, appSecret: string): boolean {
  if (!signatureHeader || !signatureHeader.startsWith('sha256=')) {
    return false;
  }
  const expected = crypto
    .createHmac('sha256', appSecret)
    .update(rawBody, 'utf8')
    .digest('hex');
  const received = signatureHeader.slice('sha256='.length);
  const expectedBuf = Buffer.from(expected, 'utf8');
  const receivedBuf = Buffer.from(received, 'utf8');
  if (expectedBuf.length !== receivedBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, receivedBuf);
}

function extractFieldMap(fieldData: Array<{ name: string; values?: string[] }> = []): Record<string, string> {
  const map: Record<string, string> = {};
  for (const field of fieldData) {
    if (field?.name && Array.isArray(field.values) && field.values.length > 0) {
      map[field.name.toLowerCase()] = field.values[0];
    }
  }
  return map;
}

/**
 * GET /api/webhooks/meta
 * Meta Business Webhook Verification Handshake
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const mode = searchParams.get('hub.mode');
  const token = searchParams.get('hub.verify_token');
  const challenge = searchParams.get('hub.challenge');

  const expectedToken = process.env.META_VERIFY_TOKEN || 'smartindia_meta_verify_2026';

  if (mode === 'subscribe' && token === expectedToken && challenge) {
    return new Response(challenge, {
      status: 200,
      headers: { 'Content-Type': 'text/plain' },
    });
  }

  return NextResponse.json({ success: false, error: 'Webhook verification failed' }, { status: 403 });
}

/**
 * POST /api/webhooks/meta
 * Real-time Facebook & Instagram Lead Ads Ingestion Webhook
 */
export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    const appSecret = process.env.META_APP_SECRET;
    const signature = request.headers.get('x-hub-signature-256');

    if (appSecret && !verifyMetaSignature(rawBody, signature, appSecret)) {
      return NextResponse.json({ success: false, error: 'Invalid X-Hub-Signature-256' }, { status: 401 });
    }

    const payload = JSON.parse(rawBody || '{}');
    const accessToken = process.env.META_ACCESS_TOKEN;
    const ingestedLeads: any[] = [];

    // Standard Meta Graph API Webhook Structure: entry[].changes[]
    const entries = Array.isArray(payload.entry) ? payload.entry : [];
    const leadEvents: Array<{
      leadgenId: string;
      formId?: string;
      adId?: string;
      campaignId?: string;
      pageId?: string;
    }> = [];

    for (const entry of entries) {
      const changes = Array.isArray(entry.changes) ? entry.changes : [];
      for (const change of changes) {
        if (change.field === 'leadgen' && change.value?.leadgen_id) {
          leadEvents.push({
            leadgenId: String(change.value.leadgen_id),
            formId: change.value.form_id ? String(change.value.form_id) : undefined,
            adId: change.value.ad_id ? String(change.value.ad_id) : undefined,
            campaignId: change.value.campaign_id ? String(change.value.campaign_id) : undefined,
            pageId: change.value.page_id ? String(change.value.page_id) : entry.id ? String(entry.id) : undefined,
          });
        }
      }
    }

    // Fallback: allow direct webhook testing payloads { leadgenId, name, email, phone, ... }
    if (leadEvents.length === 0 && (payload.leadgenId || payload.email || payload.phone)) {
      const directId = String(payload.leadgenId || `meta_direct_${Date.now()}`);
      const existing = await prisma.lead.findUnique({ where: { leadgenId: directId } });
      if (!existing) {
        const created = await prisma.lead.create({
          data: {
            leadgenId: directId,
            name: payload.name || 'Meta Lead Prospect',
            company: payload.company || 'Inbound Inquiry',
            email: payload.email || 'pending@lead.in',
            phone: payload.phone || '+91 00000 00000',
            source: payload.source || 'Meta Ads',
            campaignName: payload.campaignName || 'Facebook Lead Ads',
            requirements: payload.requirements || 'Captured via Meta Lead Ads webhook',
            dealValue: Number(payload.dealValue || 0),
            stage: 'New Lead',
            assignedToName: 'Unassigned',
            activities: {
              create: {
                author: 'Meta Webhook',
                content: `Lead captured directly via /api/webhooks/meta (ID: ${directId}).`,
                type: 'CALL_NOTE',
              },
            },
          },
        });
        ingestedLeads.push(created);
      }
      return NextResponse.json({ success: true, ingested: ingestedLeads.length, leads: ingestedLeads }, { status: 200 });
    }

    // Process each Meta leadgen event
    for (const evt of leadEvents) {
      const existing = await prisma.lead.findUnique({ where: { leadgenId: evt.leadgenId } });
      if (existing) continue; // Idempotent deduplication

      let name = 'Meta Lead Prospect';
      let email = 'not-provided@meta.lead';
      let phone = '+91 00000 00000';
      let company = 'Facebook Lead Inquiry';
      let campaignName = 'Facebook Lead Ads';
      let source = 'Meta Ads';
      let requirements = `Form ID: ${evt.formId || 'N/A'}`;

      // Fetch full lead details from Meta Graph API if META_ACCESS_TOKEN is configured
      if (accessToken) {
        try {
          const graphUrl = `https://graph.facebook.com/${META_GRAPH_VERSION}/${evt.leadgenId}?fields=field_data,ad_id,ad_name,campaign_id,campaign_name,form_id,platform,created_time&access_token=${encodeURIComponent(accessToken)}`;
          const graphRes = await fetch(graphUrl);
          if (graphRes.ok) {
            const graphData = await graphRes.json();
            const fields = extractFieldMap(graphData.field_data);

            name =
              fields.full_name ||
              [fields.first_name, fields.last_name].filter(Boolean).join(' ') ||
              name;
            email = fields.email || fields.work_email || email;
            phone = fields.phone_number || fields.phone || phone;
            company = fields.company_name || fields.organization || fields.business_name || company;
            if (graphData.campaign_name) campaignName = graphData.campaign_name;
            if (graphData.platform === 'ig') source = 'Instagram Direct';

            const extraNotes = Object.entries(fields)
              .filter(([k]) => !['full_name', 'first_name', 'last_name', 'email', 'work_email', 'phone_number', 'phone', 'company_name'].includes(k))
              .map(([k, v]) => `${k}: ${v}`)
              .join(' | ');
            if (extraNotes) requirements = extraNotes;
          }
        } catch (graphErr) {
          console.error('Meta Graph API lead fetch error:', graphErr);
        }
      }

      // Match or create campaign in DB
      let matchedCampaign = await prisma.adCampaign.findFirst({
        where: { name: campaignName },
      });

      if (!matchedCampaign) {
        matchedCampaign = await prisma.adCampaign.findFirst({
          where: { status: 'ACTIVE' },
        });
      }

      const createdLead = await prisma.lead.create({
        data: {
          leadgenId: evt.leadgenId,
          name,
          company,
          email,
          phone,
          source,
          campaignName,
          campaignId: matchedCampaign?.id,
          requirements,
          dealValue: 0,
          stage: 'New Lead',
          assignedToName: 'Unassigned',
          activities: {
            create: {
              author: 'Meta Ads Webhook',
              content: `Live Meta Lead Ads capture (leadgen_id: ${evt.leadgenId}, form_id: ${evt.formId || 'N/A'}).`,
              type: 'CALL_NOTE',
            },
          },
        },
      });

      if (matchedCampaign) {
        const nextLeads = matchedCampaign.leadsCount + 1;
        await prisma.adCampaign.update({
          where: { id: matchedCampaign.id },
          data: {
            leadsCount: nextLeads,
            cpl: nextLeads > 0 ? Math.round((matchedCampaign.spend / nextLeads) * 100) / 100 : 0,
          },
        });
      }

      await prisma.notification.create({
        data: {
          title: 'New Meta Lead Captured',
          description: `${name} (${company}) arrived from ${campaignName}.`,
          type: 'success',
          actionLabel: 'Open Pipeline',
          actionTargetTab: 'leads',
        },
      });

      await prisma.auditLog.create({
        data: {
          userName: 'Meta Webhook',
          action: 'CREATE',
          entity: 'Lead',
          details: `Ingested Meta Lead ${evt.leadgenId} (${name} · ${company})`,
          ipAddress: request.headers.get('x-forwarded-for') || 'meta-webhook',
        },
      });

      ingestedLeads.push(createdLead);
    }

    return NextResponse.json({
      success: true,
      ingested: ingestedLeads.length,
      leads: ingestedLeads,
    });
  } catch (error: any) {
    console.error('Meta webhook error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
