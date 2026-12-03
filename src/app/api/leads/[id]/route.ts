import { Role } from '@prisma/client';
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { findStaff } from '@/lib/staff';
import { jsonSuccess, jsonError, requireRole, handleAuthError } from '@/lib/auth-guard';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireRole([Role.ADMIN, Role.SALES, Role.DEVELOPER]);
    const { id } = await params;
    const lead = await prisma.lead.findUnique({
      where: { id },
      include: {
        activities: { orderBy: { createdAt: 'desc' } },
        followUps: true,
        quotations: true
      }
    });

    if (!lead) return jsonError('Lead not found', 404);
    return jsonSuccess(lead);
  } catch (error: any) {
    return handleAuthError(error);
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireRole([Role.ADMIN, Role.SALES, Role.DEVELOPER]);
    const { id } = await params;
    const body = await request.json();

    // 1. Adding a Call Note
    if (body.callNote) {
      const activity = await prisma.leadActivity.create({
        data: {
          leadId: id,
          author: user?.name || body.author || 'Sales Executive',
          content: body.callNote,
          type: 'CALL_NOTE'
        }
      });
      return jsonSuccess(activity);
    }

    // 2. Updating Lead Fields (Stage, Assignment, Follow-up, Deal Value)
    const updateData: any = {};
    if (body.stage) updateData.stage = body.stage;
    const assigneeName = body.assignedToName || body.assignedTo;
    if (body.assignedToId || assigneeName) {
      const assignee = await findStaff(body.assignedToId, assigneeName);
      if (!assignee && assigneeName !== 'Unassigned') return jsonError('That staff member was not found.', 400);
      updateData.assignedToId = assignee?.id ?? null;
      updateData.assignedToName = assignee?.name ?? 'Unassigned';
      updateData.assignedAvatar = assignee?.avatar ?? null;
    }
    for (const key of ['name', 'company', 'email', 'phone', 'source', 'campaignName'] as const) {
      if (typeof body[key] === 'string' && body[key].trim()) updateData[key] = body[key].trim();
    }
    if (body.dealValue !== undefined) updateData.dealValue = Number(body.dealValue);
    if (body.requirements) updateData.requirements = body.requirements;
    if (body.nextFollowUp) updateData.nextFollowUp = new Date(body.nextFollowUp);

    // Round-robin auto assignment support
    if (body.autoAssignRoundRobin) {
      const salesReps = await prisma.user.findMany({
        where: { role: 'SALES' }
      });
      if (salesReps.length > 0) {
        // Find rep with least assigned active leads
        const repCounts = await Promise.all(
          salesReps.map(async (rep) => ({
            rep,
            count: await prisma.lead.count({
              where: { assignedToId: rep.id, stage: { notIn: ['Won', 'Lost'] } }
            })
          }))
        );
        repCounts.sort((a, b) => a.count - b.count);
        const selectedRep = repCounts[0].rep;
        updateData.assignedToId = selectedRep.id;
        updateData.assignedToName = selectedRep.name;
        updateData.assignedAvatar = selectedRep.avatar;
      }
    }

    const updatedLead = await prisma.lead.update({
      where: { id },
      data: updateData,
      include: {
        activities: { orderBy: { createdAt: 'desc' } }
      }
    });

    // If stage changed, log activity
    if (body.stage) {
      await prisma.leadActivity.create({
        data: {
          leadId: id,
          author: user?.name || 'Sales Rep',
          content: `Moved stage to ${body.stage}`,
          type: 'STAGE_CHANGE'
        }
      });
    }

    // Audit log
    await prisma.auditLog.create({
      data: {
        userName: user?.name || 'Sales Rep',
        action: body.stage === 'Won' ? 'CONVERT' : 'UPDATE',
        entity: 'Lead',
        details: `Updated lead ${updatedLead.name} (${updatedLead.company}): ${JSON.stringify(updateData)}`,
        ipAddress: '127.0.0.1'
      }
    });

    return jsonSuccess(updatedLead);
  } catch (error: any) {
    return handleAuthError(error);
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireRole([Role.ADMIN, Role.SALES]);
    const { id } = await params;
    await prisma.lead.delete({ where: { id } });
    return jsonSuccess({ deleted: true });
  } catch (error: any) {
    return handleAuthError(error);
  }
}
