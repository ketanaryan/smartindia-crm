import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { jsonSuccess, jsonError, getCurrentUser } from '@/lib/auth-guard';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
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
    return jsonError(error.message, 500);
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const user = await getCurrentUser();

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
    if (body.assignedToName) updateData.assignedToName = body.assignedToName;
    if (body.assignedToId) updateData.assignedToId = body.assignedToId;
    if (body.assignedAvatar) updateData.assignedAvatar = body.assignedAvatar;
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
    console.error('Error updating lead:', error);
    return jsonError(error.message, 500);
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await prisma.lead.delete({ where: { id } });
    return jsonSuccess({ deleted: true });
  } catch (error: any) {
    return jsonError(error.message, 500);
  }
}
