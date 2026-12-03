import { NextResponse } from 'next/server';
import { Role } from '@prisma/client';
import prisma from '@/lib/prisma';
import { findStaff } from '@/lib/staff';
import { clientIp } from '@/lib/rate-limit';
import { jsonSuccess, jsonError, requireRole, handleAuthError } from '@/lib/auth-guard';

export async function GET(request: Request) {
  try {
    await requireRole([Role.ADMIN, Role.SALES, Role.DEVELOPER]);
    const { searchParams } = new URL(request.url);
    const stage = searchParams.get('stage');

    const leads = await prisma.lead.findMany({
      where: stage ? { stage } : undefined,
      include: {
        activities: {
          orderBy: { createdAt: 'desc' }
        },
        followUps: {
          orderBy: { scheduledAt: 'asc' }
        }
      },
      orderBy: { updatedAt: 'desc' }
    });

    const formatted = leads.map((l) => ({
      id: l.id,
      name: l.name,
      company: l.company,
      email: l.email,
      phone: l.phone,
      source: l.source,
      campaignName: l.campaignName || undefined,
      requirements: l.requirements || '',
      dealValue: l.dealValue,
      stage: l.stage as any,
      assignedTo: l.assignedToName || 'Unassigned',
      assignedToId: l.assignedToId || undefined,
      assignedAvatar: l.assignedAvatar || undefined,
      createdAt: l.createdAt.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
      lastFollowUp: l.followUps[0] ? new Date(l.followUps[0].scheduledAt).toLocaleDateString('en-IN') : undefined,
      callNotes: l.activities.map((a) => ({
        id: a.id,
        author: a.author,
        timestamp: a.createdAt.toLocaleDateString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
        content: a.content
      })),
      isConverted: l.isConverted
    }));

    return jsonSuccess(formatted);
  } catch (error: any) {
    return handleAuthError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireRole([Role.ADMIN, Role.SALES, Role.DEVELOPER]);
    const body = await request.json();
    if (!String(body.name || '').trim() || !(body.email || body.phone)) {
      return jsonError('Name and at least one of email or phone are required.', 400);
    }
    const assignee = await findStaff(body.assignedToId, body.assignedToName || body.assignedTo);

    // Check duplicate leadgenId if provided
    if (body.leadgenId) {
      const existing = await prisma.lead.findUnique({
        where: { leadgenId: body.leadgenId }
      });
      if (existing) {
        return jsonSuccess(existing, 200); // Return existing idempotent lead
      }
    }

    const lead = await prisma.lead.create({
      data: {
        name: body.name,
        company: body.company || 'Individual Client',
        email: body.email || '',
        phone: body.phone || '',
        source: body.source || 'Meta Ads',
        campaignName: body.campaignName,
        campaignId: body.campaignId,
        requirements: body.requirements || 'General Inquiry',
        dealValue: Number(body.dealValue || 0),
        stage: body.stage || 'New Lead',
        assignedToId: assignee?.id,
        assignedToName: assignee?.name || 'Unassigned',
        assignedAvatar: assignee?.avatar,
        leadgenId: body.leadgenId,
        activities: {
          create: {
            author: user?.name || 'System Inbound',
            content: `Lead created from ${body.source || 'Inbound Gateway'}.`,
            type: 'CALL_NOTE'
          }
        }
      },
      include: {
        activities: true
      }
    });

    // Log audit
    await prisma.auditLog.create({
      data: {
        userName: user?.name || 'Inbound Webhook',
        action: 'CREATE',
        entity: 'Lead',
        details: `Created new lead ${lead.name} (${lead.company}) with valuation ₹${lead.dealValue.toLocaleString('en-IN')}`,
        ipAddress: clientIp(request)
      }
    });

    return jsonSuccess(lead, 201);
  } catch (error: any) {
    return handleAuthError(error);
  }
}
