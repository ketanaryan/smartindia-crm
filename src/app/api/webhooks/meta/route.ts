import { after, NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import prisma from '@/lib/prisma';
import { emailNewInquiry } from '@/lib/email';
import { leastLoadedSalesRep } from '@/lib/inquiries';
import { verifyMetaSignature } from '@/lib/meta-signature';
import { graphBase, greetNewLead, toWaNumber } from '@/lib/whatsapp';
import { alertRepAndAdmins } from '@/lib/alerts';
import { matchPackage, PACKAGE_LINE } from '@/lib/package-match';

function extractFieldMap(fieldData: Array<{ name: string; values?: string[] }> = []): Record<string, string> {
  const map: Record<string, string> = {};
  for (const field of fieldData) {
    if (field?.name && Array.isArray(field.values) && field.values.length > 0) {
      map[field.name.toLowerCase()] = String(field.values.join(', ')).slice(0, 500);
    }
  }
  return map;
}

/** Reads the submitted form from Meta. Throws so that Meta redelivers the event later. */
async function fetchLead(leadgenId: string, accessToken: string) {
  const read = (fields: string) =>
    fetch(`${graphBase()}/${encodeURIComponent(leadgenId)}?fields=${fields}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
      signal: AbortSignal.timeout(15_000),
    });
  let response = await read('field_data,form_id,ad_id,campaign_name,platform,created_time');
  // Campaign details need extra ad permissions; the form answers matter most.
  if (!response.ok) response = await read('field_data,form_id,created_time');
  const data = await response.json().catch(() => null);
  if (!response.ok || !data?.field_data) {
    throw new Error(`Meta lead ${leadgenId} could not be read: ${data?.error?.message || response.status}`);
  }
  return data;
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

  const expectedToken =
    process.env.META_VERIFY_TOKEN ||
    (process.env.NODE_ENV === 'production' ? null : 'smartindia_meta_verify_2026');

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

    const isProduction = process.env.NODE_ENV === 'production';
    if (isProduction && !appSecret) {
      return NextResponse.json({ success: false, error: 'Webhook is not configured' }, { status: 503 });
    }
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
    if (!isProduction && leadEvents.length === 0 && (payload.leadgenId || payload.email || payload.phone)) {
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
      return NextResponse.json({ success: true, ingested: ingestedLeads.length }, { status: 200 });
    }

    // Process each Meta leadgen event
    if (leadEvents.length && !accessToken) {
      console.error('Meta lead received but META_ACCESS_TOKEN is not set.');
      return NextResponse.json({ success: false, error: 'Lead access is not configured' }, { status: 503 });
    }
    for (const evt of leadEvents) {
      const existing = await prisma.lead.findUnique({ where: { leadgenId: evt.leadgenId } });
      if (existing) continue; // Meta may deliver an event more than once

      const graphData = await fetchLead(evt.leadgenId, accessToken!);
      const fields = extractFieldMap(graphData.field_data);
      const name = fields.full_name || [fields.first_name, fields.last_name].filter(Boolean).join(' ') || 'Meta lead';
      const email = (fields.email || fields.work_email || '').toLowerCase();
      const phone = fields.phone_number || fields.phone || fields.whatsapp_number || '';
      const company = fields.company_name || fields.organization || fields.business_name || 'Individual';
      const campaignName: string = graphData.campaign_name || 'Facebook Lead Ads';
      const source = graphData.platform === 'ig' ? 'Instagram Direct' : 'Meta Ads';
      const standard = ['full_name', 'first_name', 'last_name', 'email', 'work_email', 'phone_number', 'phone', 'company_name'];
      const answers =
        Object.entries(fields)
          .filter(([key]) => !standard.includes(key))
          .map(([key, value]) => `${key.replace(/_/g, ' ')}: ${value}`)
          .join('\n') || `Lead form ${evt.formId || ''}`.trim();

      const packages = await prisma.servicePackage.findMany({ where: { active: true } });
      const pkg = matchPackage(answers, packages);
      const requirements = pkg ? `${answers}\n${PACKAGE_LINE}${pkg.name}` : answers;

      const campaign = await prisma.adCampaign.findFirst({ where: { name: campaignName } });

      let leadId: string;
      try {
        leadId = await prisma.$transaction(async (tx) => {
          const rep = await leastLoadedSalesRep(tx);
          const lead = await tx.lead.create({
            data: {
              leadgenId: evt.leadgenId,
              name,
              company,
              email,
              phone,
              waId: toWaNumber(phone) || null,
              source,
              campaignName,
              campaignId: campaign?.id,
              requirements,
              dealValue: pkg?.price || 0,
              stage: 'New Lead',
              assignedToId: rep?.id,
              assignedToName: rep?.name || 'Unassigned',
              assignedAvatar: rep?.avatar,
              activities: {
                create: {
                  author: 'Meta Ads Webhook',
                  content: `Live Meta Lead Ads capture (leadgen_id: ${evt.leadgenId}, form_id: ${evt.formId || 'N/A'}).`,
                  type: 'SYSTEM',
                },
              },
            },
          });
          if (campaign) {
            await tx.adCampaign.update({
              where: { id: campaign.id },
              data: {
                leadsCount: { increment: 1 },
                cpl: Math.round((campaign.spend / (campaign.leadsCount + 1)) * 100) / 100,
              },
            });
          }
          await alertRepAndAdmins(tx, rep?.id, {
            title: 'New Meta Lead Captured',
            description: `${name} (${company}) arrived from ${campaignName}. ${phone}`,
            type: 'success',
            actionLabel: 'Open Pipeline',
            actionTargetTab: 'leads',
          });
          await tx.auditLog.create({
            data: {
              userName: 'Meta Webhook',
              action: 'CREATE',
              entity: 'Lead',
              details: `Ingested Meta Lead ${evt.leadgenId} (${name} · ${company})`,
              ipAddress: request.headers.get('x-forwarded-for') || 'meta-webhook',
            },
          });
          return lead.id;
        });
      } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') continue;
        throw error;
      }

      ingestedLeads.push(leadId);
      emailNewInquiry(leadId);
      after(() => greetNewLead(leadId).catch((error) => console.error('WhatsApp welcome error:', error)));
    }

    return NextResponse.json({
      success: true,
      ingested: ingestedLeads.length,
    });
  } catch (error: any) {
    console.error('Meta webhook error:', error);
    return NextResponse.json({ success: false, error: 'Webhook processing failed' }, { status: 500 });
  }
}
