import { 
  Lead, 
  MetaCampaign, 
  WebhookLog, 
  FieldMapping, 
  Project, 
  ChatMessage, 
  Employee, 
  AttendanceRecord, 
  LeaveRequest, 
  Invoice, 
  Quotation, 
  AuditLog, 
  NotificationItem, 
  User,
  ClientAccount 
} from '../types';

export const CURRENT_USER: User = {
  id: 'emp_01',
  name: 'Vikramaditya Sharma',
  email: 'vikram@smartindia.tech',
  role: 'Super Admin',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  department: 'Executive Leadership',
  designation: 'Managing Director & CEO'
};

export const INITIAL_LEADS: Lead[] = [
  {
    id: 'lead_101',
    name: 'Rajesh K. Singhania',
    company: 'Singhania Logistics & Supply Chain',
    email: 'rajesh@singhanialogistics.in',
    phone: '+91 98201 45829',
    source: 'Meta Ads',
    campaignName: 'Meta Lead Gen - Enterprise B2B Q4',
    requirements: 'Custom cloud fleet dispatch & ERP sync with real-time GPS sensors and automated driver settlements.',
    dealValue: 650000,
    stage: 'Won',
    assignedTo: 'Ananya Roy',
    assignedAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    createdAt: '2026-11-20 10:14 AM',
    lastFollowUp: '2026-11-26 04:30 PM',
    nextFollowUp: '2026-11-28 11:00 AM',
    isConverted: false,
    callNotes: [
      {
        id: 'note_1',
        author: 'Ananya Roy',
        timestamp: '2026-11-22 02:15 PM',
        content: 'Director confirmed executive sign-off. Approved our ₹6.5L commercial proposal. Awaiting project kickoff and advance billing.'
      },
      {
        id: 'note_2',
        author: 'Ananya Roy',
        timestamp: '2026-11-20 11:00 AM',
        content: 'Inbound lead captured via Meta Ad form. Immediate requirement for 45 vehicles telemetry.'
      }
    ]
  },
  {
    id: 'lead_102',
    name: 'Dr. Priya Nambiar',
    company: 'Nambiar Diagnostic Clinics',
    email: 'priya.n@nambiardiagnostics.org',
    phone: '+91 94471 23091',
    source: 'Meta Ads',
    campaignName: 'Instagram Reels - Digital Workflow & Operations',
    requirements: 'Patient appointment scheduler, automated WhatsApp PDF lab report dispatch, and doctor billing portal.',
    dealValue: 420000,
    stage: 'Negotiation',
    assignedTo: 'Rohan Mehta',
    assignedAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    createdAt: '2026-11-22 03:45 PM',
    lastFollowUp: '2026-11-26 05:00 PM',
    nextFollowUp: '2026-11-28 02:30 PM',
    callNotes: [
      {
        id: 'note_3',
        author: 'Rohan Mehta',
        timestamp: '2026-11-26 05:00 PM',
        content: 'Client requested 5% discount or complimentary WhatsApp message template setup. Revised quotation submitted.'
      }
    ]
  },
  {
    id: 'lead_103',
    name: 'Aditya Birla',
    company: 'AeroGlide Aviation Spares',
    email: 'a.birla@aeroglide.co.in',
    phone: '+91 98112 99014',
    source: 'Referral',
    requirements: 'Custom supplier inventory portal, barcode scan verification, and customs clearance audit log.',
    dealValue: 880000,
    stage: 'Proposal Sent',
    assignedTo: 'Ananya Roy',
    assignedAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    createdAt: '2026-11-21 09:30 AM',
    lastFollowUp: '2026-11-25 03:00 PM',
    nextFollowUp: '2026-11-29 10:00 AM',
    callNotes: [
      {
        id: 'note_4',
        author: 'Ananya Roy',
        timestamp: '2026-11-25 03:00 PM',
        content: 'Sent technical proposal draft v2.1 with 3-phase delivery roadmap. Target closing next week.'
      }
    ]
  },
  {
    id: 'lead_104',
    name: 'Sunil Deshmukh',
    company: 'FinEdge Capital Wealth',
    email: 'sunil@finedge.in',
    phone: '+91 97654 32109',
    source: 'Website Form',
    requirements: 'HNW Client portfolio dashboard, SEBI compliance reporting, and mutual fund API aggregation.',
    dealValue: 550000,
    stage: 'Requirement Gathering',
    assignedTo: 'Kavita Patel',
    assignedAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
    createdAt: '2026-11-24 11:20 AM',
    lastFollowUp: '2026-11-26 01:15 PM',
    nextFollowUp: '2026-11-27 04:00 PM',
    callNotes: [
      {
        id: 'note_5',
        author: 'Kavita Patel',
        timestamp: '2026-11-26 01:15 PM',
        content: 'Conducted scoping call with their Tech Lead. Need to assess CAMS and KFintech API capabilities.'
      }
    ]
  },
  {
    id: 'lead_105',
    name: 'Tanvi Saxena',
    company: 'UrbanNest Modular Interiors',
    email: 'tanvi@urbannest.design',
    phone: '+91 99887 76655',
    source: 'Meta Ads',
    campaignName: 'Instagram Reels - Digital Workflow & Operations',
    requirements: 'Interior design 3D catalog showcase, lead quotation generator with automated WhatsApp follow-ups.',
    dealValue: 320000,
    stage: 'Contacted',
    assignedTo: 'Rohan Mehta',
    assignedAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    createdAt: '2026-11-25 04:10 PM',
    lastFollowUp: '2026-11-26 11:30 AM',
    nextFollowUp: '2026-11-28 03:00 PM',
    callNotes: [
      {
        id: 'note_6',
        author: 'Rohan Mehta',
        timestamp: '2026-11-26 11:30 AM',
        content: 'Brief intro call done. She requested a live platform demo of customer quotation calculator.'
      }
    ]
  },
  {
    id: 'lead_106',
    name: 'Harish Varma',
    company: 'Varma Herbal Naturals',
    email: 'harish@varmaherbal.com',
    phone: '+91 93456 12345',
    source: 'Meta Ads',
    campaignName: 'Meta Lead Gen - Enterprise B2B Q4',
    requirements: 'Shopify to Tally ERP automated integration, multi-warehouse batch tracking.',
    dealValue: 240000,
    stage: 'New Lead',
    assignedTo: 'Unassigned',
    assignedAvatar: '',
    createdAt: '2026-11-27 09:12 AM',
    callNotes: []
  }
];

export const INITIAL_CAMPAIGNS: MetaCampaign[] = [
  {
    id: 'camp_meta_01',
    name: 'Meta Lead Gen - Enterprise B2B Q4',
    platform: 'Facebook',
    status: 'ACTIVE',
    spend: 145000,
    impressions: 482000,
    clicks: 18400,
    leads: 284,
    cpl: 510.56,
    ctr: 3.82
  },
  {
    id: 'camp_meta_02',
    name: 'Instagram Reels - Digital Workflow & Operations',
    platform: 'Instagram',
    status: 'ACTIVE',
    spend: 92000,
    impressions: 610000,
    clicks: 22100,
    leads: 198,
    cpl: 464.64,
    ctr: 3.62
  },
  {
    id: 'camp_meta_03',
    name: 'Retargeting - High Intent Visitors',
    platform: 'Both',
    status: 'ACTIVE',
    spend: 48000,
    impressions: 125000,
    clicks: 7400,
    leads: 96,
    cpl: 500.00,
    ctr: 5.92
  },
  {
    id: 'camp_meta_04',
    name: 'Lookalike 2% - Tech Decision Makers',
    platform: 'Facebook',
    status: 'PAUSED',
    spend: 35000,
    impressions: 98000,
    clicks: 3100,
    leads: 38,
    cpl: 921.05,
    ctr: 3.16
  }
];

export const INITIAL_WEBHOOK_LOGS: WebhookLog[] = [
  {
    id: 'wh_901',
    timestamp: '2026-11-27 09:12:04',
    source: 'Meta Graph API v19.0',
    event: 'leadgen_lead_created',
    status: 'SUCCESS',
    payloadSummary: 'Captured lead: Harish Varma (Varma Herbal Naturals) via Form #9812491',
    rawPayload: {
      leadgen_id: '109823901923',
      form_id: '9812491',
      page_id: 'smartindia_tech_official',
      created_time: 1732678924,
      field_data: [
        { name: 'full_name', values: ['Harish Varma'] },
        { name: 'phone_number', values: ['+919345612345'] },
        { name: 'email', values: ['harish@varmaherbal.com'] },
        { name: 'company_name', values: ['Varma Herbal Naturals'] },
        { name: 'service_required', values: ['ERP Sync & Inventory'] }
      ]
    }
  },
  {
    id: 'wh_902',
    timestamp: '2026-11-26 16:45:12',
    source: 'Meta Graph API v19.0',
    event: 'leadgen_lead_created',
    status: 'SUCCESS',
    payloadSummary: 'Captured lead: Tanvi Saxena (UrbanNest) via Form #7741290',
    rawPayload: {
      leadgen_id: '109823901901',
      form_id: '7741290',
      created_time: 1732619712,
      field_data: [
        { name: 'full_name', values: ['Tanvi Saxena'] },
        { name: 'email', values: ['tanvi@urbannest.design'] }
      ]
    }
  },
  {
    id: 'wh_903',
    timestamp: '2026-11-26 14:20:00',
    source: 'WhatsApp Cloud API',
    event: 'message_delivered',
    status: 'SUCCESS',
    payloadSummary: 'Delivered Quotation PDF #QT-2026-088 to +919447123091',
    rawPayload: { status: 'delivered', recipient_id: '919447123091' }
  }
];

export const INITIAL_FIELD_MAPPINGS: FieldMapping[] = [
  { metaField: 'full_name', crmField: 'name', description: 'Primary contact name', required: true },
  { metaField: 'company_name', crmField: 'company', description: 'Organization / Business Name', required: true },
  { metaField: 'email', crmField: 'email', description: 'Official email address', required: true },
  { metaField: 'phone_number', crmField: 'phone', description: 'Primary mobile number', required: true },
  { metaField: 'service_required', crmField: 'requirements', description: 'Project Scope details', required: false },
  { metaField: 'estimated_budget', crmField: 'dealValue', description: 'Commercial range in INR', required: false }
];

export const INITIAL_PROJECTS: Project[] = [
  {
    id: 'proj_01',
    title: 'Enterprise Dispatch & Telemetry Core',
    clientName: 'Rajesh K. Singhania',
    clientCompany: 'Singhania Logistics & Supply Chain',
    clientEmail: 'rajesh@singhanialogistics.in',
    clientPhone: '+91 98201 45829',
    techStack: ['Next.js 14', 'PostgreSQL', 'Socket.io', 'MinIO', 'Tailwind'],
    budget: 650000,
    invoicedAmount: 325000,
    paidAmount: 325000,
    health: 'On Track',
    status: 'Active',
    progress: 58,
    startDate: '2026-10-15',
    targetDate: '2026-12-20',
    scopeSummary: 'Centralized telemetry dispatcher with driver mobile app, automated geofence alerts, and billing integration.',
    milestones: [
      { id: 'm_1', title: 'Milestone 1: Architecture & DB Schema', amount: 325000, status: 'Paid', dueDate: '2026-11-05', completionPercent: 100 },
      { id: 'm_2', title: 'Milestone 2: Driver Mobile App & Real-Time Sync', amount: 200000, status: 'In Progress', dueDate: '2026-11-30', completionPercent: 75 },
      { id: 'm_3', title: 'Milestone 3: Final Acceptance & ERP Handoff', amount: 125000, status: 'Pending', dueDate: '2026-12-20', completionPercent: 0 }
    ],
    tasks: [
      {
        id: 'task_1',
        projectId: 'proj_01',
        title: 'Implement GPS socket stream ingestion gateway',
        assignedTo: 'Amitav Ghosh',
        assignedAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
        priority: 'High',
        status: 'In Progress',
        deadline: '2026-11-28',
        estimatedHours: 24,
        actualHours: 18
      },
      {
        id: 'task_2',
        projectId: 'proj_01',
        title: 'Driver shift check-in UI and offline geofence buffer',
        assignedTo: 'Nidhi Bansal',
        assignedAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        priority: 'Medium',
        status: 'Review',
        deadline: '2026-11-29',
        estimatedHours: 16,
        actualHours: 15
      },
      {
        id: 'task_3',
        projectId: 'proj_01',
        title: 'MinIO secure bucket provisioning for driver license upload',
        assignedTo: 'Amitav Ghosh',
        assignedAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
        priority: 'Low',
        status: 'Completed',
        deadline: '2026-11-22',
        estimatedHours: 8,
        actualHours: 7
      }
    ]
  },
  {
    id: 'proj_02',
    title: 'Apex Cloud Banking Compliance Portal',
    clientName: 'Sanjay Aggarwal',
    clientCompany: 'Apex Finserve Ltd',
    clientEmail: 'sanjay@apexfinserve.com',
    clientPhone: '+91 98765 43210',
    techStack: ['React', 'Node.js', 'Prisma', 'PostgreSQL', 'Docker'],
    budget: 1200000,
    invoicedAmount: 1200000,
    paidAmount: 900000,
    health: 'Delayed',
    status: 'Active',
    progress: 88,
    startDate: '2026-09-01',
    targetDate: '2026-11-25',
    scopeSummary: 'RBI-compliant audit logging, user role delegation, encrypted document store, and real-time ledger verification.',
    milestones: [
      { id: 'm_4', title: 'Milestone 1: Security Audit & IAM', amount: 400000, status: 'Paid', dueDate: '2026-09-30', completionPercent: 100 },
      { id: 'm_5', title: 'Milestone 2: Ledger Engine & Encryption', amount: 500000, status: 'Paid', dueDate: '2026-10-31', completionPercent: 100 },
      { id: 'm_6', title: 'Milestone 3: Final UAT & RBI Compliance Signoff', amount: 300000, status: 'In Progress', dueDate: '2026-11-25', completionPercent: 90 }
    ],
    tasks: [
      {
        id: 'task_4',
        projectId: 'proj_02',
        title: 'Fix edge case in multi-tenant audit export for Auditor accounts',
        assignedTo: 'Sameer Sheikh',
        assignedAvatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80',
        priority: 'Urgent',
        status: 'In Progress',
        deadline: '2026-11-27',
        estimatedHours: 12,
        actualHours: 14
      }
    ]
  },
  {
    id: 'proj_03',
    title: 'Cloud Kitchen Smart Order Aggregator',
    clientName: 'Zoya Merchant',
    clientCompany: 'Flavors of India Brands',
    clientEmail: 'zoya@flavorsofindia.net',
    clientPhone: '+91 91234 56789',
    techStack: ['Next.js', 'Redis', 'Tailwind', 'Socket.io'],
    budget: 450000,
    invoicedAmount: 450000,
    paidAmount: 450000,
    health: 'On Track',
    status: 'Completed',
    progress: 100,
    startDate: '2026-08-10',
    targetDate: '2026-10-30',
    scopeSummary: 'Consolidated kitchen order ticketing connecting Zomato, Swiggy, and direct D2C ordering into one touchscreen display.',
    milestones: [
      { id: 'm_7', title: 'Complete Delivery & Cloud Signoff', amount: 450000, status: 'Paid', dueDate: '2026-10-30', completionPercent: 100 }
    ],
    tasks: []
  }
];

export const INITIAL_CLIENTS: ClientAccount[] = [
  {
    id: 'cli_01',
    companyName: 'Singhania Logistics & Supply Chain',
    clientSpoc: 'Rajesh K. Singhania',
    email: 'rajesh@singhanialogistics.in',
    phone: '+91 98201 45829',
    gstin: '27AAACS1429B1Z8',
    address: 'Plot 44, TTC Industrial Area, MIDC, Navi Mumbai, Maharashtra 400705',
    industry: 'Logistics & Supply Chain',
    portalAccessEnabled: true,
    portalLoginUsername: 'client.singhania',
    onboardedDate: '2026-10-14',
    accountManager: 'Ananya Roy',
    totalContractValue: 650000,
    activeProjectsCount: 1,
    status: 'Active'
  },
  {
    id: 'cli_02',
    companyName: 'Apex Finserve Ltd',
    clientSpoc: 'Sanjay Agarwal',
    email: 'sanjay@apexfinserve.com',
    phone: '+91 98209 88123',
    gstin: '27AABCA5612K1ZT',
    address: '12th Floor, Express Towers, Nariman Point, Mumbai 400021',
    industry: 'Financial Services & NBFC',
    portalAccessEnabled: true,
    portalLoginUsername: 'client.apex',
    onboardedDate: '2026-09-01',
    accountManager: 'Rohan Mehta',
    totalContractValue: 1200000,
    activeProjectsCount: 1,
    status: 'Active'
  },
  {
    id: 'cli_03',
    companyName: 'Flavors of India Brands',
    clientSpoc: 'Zoya Merchant',
    email: 'zoya@flavorsofindia.net',
    phone: '+91 91234 56789',
    gstin: '27AAACF8890M1Z2',
    address: 'Unit 402, Trade World, Kamala Mills, Lower Parel, Mumbai 400013',
    industry: 'Food & Beverage / QSR',
    portalAccessEnabled: true,
    portalLoginUsername: 'client.flavorsofindia',
    onboardedDate: '2026-08-05',
    accountManager: 'Ananya Roy',
    totalContractValue: 450000,
    activeProjectsCount: 1,
    status: 'Completed'
  }
];

export const INITIAL_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: 'msg_01',
    channel: 'internal',
    projectId: 'proj_01',
    senderName: 'Amitav Ghosh',
    senderAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    senderRole: 'Lead Backend Developer',
    content: 'Team, for Singhania Logistics GPS pipeline, I am setting up Redis Streams for ingestion. Benchmarked at 18k events/sec on our KVM node.',
    timestamp: 'Today, 10:45 AM'
  },
  {
    id: 'msg_02',
    channel: 'internal',
    projectId: 'proj_01',
    senderName: 'Nidhi Bansal',
    senderAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    senderRole: 'UI/UX Engineer',
    content: 'Perfect. I have updated the vehicle map view with smooth car bearing rotation. Testing with 60 simulated fleet markers.',
    timestamp: 'Today, 11:02 AM'
  },
  {
    id: 'msg_03',
    channel: 'client',
    projectId: 'proj_01',
    senderName: 'Rajesh K. Singhania',
    senderAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    senderRole: 'Client Representative (Director)',
    content: 'Hi SMARTINDIA team. We reviewed the Milestone 2 demo preview on the staging link. The driver dispatch speed is impressive. Can we also include petrol surcharge line item on the auto-settlement PDF?',
    timestamp: 'Yesterday, 04:15 PM'
  },
  {
    id: 'msg_04',
    channel: 'client',
    projectId: 'proj_01',
    senderName: 'Vikramaditya Sharma',
    senderAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    senderRole: 'Managing Director & Project Lead',
    content: 'Greetings Mr. Singhania. Yes, absolutely. We have added the fuel surcharge calculation into the driver settlement engine. It will be live on staging by 6:00 PM today.',
    timestamp: 'Yesterday, 05:00 PM'
  }
];

export const INITIAL_EMPLOYEES: Employee[] = [
  {
    id: 'emp_01',
    name: 'Vikramaditya Sharma',
    email: 'vikram@smartindia.tech',
    phone: '+91 98200 11223',
    department: 'Engineering',
    designation: 'Managing Director & Tech Architect',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    reportingManager: 'Board of Directors',
    joinDate: '2023-01-01',
    status: 'Active',
    panNumber: 'ABCPS1234F',
    leaves: { casualRemaining: 10, casualTotal: 12, sickRemaining: 7, sickTotal: 7, earnedRemaining: 15, earnedTotal: 15 }
  },
  {
    id: 'emp_02',
    name: 'Ananya Roy',
    email: 'ananya@smartindia.tech',
    phone: '+91 98300 44556',
    department: 'Sales',
    designation: 'VP of Enterprise Sales',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    reportingManager: 'Vikramaditya Sharma',
    joinDate: '2023-06-15',
    status: 'Active',
    panNumber: 'BNMPR4567K',
    leaves: { casualRemaining: 8, casualTotal: 12, sickRemaining: 5, sickTotal: 7, earnedRemaining: 12, earnedTotal: 15 }
  },
  {
    id: 'emp_03',
    name: 'Amitav Ghosh',
    email: 'amitav@smartindia.tech',
    phone: '+91 97480 77889',
    department: 'Engineering',
    designation: 'Principal Systems Architect',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    reportingManager: 'Vikramaditya Sharma',
    joinDate: '2023-09-01',
    status: 'Active',
    panNumber: 'GHSPK9876Q',
    leaves: { casualRemaining: 9, casualTotal: 12, sickRemaining: 6, sickTotal: 7, earnedRemaining: 14, earnedTotal: 15 }
  },
  {
    id: 'emp_04',
    name: 'Nidhi Bansal',
    email: 'nidhi@smartindia.tech',
    phone: '+91 98101 22334',
    department: 'Design',
    designation: 'Lead UI/UX Product Designer',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    reportingManager: 'Vikramaditya Sharma',
    joinDate: '2024-02-10',
    status: 'Active',
    panNumber: 'BNSPL3344M',
    leaves: { casualRemaining: 6, casualTotal: 12, sickRemaining: 4, sickTotal: 7, earnedRemaining: 10, earnedTotal: 15 }
  },
  {
    id: 'emp_05',
    name: 'Sameer Sheikh',
    email: 'sameer@smartindia.tech',
    phone: '+91 96191 88990',
    department: 'Engineering',
    designation: 'Senior Full Stack Engineer',
    avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80',
    reportingManager: 'Amitav Ghosh',
    joinDate: '2024-04-01',
    status: 'Remote',
    panNumber: 'SHKPM5566T',
    leaves: { casualRemaining: 7, casualTotal: 12, sickRemaining: 5, sickTotal: 7, earnedRemaining: 13, earnedTotal: 15 }
  },
  {
    id: 'emp_06',
    name: 'Kavita Patel',
    email: 'kavita@smartindia.tech',
    phone: '+91 98205 66778',
    department: 'HR',
    designation: 'Head of People & Operations',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
    reportingManager: 'Vikramaditya Sharma',
    joinDate: '2023-04-10',
    status: 'Active',
    panNumber: 'PTLKV1122R',
    leaves: { casualRemaining: 11, casualTotal: 12, sickRemaining: 7, sickTotal: 7, earnedRemaining: 15, earnedTotal: 15 }
  }
];

export const INITIAL_ATTENDANCE: AttendanceRecord[] = [
  {
    id: 'att_01',
    employeeId: 'emp_01',
    employeeName: 'Vikramaditya Sharma',
    date: '2026-11-27',
    checkIn: '09:05 AM',
    workingHours: 6.2,
    ipAddress: '103.21.124.89 (Office Static IP)',
    exception: 'On Time'
  },
  {
    id: 'att_02',
    employeeId: 'emp_02',
    employeeName: 'Ananya Roy',
    date: '2026-11-27',
    checkIn: '09:25 AM',
    workingHours: 5.8,
    ipAddress: '103.21.124.89 (Office Static IP)',
    exception: 'Late Arrival'
  },
  {
    id: 'att_03',
    employeeId: 'emp_03',
    employeeName: 'Amitav Ghosh',
    date: '2026-11-27',
    checkIn: '08:58 AM',
    workingHours: 6.3,
    ipAddress: '103.21.124.89 (Office Static IP)',
    exception: 'On Time'
  },
  {
    id: 'att_04',
    employeeId: 'emp_04',
    employeeName: 'Nidhi Bansal',
    date: '2026-11-27',
    checkIn: '09:10 AM',
    workingHours: 6.1,
    ipAddress: '103.21.124.89 (Office Static IP)',
    exception: 'On Time'
  },
  {
    id: 'att_05',
    employeeId: 'emp_05',
    employeeName: 'Sameer Sheikh',
    date: '2026-11-27',
    checkIn: '10:15 AM',
    workingHours: 5.0,
    ipAddress: '115.240.91.44 (VPN Secured)',
    exception: 'Late Arrival'
  }
];

export const INITIAL_LEAVES: LeaveRequest[] = [
  {
    id: 'lv_01',
    employeeId: 'emp_05',
    employeeName: 'Sameer Sheikh',
    type: 'Casual Leave',
    startDate: '2026-12-01',
    endDate: '2026-12-02',
    days: 2,
    reason: 'Attending family wedding ceremony in Lucknow.',
    status: 'Pending',
    appliedOn: '2026-11-26'
  },
  {
    id: 'lv_02',
    employeeId: 'emp_04',
    employeeName: 'Nidhi Bansal',
    type: '2-Hour Permission',
    startDate: '2026-11-28',
    endDate: '2026-11-28',
    days: 0.25,
    reason: 'Parent-teacher meeting at school (3:00 PM to 5:00 PM).',
    status: 'Approved',
    appliedOn: '2026-11-25',
    managerComment: 'Approved. Please wrap sprint UI assets prior to 2:30 PM.'
  }
];

export const INITIAL_INVOICES: Invoice[] = [
  {
    id: 'inv_01',
    invoiceNumber: 'SMART/2026-27/041',
    quotationNumber: 'QT-2026-079',
    projectId: 'proj_01',
    clientName: 'Rajesh K. Singhania',
    clientCompany: 'Singhania Logistics & Supply Chain',
    clientGst: '27AAACS1429B1Z8',
    clientAddress: 'Plot 44, TTC Industrial Area, MIDC, Navi Mumbai, Maharashtra 400705',
    date: '2026-10-16',
    dueDate: '2026-10-31',
    billingType: 'Advance Billing',
    items: [
      {
        id: 'li_1',
        description: 'Advance Commercial Milestone: System Architecture, Schema & Dispatch Core',
        hsnSac: '998314',
        quantity: 1,
        unitPrice: 275423.73,
        amount: 275423.73
      }
    ],
    subtotal: 275423.73,
    discountAmount: 0,
    gstType: 'CGST_SGST',
    gstRate: 18,
    gstAmount: 49576.27,
    total: 325000.00,
    amountPaid: 325000.00,
    balanceDue: 0.00,
    status: 'Paid',
    whatsappReminderCount: 0,
    paymentHistory: [
      {
        id: 'pay_01',
        invoiceId: 'inv_01',
        amount: 325000,
        date: '2026-10-24',
        method: 'NEFT / RTGS',
        referenceNo: 'HDFCN26102488912',
        recordedBy: 'Kavita Patel'
      }
    ]
  },
  {
    id: 'inv_02',
    invoiceNumber: 'SMART/2026-27/042',
    quotationNumber: 'QT-2026-062',
    projectId: 'proj_02',
    clientName: 'Sanjay Aggarwal',
    clientCompany: 'Apex Finserve Ltd',
    clientGst: '27AAACA5566C1ZD',
    clientAddress: '12th Floor, Express Towers, Nariman Point, Mumbai 400021',
    date: '2026-11-05',
    dueDate: '2026-11-20',
    billingType: 'Milestone Installment',
    items: [
      {
        id: 'li_2',
        description: 'Milestone 2: Ledger Engine, Encryption & RBAC Compliance Delivery',
        hsnSac: '998314',
        quantity: 1,
        unitPrice: 423728.81,
        amount: 423728.81
      }
    ],
    subtotal: 423728.81,
    discountAmount: 0,
    gstType: 'CGST_SGST',
    gstRate: 18,
    gstAmount: 76271.19,
    total: 500000.00,
    amountPaid: 200000.00,
    balanceDue: 300000.00,
    status: 'Overdue',
    whatsappReminderCount: 2,
    paymentHistory: [
      {
        id: 'pay_02',
        invoiceId: 'inv_02',
        amount: 200000,
        date: '2026-11-18',
        method: 'NEFT / RTGS',
        referenceNo: 'ICICR26111899120',
        recordedBy: 'Kavita Patel'
      }
    ]
  },
  {
    id: 'inv_03',
    invoiceNumber: 'SMART/2026-27/043',
    quotationNumber: 'QT-2026-050',
    projectId: 'proj_03',
    clientName: 'Zoya Merchant',
    clientCompany: 'Flavors of India Brands',
    clientGst: '33AAAAZ9900B1ZR',
    clientAddress: 'Brigade Gateway, Malleshwaram West, Bengaluru 560055',
    date: '2026-10-28',
    dueDate: '2026-11-12',
    billingType: 'Final Completion',
    items: [
      {
        id: 'li_3',
        description: 'Final Delivery & Acceptance: Cloud Kitchen Touchscreen Ticketing Engine',
        hsnSac: '998314',
        quantity: 1,
        unitPrice: 381355.93,
        amount: 381355.93
      }
    ],
    subtotal: 381355.93,
    discountAmount: 0,
    gstType: 'IGST',
    gstRate: 18,
    gstAmount: 68644.07,
    total: 450000.00,
    amountPaid: 450000.00,
    balanceDue: 0.00,
    status: 'Paid',
    whatsappReminderCount: 0,
    paymentHistory: [
      {
        id: 'pay_03',
        invoiceId: 'inv_03',
        amount: 450000,
        date: '2026-11-02',
        method: 'UPI',
        referenceNo: 'UPI/261102981772@axisbank',
        recordedBy: 'Kavita Patel'
      }
    ]
  }
];

export const INITIAL_QUOTATIONS: Quotation[] = [
  {
    id: 'qt_01',
    quotationNumber: 'QT-2026-091',
    leadId: 'lead_102',
    clientName: 'Dr. Priya Nambiar',
    clientCompany: 'Nambiar Diagnostic Clinics',
    date: '2026-11-23',
    validUntil: '2026-12-07',
    subtotal: 355932.20,
    discountPercent: 0,
    gstType: 'CGST_SGST',
    gstAmount: 64067.80,
    total: 420000.00,
    status: 'Sent',
    items: [
      {
        id: 'qti_1',
        description: 'Diagnostic Patient Booking Web App & Clinic Counter Portal',
        hsnSac: '998314',
        quantity: 1,
        unitPrice: 220000,
        amount: 220000
      },
      {
        id: 'qti_2',
        description: 'WhatsApp Cloud API Automated PDF Lab Report Dispatch Gateway',
        hsnSac: '998314',
        quantity: 1,
        unitPrice: 135932.20,
        amount: 135932.20
      }
    ]
  },
  {
    id: 'qt_02',
    quotationNumber: 'QT-2026-092',
    leadId: 'lead_103',
    clientName: 'Aditya Birla',
    clientCompany: 'AeroGlide Aviation Spares',
    date: '2026-11-24',
    validUntil: '2026-12-10',
    subtotal: 745762.71,
    discountPercent: 0,
    gstType: 'IGST',
    gstAmount: 134237.29,
    total: 880000.00,
    status: 'Sent',
    items: [
      {
        id: 'qti_3',
        description: 'Supplier Barcode Catalog & SEZ Customs Verification Engine',
        hsnSac: '998314',
        quantity: 1,
        unitPrice: 745762.71,
        amount: 745762.71
      }
    ]
  }
];

export const INITIAL_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'log_01',
    timestamp: '2026-11-27 14:35:10',
    user: 'Vikramaditya Sharma',
    userAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    action: 'STATUS_CHANGE',
    entity: 'Project',
    details: 'Updated Milestone 2 progress to 75% for "Enterprise Dispatch & Telemetry Core"',
    ipAddress: '103.21.124.89'
  },
  {
    id: 'log_02',
    timestamp: '2026-11-27 11:20:44',
    user: 'Ananya Roy',
    userAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    action: 'UPDATE',
    entity: 'Lead',
    details: 'Moved lead "Dr. Priya Nambiar" from Proposal Sent to Negotiation stage',
    ipAddress: '103.21.124.89'
  },
  {
    id: 'log_03',
    timestamp: '2026-11-27 09:12:04',
    user: 'Meta Webhook Worker',
    userAvatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80',
    action: 'CREATE',
    entity: 'Meta Webhook',
    details: 'Ingested qualified inbound lead: Harish Varma (Varma Herbal Naturals)',
    ipAddress: '31.13.88.35 (Meta Edge)'
  },
  {
    id: 'log_04',
    timestamp: '2026-11-26 17:30:12',
    user: 'Kavita Patel',
    userAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
    action: 'STATUS_CHANGE',
    entity: 'Leave',
    details: 'Approved 2-Hour Permission request for Nidhi Bansal',
    ipAddress: '103.21.124.89'
  }
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif_01',
    title: 'Meta Graph API Token Expiring Soon',
    description: 'OAuth User Access Token expires in 4 days. Please re-authenticate the Ad Account to avoid lead drops.',
    type: 'warning',
    timestamp: '1 hour ago',
    read: false,
    actionLabel: 'Re-authenticate',
    actionTargetTab: 'meta'
  },
  {
    id: 'notif_02',
    title: 'Incoming Unassigned Meta Lead',
    description: 'Harish Varma (Varma Herbal Naturals) captured via Meta Ads. Waiting for sales assignment.',
    type: 'alert',
    timestamp: '3 hours ago',
    read: false,
    actionLabel: 'Assign Lead',
    actionTargetTab: 'leads'
  },
  {
    id: 'notif_03',
    title: 'Overdue Tax Invoice (₹3,00,000)',
    description: 'Invoice #SMART/2026-27/042 for Apex Finserve is 7 days overdue. Automated WhatsApp reminder queued.',
    type: 'warning',
    timestamp: '5 hours ago',
    read: false,
    actionLabel: 'View Invoice',
    actionTargetTab: 'finance'
  },
  {
    id: 'notif_04',
    title: 'Leave Request Pending Review',
    description: 'Sameer Sheikh applied for 2 days Casual Leave starting 01-Dec-2026.',
    type: 'info',
    timestamp: 'Yesterday',
    read: true,
    actionLabel: 'Review Request',
    actionTargetTab: 'hr'
  }
];
