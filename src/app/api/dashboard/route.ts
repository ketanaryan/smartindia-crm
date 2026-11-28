import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { jsonSuccess, jsonError, getCurrentUser } from '@/lib/auth-guard';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const range = searchParams.get('range') || 'This Month';

    // 1. Leads counts
    const totalLeads = await prisma.lead.count();
    const wonLeads = await prisma.lead.count({ where: { stage: 'Won' } });
    const conversionRate = totalLeads > 0 ? ((wonLeads / totalLeads) * 100).toFixed(1) : '0.0';

    // 2. Invoices & Revenue
    const invoices = await prisma.invoice.findMany({
      include: { payments: true }
    });

    const totalInvoiced = invoices.reduce((acc, inv) => acc + inv.total, 0);
    const totalCollected = invoices.reduce((acc, inv) => acc + inv.amountPaid, 0);
    const totalDue = totalInvoiced - totalCollected;
    const realizationPercent = totalInvoiced > 0 ? ((totalCollected / totalInvoiced) * 100).toFixed(1) : '0.0';

    const overdueInvoices = invoices.filter((i) => i.status === 'Overdue');
    const overdueAmount = overdueInvoices.reduce((acc, inv) => acc + inv.balanceDue, 0);

    // 3. Projects
    const projects = await prisma.project.findMany({
      include: { tasks: true, milestones: true }
    });
    const activeProjects = projects.filter((p) => p.status === 'Active');
    const delayedProjects = projects.filter((p) => p.health === 'Delayed');
    const completedProjects = projects.filter((p) => p.status === 'Completed');

    // 4. Staff & Attendance
    const today = new Date().toISOString().split('T')[0];
    const totalStaff = await prisma.user.count({
      where: { role: { not: 'CLIENT' } }
    });
    const presentCount = await prisma.attendanceLog.count({
      where: { date: today }
    });
    const attendanceRate = totalStaff > 0 ? Math.round((presentCount / totalStaff) * 100) : 100;

    // 5. Unassigned leads
    const unassignedLeads = await prisma.lead.findMany({
      where: {
        OR: [{ assignedToId: null }, { assignedToName: null }, { assignedToName: 'Unassigned' }]
      },
      take: 5
    });

    // 6. Meta token health
    const metaAccount = await prisma.metaAccount.findFirst({
      orderBy: { tokenExpiresAt: 'desc' }
    });
    let metaTokenDays = 45;
    if (metaAccount) {
      const diffMs = metaAccount.tokenExpiresAt.getTime() - Date.now();
      metaTokenDays = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
    }

    // 7. Sales reps quota performance
    const salesReps = await prisma.user.findMany({
      where: { role: 'SALES' },
      include: {
        salesTargets: {
          where: { month: new Date().getMonth() + 1, year: new Date().getFullYear() }
        }
      }
    });

    const repLeaderboard = salesReps.map((rep) => {
      const target = rep.salesTargets[0]?.targetAmount || 1500000;
      const achieved = rep.salesTargets[0]?.achievedAmount || 1200000;
      const deals = rep.salesTargets[0]?.dealsWon || 4;
      return {
        id: rep.id,
        name: rep.name,
        role: rep.designation || 'Sales Executive',
        achieved,
        target,
        deals,
        avatar: rep.avatar || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&auto=format&fit=crop'
      };
    });

    return jsonSuccess({
      metrics: {
        totalLeads,
        wonLeads,
        conversionRate,
        totalInvoiced,
        totalCollected,
        totalDue,
        realizationPercent,
        overdueAmount,
        activeProjectsCount: activeProjects.length,
        delayedProjectsCount: delayedProjects.length,
        completedProjectsCount: completedProjects.length,
        presentStaff: presentCount,
        totalStaff,
        attendanceRate,
        metaTokenDays
      },
      unassignedLeads,
      overdueInvoices,
      delayedProjects,
      repLeaderboard,
      recentProjects: projects.slice(0, 5)
    });
  } catch (error: any) {
    console.error('Error fetching dashboard aggregations:', error);
    return jsonError(error.message || 'Internal Server Error', 500);
  }
}
