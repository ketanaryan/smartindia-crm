import { NextResponse } from 'next/server';
import { Role } from '@prisma/client';
import prisma from '@/lib/prisma';
import { jsonSuccess, jsonError, requireRole, handleAuthError } from '@/lib/auth-guard';

const META_GRAPH_VERSION = 'v19.0';

/**
 * POST /api/meta/sync
 * Syncs live Facebook & Instagram Ad Campaigns + Insights (spend, impressions, clicks, ctr, leads, cpl)
 */
export async function POST() {
  try {
    await requireRole([Role.ADMIN, Role.SALES]);
    const accessToken = process.env.META_ACCESS_TOKEN;
    const rawAccountId = process.env.META_AD_ACCOUNT_ID;

    if (!accessToken || !rawAccountId) {
      return jsonError(
        'META_ACCESS_TOKEN and META_AD_ACCOUNT_ID must be configured in environment variables to sync live Meta campaigns.',
        400
      );
    }

    const adAccountId = rawAccountId.startsWith('act_') ? rawAccountId : `act_${rawAccountId}`;
    const fields = 'id,name,status,insights.date_preset(maximum){spend,impressions,clicks,ctr,actions}';
    const url = `https://graph.facebook.com/${META_GRAPH_VERSION}/${adAccountId}/campaigns?fields=${encodeURIComponent(fields)}&limit=50&access_token=${encodeURIComponent(accessToken)}`;

    const res = await fetch(url);
    const payload = await res.json();

    if (!res.ok || payload.error) {
      return jsonError(payload.error?.message || 'Failed to fetch campaigns from Meta Graph API', res.status || 500);
    }

    const metaCampaigns = Array.isArray(payload.data) ? payload.data : [];
    const synced: any[] = [];

    for (const c of metaCampaigns) {
      const insight = c.insights?.data?.[0] || {};
      const spend = Number(insight.spend || 0);
      const impressions = Number(insight.impressions || 0);
      const clicks = Number(insight.clicks || 0);
      const ctr = Number(insight.ctr || 0);

      const leadAction = Array.isArray(insight.actions)
        ? insight.actions.find((a: any) => a.action_type === 'lead' || a.action_type === 'onsite_conversion.lead_grouped')
        : null;
      const leadsCount = Number(leadAction?.value || 0);
      const cpl = leadsCount > 0 ? Math.round((spend / leadsCount) * 100) / 100 : 0;

      const existing = await prisma.adCampaign.findFirst({
        where: { name: c.name },
      });

      const status = c.status === 'ACTIVE' ? 'ACTIVE' : c.status === 'PAUSED' ? 'PAUSED' : 'COMPLETED';

      if (existing) {
        const updated = await prisma.adCampaign.update({
          where: { id: existing.id },
          data: {
            status,
            spend,
            impressions,
            clicks,
            ctr,
            leadsCount,
            cpl,
            syncedAt: new Date(),
          },
        });
        synced.push(updated);
      } else {
        const created = await prisma.adCampaign.create({
          data: {
            name: c.name,
            platform: 'Both',
            status,
            spend,
            impressions,
            clicks,
            ctr,
            leadsCount,
            cpl,
          },
        });
        synced.push(created);
      }
    }

    await prisma.metaAccount.updateMany({
      data: { lastSyncedAt: new Date() },
    });

    await prisma.auditLog.create({
      data: {
        userName: 'Meta Marketing Sync',
        action: 'UPDATE',
        entity: 'Meta Webhook',
        details: `Synced ${synced.length} live Meta Ad campaigns from ${adAccountId}`,
        ipAddress: 'meta-graph-api',
      },
    });

    return jsonSuccess({ syncedCount: synced.length, campaigns: synced });
  } catch (error: any) {
    console.error('Meta campaign sync error:', error);
    return handleAuthError(error);
  }
}
