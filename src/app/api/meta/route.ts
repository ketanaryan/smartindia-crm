import { NextResponse } from 'next/server';
import { Role } from '@prisma/client';
import prisma from '@/lib/prisma';
import { jsonSuccess, requireAuth, requireRole, handleAuthError } from '@/lib/auth-guard';

export async function GET() {
  try {
    await requireAuth();
    const campaigns = await prisma.adCampaign.findMany({
      orderBy: { spend: 'desc' }
    });

    const formattedCampaigns = campaigns.map((c) => ({
      id: c.id,
      name: c.name,
      platform: c.platform as any,
      status: c.status as any,
      spend: c.spend,
      impressions: c.impressions,
      clicks: c.clicks,
      leads: c.leadsCount,
      cpl: c.cpl,
      ctr: c.ctr
    }));

    const metaAccount = await prisma.metaAccount.findFirst();

    const recentWebhookAudits = await prisma.auditLog.findMany({
      where: { entity: 'Meta Webhook' },
      orderBy: { createdAt: 'desc' },
      take: 15
    });

    const webhookLogs = recentWebhookAudits.map((a) => ({
      id: a.id,
      timestamp: a.createdAt.toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' }),
      source: 'Meta Graph API v19.0',
      event: a.action === 'CREATE' ? 'leadgen.capture' : 'campaign.sync',
      status: '200 OK',
      payloadSummary: a.details,
      rawPayload: {
        id: a.id,
        actor: a.userName,
        details: a.details,
        ip: a.ipAddress,
        timestamp: a.createdAt.toISOString(),
      }
    }));

    return jsonSuccess({
      campaigns: formattedCampaigns,
      metaAccount,
      webhookLogs,
      connectedPages: metaAccount?.connectedPages || [
        'Smart India Technologies',
        'Smart India Cloud & AI'
      ]
    });
  } catch (error: any) {
    return handleAuthError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireRole([Role.ADMIN, Role.SALES]);
    const body = await request.json();

    // Inbound webhook simulation or actual payload
    const leadgenId = body.leadgenId || `meta_lead_${Date.now()}`;

    // Deduplication check
    const existing = await prisma.lead.findUnique({
      where: { leadgenId }
    });

    if (existing) {
      return jsonSuccess({ duplicate: true, lead: existing });
    }

    const campaign = await prisma.adCampaign.findFirst({
      where: { status: 'ACTIVE' }
    });

    const newLead = await prisma.lead.create({
      data: {
        leadgenId,
        name: body.name || 'Aditya Deshmukh',
        company: body.company || 'Sahyadri Agri Logistics Pvt Ltd',
        email: body.email || `aditya.d_${Math.floor(Math.random() * 900)}@sahyadriagri.in`,
        phone: body.phone || '+91 98334 11223',
        source: 'Meta Ads',
        campaignName: campaign?.name || 'Q4 Enterprise ERP & Logistics Suite',
        campaignId: campaign?.id,
        requirements: body.requirements || 'Cold-chain GPS container telemetry and warehouse ERP mobile app',
        dealValue: Number(body.dealValue || 1400000),
        stage: 'New Lead',
        assignedToName: 'Unassigned',
        activities: {
          create: {
            author: 'Meta Ads Webhook',
            content: `Instant lead capture via Facebook Lead Ads Form ID: 9812471928491. Deduplication verified with ID ${leadgenId}.`,
            type: 'CALL_NOTE'
          }
        }
      },
      include: { activities: true }
    });

    // Update campaign metrics
    if (campaign) {
      await prisma.adCampaign.update({
        where: { id: campaign.id },
        data: {
          leadsCount: { increment: 1 }
        }
      });
    }

    // System Notification
    await prisma.notification.create({
      data: {
        title: 'New Lead Ingested via Meta Ads',
        description: `${newLead.name} (${newLead.company}) captured. Deal value: ₹${newLead.dealValue.toLocaleString('en-IN')}`,
        type: 'success',
        actionLabel: 'Assign Lead',
        actionTargetTab: 'leads'
      }
    });

    // Audit Log
    await prisma.auditLog.create({
      data: {
        userName: 'Meta Webhook Worker',
        action: 'CREATE',
        entity: 'Meta Webhook',
        details: `Ingested Meta Lead ${leadgenId} for ${newLead.company} (₹${newLead.dealValue.toLocaleString('en-IN')})`,
        ipAddress: '127.0.0.1'
      }
    });

    return jsonSuccess(newLead, 201);
  } catch (error: any) {
    return handleAuthError(error);
  }
}
