import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { addStarterPackages } from './sample-packages';

const prisma = new PrismaClient();

async function createFirstAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || '';
  if (!email || password.length < 12) {
    console.log('⚠️ No users exist. Set ADMIN_EMAIL and ADMIN_PASSWORD (12+ characters), then run the seed again.');
    return;
  }
  await prisma.user.create({
    data: {
      email,
      password: await bcrypt.hash(password, 12),
      name: process.env.ADMIN_NAME?.trim() || 'Administrator',
      role: Role.ADMIN,
      department: 'Executive',
      designation: 'Super Admin',
      status: 'ACTIVE',
    },
  });
  console.log(`✅ Created the first administrator: ${email}`);
}

async function main() {
  // Never touch a database that already has users. A failed count must stop the script,
  // because the demo seed below deletes every table.
  const userCount = await prisma.user.count();
  if (userCount > 0) {
    await addStarterPackages(prisma);
    console.log(`ℹ️ Database already contains ${userCount} users. Skipping seed.`);
    return;
  }
  if (process.env.SEED_DEMO_DATA !== 'true') {
    await createFirstAdmin();
    await addStarterPackages(prisma);
    return;
  }
  await seedDemoData();
  await addStarterPackages(prisma);
}

async function seedDemoData() {
  console.log('🌱 Seeding DEMO data with publicly known passwords. Do not use on a live system.');

  // 1. Password hashing
  const adminPassword = await bcrypt.hash('Admin@123', 12);
  const employeePassword = await bcrypt.hash('Password@123', 12);
  const clientPassword = await bcrypt.hash('Client@123', 12);

  // 2. Clear existing records in reverse dependency order
  console.log('🧹 Purging existing test records...');
  await prisma.auditLog.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.reminderSchedule.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.invoiceItem.deleteMany();
  await prisma.invoice.deleteMany();
  await prisma.quotation.deleteMany();
  await prisma.message.deleteMany();
  await prisma.chatChannel.deleteMany();
  await prisma.task.deleteMany();
  await prisma.milestone.deleteMany();
  await prisma.requirementForm.deleteMany();
  await prisma.project.deleteMany();
  await prisma.client.deleteMany();
  await prisma.followUp.deleteMany();
  await prisma.leadActivity.deleteMany();
  await prisma.lead.deleteMany();
  await prisma.adCampaign.deleteMany();
  await prisma.metaAccount.deleteMany();
  await prisma.permissionRequest.deleteMany();
  await prisma.leaveRequest.deleteMany();
  await prisma.attendanceLog.deleteMany();
  await prisma.employeeProfile.deleteMany();
  await prisma.salesTarget.deleteMany();
  await prisma.department.deleteMany();
  await prisma.user.deleteMany();

  // 3. Departments
  console.log('🏢 Creating enterprise departments...');
  const deptExecutive = await prisma.department.create({ data: { name: 'Executive Management', code: 'EXEC' } });
  const deptSales = await prisma.department.create({ data: { name: 'Enterprise Sales', code: 'SALES' } });
  const deptEng = await prisma.department.create({ data: { name: 'Product Engineering', code: 'ENG' } });
  const deptHr = await prisma.department.create({ data: { name: 'People & Culture', code: 'HR' } });
  const deptFinance = await prisma.department.create({ data: { name: 'Finance & Accounts', code: 'FIN' } });

  // 4. Default Admin User (demo only)
  console.log('👑 Creating Super Admin user (admin@crm.local)...');
  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@crm.local',
      password: adminPassword,
      name: 'Vikramaditya Sharma',
      role: Role.ADMIN,
      department: 'Executive',
      designation: 'Managing Director & Super Admin',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      phone: '+91 98200 12345',
      status: 'ACTIVE',
    },
  });

  // Additional Role Users
  console.log('👥 Creating role-specific team accounts...');
  const salesLead = await prisma.user.create({
    data: {
      email: 'ananya@smartindia.internal',
      password: employeePassword,
      name: 'Ananya Roy',
      role: Role.SALES,
      department: 'Enterprise Sales',
      designation: 'VP of Enterprise Sales',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
      phone: '+91 98201 23456',
    },
  });

  const projectManager = await prisma.user.create({
    data: {
      email: 'sameer@smartindia.internal',
      password: employeePassword,
      name: 'Sameer Sheikh',
      role: Role.DEVELOPER,
      department: 'Product Engineering',
      designation: 'Lead Technical PM',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      phone: '+91 98202 34567',
    },
  });

  const developerUser = await prisma.user.create({
    data: {
      email: 'amitav@smartindia.internal',
      password: employeePassword,
      name: 'Amitav Ghosh',
      role: Role.DEVELOPER,
      department: 'Product Engineering',
      designation: 'Principal Backend Engineer',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
      phone: '+91 98203 45678',
    },
  });

  const hrManager = await prisma.user.create({
    data: {
      email: 'nidhi@smartindia.internal',
      password: employeePassword,
      name: 'Nidhi Saxena',
      role: Role.HR,
      department: 'People & Culture',
      designation: 'Head of People & Culture',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
      phone: '+91 98204 56789',
    },
  });

  const financeOfficer = await prisma.user.create({
    data: {
      email: 'kavita@smartindia.internal',
      password: employeePassword,
      name: 'Kavita Patel',
      role: Role.FINANCE,
      department: 'Finance & Accounts',
      designation: 'Chief Financial Controller',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
      phone: '+91 98205 67890',
    },
  });

  const clientUser = await prisma.user.create({
    data: {
      email: 'rajesh@singhanialogistics.com',
      password: clientPassword,
      name: 'Rajesh Singhania',
      role: Role.CLIENT,
      department: 'Logistics',
      designation: 'Managing Director, Singhania Logistics',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
      phone: '+91 98111 22334',
    },
  });

  // 5. Employee Profiles & Leaves
  console.log('📋 Seeding HR employee profiles & attendance records...');
  const staff = [
    { user: adminUser, pan: 'ABCDE1234F', join: '2023-01-15' },
    { user: salesLead, pan: 'BCDEF2345G', join: '2023-04-01' },
    { user: projectManager, pan: 'CDEFG3456H', join: '2023-06-15' },
    { user: developerUser, pan: 'DEFGH4567J', join: '2023-08-01' },
    { user: hrManager, pan: 'EFGHI5678K', join: '2023-09-10' },
    { user: financeOfficer, pan: 'FGHIJ6789L', join: '2023-11-01' },
  ];

  for (const s of staff) {
    await prisma.employeeProfile.create({
      data: {
        userId: s.user.id,
        panNumber: s.pan,
        joinDate: s.join,
        casualLeaveTotal: 12,
        casualLeaveUsed: 2,
        sickLeaveTotal: 8,
        sickLeaveUsed: 1,
        earnedLeaveTotal: 15,
        earnedLeaveUsed: 3,
        status: 'Active',
      },
    });

    // Attendance Log for Today
    await prisma.attendanceLog.create({
      data: {
        userId: s.user.id,
        date: new Date().toISOString().split('T')[0],
        checkIn: new Date(new Date().setHours(9, 5, 0, 0)),
        workingHours: 7.5,
        ipAddress: '103.21.124.89',
        exception: 'On Time',
      },
    });
  }

  // Pending Leave Request
  await prisma.leaveRequest.create({
    data: {
      userId: projectManager.id,
      type: 'Casual Leave',
      startDate: '2026-12-01',
      endDate: '2026-12-02',
      days: 2,
      reason: 'Family wedding event in Jaipur',
      status: 'Pending',
    },
  });

  // Sales Targets
  await prisma.salesTarget.create({
    data: {
      userId: salesLead.id,
      month: 11,
      year: 2026,
      targetAmount: 2000000,
      achievedAmount: 1850000,
      dealsTarget: 8,
      dealsWon: 6,
    },
  });

  // 6. Meta Marketing Accounts & Campaigns
  console.log('📣 Seeding Meta Ads and Campaign analytics...');
  const metaAccount = await prisma.metaAccount.create({
    data: {
      name: 'SMARTINDIA Business Portfolio',
      accountId: 'act_982348719283',
      accessToken: 'EAABsbCS1...[60_DAY_SYSTEM_TOKEN]',
      tokenExpiresAt: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
      status: 'ACTIVE',
      connectedPages: ['Smart India Technologies', 'Smart India Cloud & AI'],
    },
  });

  const campaign1 = await prisma.adCampaign.create({
    data: {
      metaAccountId: metaAccount.id,
      name: 'Q4 Enterprise ERP & Logistics Suite',
      platform: 'Both',
      status: 'ACTIVE',
      spend: 425000,
      impressions: 485000,
      clicks: 14200,
      leadsCount: 312,
      cpl: 495,
      ctr: 2.93,
    },
  });

  const campaign2 = await prisma.adCampaign.create({
    data: {
      metaAccountId: metaAccount.id,
      name: 'Fintech Cloud & RBI Security Solutions',
      platform: 'Instagram',
      status: 'ACTIVE',
      spend: 280000,
      impressions: 310000,
      clicks: 9800,
      leadsCount: 184,
      cpl: 520,
      ctr: 3.16,
    },
  });

  // 7. Leads & Pipeline
  console.log('🎯 Seeding incoming qualified leads with deduplication keys...');
  const lead1 = await prisma.lead.create({
    data: {
      leadgenId: 'meta_lead_984719283_01',
      name: 'Vikramaditya Rao',
      company: 'Bharat Robotics Tech',
      email: 'vikram@bharatrobotics.in',
      phone: '+91 98765 43210',
      source: 'Meta Ads',
      campaignName: campaign1.name,
      campaignId: campaign1.id,
      requirements: 'Autonomous AGV factory floor control dashboard and edge socket telemetry backend',
      dealValue: 1850000,
      stage: 'Negotiation',
      assignedToId: salesLead.id,
      assignedToName: salesLead.name,
      assignedAvatar: salesLead.avatar,
    },
  });

  const lead2 = await prisma.lead.create({
    data: {
      leadgenId: 'meta_lead_984719283_02',
      name: 'Harish Varma',
      company: 'Varma Herbal Naturals',
      email: 'harish@varmaherbals.com',
      phone: '+91 98223 99887',
      source: 'Instagram Direct',
      requirements: 'Omnichannel B2B Ayurvedic distributor portal with GST e-Invoicing integration',
      dealValue: 650000,
      stage: 'New Lead',
      assignedToId: salesLead.id,
      assignedToName: salesLead.name,
      assignedAvatar: salesLead.avatar,
    },
  });

  await prisma.leadActivity.create({
    data: {
      leadId: lead1.id,
      author: salesLead.name,
      content: 'Commercial proposal sent. Client agreed to 40% initial retainer milestone upon scope sign-off.',
      type: 'CALL_NOTE',
    },
  });

  // 8. Clients & Accounts
  console.log('🤝 Seeding enterprise client directory...');
  const client1 = await prisma.client.create({
    data: {
      companyName: 'Singhania Logistics & Supply Chain',
      clientSpoc: 'Rajesh Singhania',
      email: 'rajesh@singhanialogistics.com',
      phone: '+91 98111 22334',
      gstin: '27AABCS1429B1Z8',
      address: 'Tower B, NESCO IT Park, Goregaon East, Mumbai, MH 400063',
      industry: 'Logistics & Supply Chain',
      portalAccessEnabled: true,
      portalUserId: clientUser.id,
      accountManager: salesLead.name,
      totalContractValue: 1200000,
      activeProjectsCount: 1,
      status: 'Active',
      onboardedDate: '2026-10-10',
    },
  });

  const client2 = await prisma.client.create({
    data: {
      companyName: 'Apex Finserve Ltd',
      clientSpoc: 'Sanjay Aggarwal',
      email: 'sanjay@apexfinserve.in',
      phone: '+91 98220 55443',
      gstin: '27AAACA9812C1Z5',
      address: 'Unit 402, Maker Chambers V, Nariman Point, Mumbai, MH 400021',
      industry: 'Financial Technology',
      portalAccessEnabled: true,
      accountManager: salesLead.name,
      totalContractValue: 850000,
      activeProjectsCount: 1,
      status: 'Active',
      onboardedDate: '2026-09-15',
    },
  });

  // 9. Projects, Milestones & Tasks
  console.log('🚀 Seeding project delivery engines and tasks...');
  const project1 = await prisma.project.create({
    data: {
      clientId: client1.id,
      title: 'Singhania AI Fleet Tracking Platform',
      clientName: client1.clientSpoc,
      clientCompany: client1.companyName,
      clientEmail: client1.email,
      clientPhone: client1.phone,
      techStack: ['Next.js 15', 'Node.js', 'PostgreSQL', 'Socket.io', 'Redis'],
      budget: 1200000,
      invoicedAmount: 700000,
      paidAmount: 700000,
      health: 'On Track',
      status: 'Active',
      progress: 67,
      startDate: '2026-10-15',
      targetDate: '2026-12-20',
      scopeSummary: 'Enterprise real-time GPS fleet dashboard, driver mobile dispatch app, and GST billing generator',
      finalInvoiceGenerated: false,
    },
  });

  const project2 = await prisma.project.create({
    data: {
      clientId: client2.id,
      title: 'Apex Cloud Banking Compliance Portal',
      clientName: client2.clientSpoc,
      clientCompany: client2.companyName,
      clientEmail: client2.email,
      clientPhone: client2.phone,
      techStack: ['React', 'NestJS', 'PostgreSQL', 'Docker', 'AWS'],
      budget: 850000,
      invoicedAmount: 550000,
      paidAmount: 250000,
      health: 'Delayed',
      status: 'Active',
      progress: 42,
      startDate: '2026-09-20',
      targetDate: '2026-11-30',
      scopeSummary: 'RBI-compliant audit trail dashboard, data encryption vault, and automated compliance filings',
      finalInvoiceGenerated: false,
    },
  });

  // Milestones for Project 1
  await prisma.milestone.createMany({
    data: [
      { projectId: project1.id, title: 'Phase 1: Architecture & Fleet Telemetry Ingestion Gateway', amount: 480000, status: 'Paid', dueDate: '2026-10-31', completionPercent: 100 },
      { projectId: project1.id, title: 'Phase 2: Driver Dispatch Webhook & Live Geofencing Engine', amount: 360000, status: 'Delivered', dueDate: '2026-11-25', completionPercent: 100 },
      { projectId: project1.id, title: 'Phase 3: Production UAT, Penetration Testing & Handover', amount: 360000, status: 'In Progress', dueDate: '2026-12-20', completionPercent: 25 },
    ],
  });

  // Milestones for Project 2 (Apex Finserve)
  await prisma.milestone.createMany({
    data: [
      { projectId: project2.id, title: 'Phase 1: RBI Banking Architecture & HSM Security Blueprint', amount: 300000, status: 'Paid', dueDate: '2026-10-15', completionPercent: 100 },
      { projectId: project2.id, title: 'Phase 2: Encrypted Audit Vault & Multi-tenant Key Management', amount: 300000, status: 'In Progress', dueDate: '2026-11-30', completionPercent: 65 },
      { projectId: project2.id, title: 'Phase 3: Regulatory Compliance Auto-Filing Engine', amount: 250000, status: 'Pending', dueDate: '2026-12-15', completionPercent: 0 },
    ],
  });

  // Tasks for Project 1
  await prisma.task.createMany({
    data: [
      { projectId: project1.id, title: 'Implement GPS socket stream ingestion gateway', priority: 'High', status: 'In Progress', deadline: '2026-11-30', estimatedHours: 24, actualHours: 19, assignedToId: developerUser.id, assignedToName: developerUser.name },
      { projectId: project1.id, title: 'Driver Dispatch UI & Route Geofencing Polygons', priority: 'Medium', status: 'Completed', deadline: '2026-11-20', estimatedHours: 32, actualHours: 32, assignedToId: developerUser.id, assignedToName: developerUser.name },
      { projectId: project1.id, title: 'MinIO secure document vault for vehicle fitness certificates', priority: 'Urgent', status: 'In Progress', deadline: '2026-12-05', estimatedHours: 16, actualHours: 8, assignedToId: developerUser.id, assignedToName: developerUser.name },
    ],
  });

  // Tasks for Project 2
  await prisma.task.createMany({
    data: [
      { projectId: project2.id, title: 'Configure HSM keystore and field-level AES encryption', priority: 'High', status: 'In Progress', deadline: '2026-11-30', estimatedHours: 20, actualHours: 14, assignedToId: developerUser.id, assignedToName: developerUser.name },
      { projectId: project2.id, title: 'Audit export CSV & PDF compliance cryptographic signature', priority: 'Medium', status: 'Completed', deadline: '2026-11-20', estimatedHours: 16, actualHours: 16, assignedToId: developerUser.id, assignedToName: developerUser.name },
    ],
  });

  // 10. Dual-Channel Chat
  console.log('💬 Seeding isolated internal and client chat channels...');
  const internalChannel = await prisma.chatChannel.create({
    data: {
      projectId: project1.id,
      name: 'Singhania Fleet - Internal Core Team',
      type: 'internal',
      isClientVisible: false,
    },
  });

  const clientChannel = await prisma.chatChannel.create({
    data: {
      projectId: project1.id,
      name: 'Singhania Logistics - Project Updates & Sign-offs',
      type: 'client',
      isClientVisible: true,
    },
  });

  const clientChannel2 = await prisma.chatChannel.create({
    data: {
      projectId: project2.id,
      name: 'Apex Banking - Client Direct Channel',
      type: 'client',
      isClientVisible: true,
    },
  });

  await prisma.message.create({
    data: {
      channelId: internalChannel.id,
      senderId: developerUser.id,
      senderName: developerUser.name,
      senderRole: 'Developer',
      content: 'Redis pub/sub cluster for socket telemetry is active. Latency under 45ms across Mumbai region.',
    },
  });

  await prisma.message.create({
    data: {
      channelId: clientChannel.id,
      senderId: projectManager.id,
      senderName: projectManager.name,
      senderRole: 'Project Manager',
      content: 'Phase 2 deliverables are deployed on staging. Please review and sign off milestone in the portal.',
    },
  });

  // 11. Finance: Quotations, Invoices & Payments
  console.log('💰 Seeding GST compliant quotations, tax invoices & payment ledgers...');
  const quotation1 = await prisma.quotation.create({
    data: {
      quotationNumber: 'SMART/2026-27/QT-089',
      clientId: client1.id,
      clientName: client1.clientSpoc,
      clientCompany: client1.companyName,
      date: '2026-10-12',
      validUntil: '2026-11-12',
      subtotal: 1200000,
      discountPercent: 0,
      gstType: 'CGST_SGST',
      gstRate: 18,
      gstAmount: 216000,
      total: 1416000,
      status: 'Approved',
    },
  });

  // Advance Invoice for Client 1
  const invoice1 = await prisma.invoice.create({
    data: {
      invoiceNumber: 'SMART/2026-27/041',
      quotationNumber: quotation1.quotationNumber,
      quotationId: quotation1.id,
      projectId: project1.id,
      clientId: client1.id,
      clientName: client1.clientSpoc,
      clientCompany: client1.companyName,
      clientGst: client1.gstin,
      clientAddress: client1.address,
      date: '2026-10-15',
      dueDate: '2026-10-25',
      billingType: 'Advance Billing',
      subtotal: 480000,
      discountAmount: 0,
      gstType: 'CGST_SGST',
      gstRate: 18,
      gstAmount: 86400,
      total: 566400,
      amountPaid: 566400,
      balanceDue: 0,
      status: 'Paid',
    },
  });

  await prisma.invoiceItem.create({
    data: {
      invoiceId: invoice1.id,
      description: 'Advance 40% Retainer — Enterprise Logistics Tracking Software Development (Phase 1 Kickoff)',
      hsnSac: '998314',
      quantity: 1,
      unitPrice: 480000,
      amount: 480000,
    },
  });

  await prisma.payment.create({
    data: {
      invoiceId: invoice1.id,
      amount: 566400,
      date: '2026-10-22',
      method: 'NEFT / RTGS',
      referenceNo: 'HDFC000192847192',
      recordedBy: financeOfficer.name,
    },
  });

  // Overdue Invoice for Client 2
  const invoice2 = await prisma.invoice.create({
    data: {
      invoiceNumber: 'SMART/2026-27/042',
      projectId: project2.id,
      clientId: client2.id,
      clientName: client2.clientSpoc,
      clientCompany: client2.companyName,
      clientGst: client2.gstin,
      clientAddress: client2.address,
      date: '2026-11-10',
      dueDate: '2026-11-20',
      billingType: 'Milestone Installment',
      subtotal: 254237.29,
      discountAmount: 0,
      gstType: 'CGST_SGST',
      gstRate: 18,
      gstAmount: 45762.71,
      total: 300000,
      amountPaid: 0,
      balanceDue: 300000,
      status: 'Overdue',
      whatsappReminderCount: 1,
    },
  });

  await prisma.invoiceItem.create({
    data: {
      invoiceId: invoice2.id,
      description: 'Milestone 2 Delivery Settlement — Cloud Banking Audit Trails & RBI Security Controls',
      hsnSac: '998314',
      quantity: 1,
      unitPrice: 254237.29,
      amount: 254237.29,
    },
  });

  // 12. Notifications & Audit Logs
  console.log('🔔 Seeding initial notifications and immutable audit trails...');
  await prisma.notification.createMany({
    data: [
      { userId: adminUser.id, title: 'Meta Ads Token Health', description: 'Long-lived OAuth token active for 45 days.', type: 'info', read: false },
      { userId: adminUser.id, title: 'Overdue Invoice Alert', description: 'Apex Finserve Ltd invoice SMART/2026-27/042 overdue by 7 days.', type: 'warning', read: false, actionLabel: 'Send Dunning', actionTargetTab: 'finance' },
      { userId: salesLead.id, title: 'New Meta Lead Ingested', description: 'Vikramaditya Rao from Bharat Robotics Tech captured via Q4 Campaign.', type: 'success', read: false, actionLabel: 'View Lead', actionTargetTab: 'leads' },
    ],
  });

  await prisma.auditLog.createMany({
    data: [
      { userName: adminUser.name, action: 'CREATE', entity: 'Invoice', details: 'Generated initial GST Tax Invoice SMART/2026-27/041 for Singhania Logistics', ipAddress: '103.21.124.89' },
      { userName: salesLead.name, action: 'CONVERT', entity: 'Lead', details: 'Converted Singhania Logistics lead into active Client and Project', ipAddress: '103.21.124.89' },
    ],
  });

  console.log('✅ SMARTINDIA Enterprise CRM Seed Completed Successfully!');
  console.log('🔑 Default Login Credentials:');
  console.log('   Super Admin: admin@crm.local / Admin@123');
  console.log('   Sales Lead:  ananya@smartindia.internal / Password@123');
  console.log('   Developer:   amitav@smartindia.internal / Password@123');
  console.log('   HR Manager:  nidhi@smartindia.internal / Password@123');
  console.log('   Finance:     kavita@smartindia.internal / Password@123');
  console.log('   Client:      rajesh@singhanialogistics.com / Client@123');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
