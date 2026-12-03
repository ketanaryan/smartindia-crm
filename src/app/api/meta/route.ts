import { NextResponse } from 'next/server';
import { Role } from '@prisma/client';
import prisma from '@/lib/prisma';
import { jsonSuccess, requireRole, handleAuthError, jsonError } from '@/lib/auth-guard';

export async function GET() {
  try {
    await requireRole([Role.SALES]);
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

    // Never select accessToken: this response goes to the browser.
    const metaAccount = await prisma.metaAccount.findFirst({
      select: { id: true, name: true, accountId: true, tokenExpiresAt: true, status: true, lastSyncedAt: true, connectedPages: true }
    });

    const recentWebhookAudits = await prisma.auditLog.findMany({
      where: { entity: 'Meta Webhook' },
      orderBy: { createdAt: 'desc' },
      take: 15
    });

    const webhookLogs = recentWebhookAudits.map((a) => ({
      id: a.id,
      timestamp: a.createdAt.toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' }),
      source: 'Meta Graph API',
      event: a.action === 'CREATE' ? 'leadgen.capture' : 'campaign.sync',
      status: 'SUCCESS',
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
      connectedPages: metaAccount?.connectedPages || []
    });
  } catch (error: any) {
    return handleAuthError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    await requireRole([Role.SALES]);
    const { id, status } = await request.json();
    if (!id || !['ACTIVE', 'PAUSED'].includes(status)) return jsonError('Campaign id and status are required.', 400);
    // CRM-side flag only. The ad itself is paused or resumed in Meta Ads Manager.
    const campaign = await prisma.adCampaign.update({ where: { id }, data: { status } });
    return jsonSuccess(campaign);
  } catch (error) {
    return handleAuthError(error);
  }
}
