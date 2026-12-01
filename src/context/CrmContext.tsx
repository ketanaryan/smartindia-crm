'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { 
  UserRole, 
  Lead, 
  LeadStage, 
  MetaCampaign, 
  WebhookLog, 
  FieldMapping, 
  Project, 
  ProjectTask, 
  ProjectHealth,
  Milestone,
  ChatMessage, 
  Employee, 
  AttendanceRecord, 
  LeaveRequest, 
  Invoice, 
  Quotation, 
  AuditLog, 
  NotificationItem, 
  User, 
  BillingType,
  PaymentRecord,
  ClientAccount
} from '../types';
import { 
  CURRENT_USER, 
  INITIAL_LEADS, 
  INITIAL_CAMPAIGNS, 
  INITIAL_WEBHOOK_LOGS, 
  INITIAL_FIELD_MAPPINGS, 
  INITIAL_PROJECTS, 
  INITIAL_CHAT_MESSAGES, 
  INITIAL_EMPLOYEES, 
  INITIAL_ATTENDANCE, 
  INITIAL_LEAVES, 
  INITIAL_INVOICES, 
  INITIAL_QUOTATIONS, 
  INITIAL_AUDIT_LOGS, 
  INITIAL_NOTIFICATIONS,
  INITIAL_CLIENTS
} from '../data/mockData';

interface CrmContextType {
  currentUser: User;
  currentRole: UserRole;
  setCurrentRole: (role: UserRole) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  
  // Leads
  leads: Lead[];
  moveLeadStage: (leadId: string, newStage: LeadStage) => void;
  addCallNote: (leadId: string, content: string) => void;
  convertLeadToProject: (leadId: string) => void;
  addNewLead: (lead: Omit<Lead, 'id' | 'createdAt' | 'callNotes'>) => void;
  updateLead: (leadId: string, updates: Partial<Lead>) => void;
  markLeadLost: (leadId: string, reason: string) => void;
  assignLead: (leadId: string, repName: string, repAvatar?: string) => void;

  // Meta Ads
  campaigns: MetaCampaign[];
  webhookLogs: WebhookLog[];
  fieldMappings: FieldMapping[];
  metaTokenDays: number;
  reconnectMetaToken: () => void;
  simulateIncomingLead: () => void;
  toggleCampaignStatus: (campaignId: string) => void;
  addFieldMapping: (mapping: FieldMapping) => void;
  removeFieldMapping: (metaField: string) => void;

  // Projects
  projects: Project[];
  selectedProjectId: string;
  setSelectedProjectId: (id: string) => void;
  updateTaskStatus: (projectId: string, taskId: string, newStatus: ProjectTask['status']) => void;
  addTask: (projectId: string, task: Omit<ProjectTask, 'id' | 'projectId'>) => void;
  markProjectCompleted: (projectId: string) => void;
  updateProjectHealth: (projectId: string, health: ProjectHealth) => void;
  addMilestone: (projectId: string, milestone: Omit<Milestone, 'id'>) => void;
  updateMilestoneStatus: (projectId: string, milestoneId: string, status: Milestone['status']) => void;
  logTaskHours: (projectId: string, taskId: string, hours: number) => void;

  // Clients & Accounts
  clients: ClientAccount[];
  onboardClient: (
    clientData: Omit<ClientAccount, 'id' | 'onboardedDate'>, 
    projectScope?: { title?: string; techStack?: string[]; initialAdvancePercent?: number }
  ) => void;
  approveClientMilestone: (projectId: string, milestoneId: string) => void;

  // Chat
  chatMessages: ChatMessage[];
  sendMessage: (
    channel: 'internal' | 'client',
    content: string,
    projectId?: string,
    attachment?: ChatMessage['attachment']
  ) => void;

  // HR
  employees: Employee[];
  attendance: AttendanceRecord[];
  leaveRequests: LeaveRequest[];
  todayCheckedIn: boolean;
  toggleCheckIn: () => void;
  approveLeave: (leaveId: string) => void;
  rejectLeave: (leaveId: string, comment?: string) => void;
  submitLeave: (request: Omit<LeaveRequest, 'id' | 'appliedOn' | 'status'>) => void;
  addEmployee: (employee: Omit<Employee, 'id'>) => void;

  // Finance
  invoices: Invoice[];
  quotations: Quotation[];
  recordPayment: (invoiceId: string, amount: number, method: PaymentRecord['method'], referenceNo: string) => void;
  createQuotation: (quote: Omit<Quotation, 'id' | 'quotationNumber'>) => void;
  convertQuotationToInvoice: (quotationId: string, billingType: BillingType) => void;
  sendWhatsAppReminder: (invoiceId: string) => void;

  // Audit & Alerts
  auditLogs: AuditLog[];
  notifications: NotificationItem[];
  markNotificationRead: (id: string) => void;
  clearAllNotifications: () => void;

  // Document Preview Modal
  previewDoc: { type: 'invoice' | 'quotation'; data: any } | null;
  setPreviewDoc: (doc: { type: 'invoice' | 'quotation'; data: any } | null) => void;

  // Toast / System alert message
  toastMessage: string | null;
  showToast: (msg: string) => void;

  // Authentication & Session
  isAuthenticated: boolean;
  login: (userData: any) => void;
  logout: () => void;
}

const CrmContext = createContext<CrmContextType | undefined>(undefined);

export const CrmProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User>(CURRENT_USER);
  const [currentRole, setCurrentRole] = useState<UserRole>('Super Admin');
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [activeTab, setActiveTabState] = useState<string>('dashboard');

  const setActiveTab = (tab: string) => {
    setActiveTabState(tab);
    if (typeof window !== 'undefined') {
      try {
        const url = new URL(window.location.href);
        if (url.searchParams.get('tab') !== tab) {
          url.searchParams.set('tab', tab);
          window.history.pushState({ tab }, '', url.toString());
        }
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        const mainEl = document.querySelector('main');
        if (mainEl) mainEl.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      } catch {}
    }
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const syncFromUrl = () => {
      const tab = new URLSearchParams(window.location.search).get('tab');
      if (tab) setActiveTabState(tab);
    };
    syncFromUrl();
    window.addEventListener('popstate', syncFromUrl);
    return () => window.removeEventListener('popstate', syncFromUrl);
  }, []);
  const [leads, setLeads] = useState<Lead[]>(INITIAL_LEADS);
  const [campaigns, setCampaigns] = useState<MetaCampaign[]>(INITIAL_CAMPAIGNS);
  const [webhookLogs, setWebhookLogs] = useState<WebhookLog[]>(INITIAL_WEBHOOK_LOGS);
  const [fieldMappings, setFieldMappings] = useState<FieldMapping[]>(INITIAL_FIELD_MAPPINGS);
  const [metaTokenDays, setMetaTokenDays] = useState<number>(4);
  const [projects, setProjects] = useState<Project[]>(INITIAL_PROJECTS);
  const [clients, setClients] = useState<ClientAccount[]>(INITIAL_CLIENTS);
  const [selectedProjectId, setSelectedProjectId] = useState<string>(INITIAL_PROJECTS[0].id);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(INITIAL_CHAT_MESSAGES);
  const [employees, setEmployees] = useState<Employee[]>(INITIAL_EMPLOYEES);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>(INITIAL_ATTENDANCE);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>(INITIAL_LEAVES);
  const [todayCheckedIn, setTodayCheckedIn] = useState<boolean>(true);
  const [invoices, setInvoices] = useState<Invoice[]>(INITIAL_INVOICES);
  const [quotations, setQuotations] = useState<Quotation[]>(INITIAL_QUOTATIONS);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(INITIAL_AUDIT_LOGS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [previewDoc, setPreviewDoc] = useState<{ type: 'invoice' | 'quotation'; data: any } | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((current) => (current === msg ? null : current));
    }, 4000);
  };

  // Restore authenticated session & verify signed HTTP-only cookie with /api/auth/me
  useEffect(() => {
    const verifySession = async () => {
      try {
        const res = await fetch('/api/auth/me');
        if (!res.ok) {
          localStorage.removeItem('smartindia_auth_user');
          setIsAuthenticated(false);
          return;
        }
        const saved = localStorage.getItem('smartindia_auth_user');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed && parsed.email && parsed.role) {
            setCurrentUser(parsed);
            setCurrentRole(parsed.role as UserRole);
            setIsAuthenticated(true);
            if (parsed.role === 'Client') {
              setActiveTab('client-portal');
            }
          }
        }
      } catch {
        // fallback if offline
      }
    };
    verifySession();
  }, []);

  const login = (userData: any) => {
    const userObj: User = {
      id: userData.id || `usr_${Date.now()}`,
      name: userData.name || 'User',
      email: userData.email,
      role: (userData.role || 'Super Admin') as UserRole,
      avatar: userData.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=face',
      department: userData.department || 'Operations',
      designation: userData.designation || userData.role || 'Team Member'
    };
    setCurrentUser(userObj);
    setCurrentRole(userObj.role);
    setIsAuthenticated(true);
    if (userObj.role === 'Client') {
      setActiveTab('client-portal');
    } else {
      setActiveTab('dashboard');
    }
    try {
      localStorage.setItem('smartindia_auth_user', JSON.stringify(userObj));
    } catch (e) {}
    showToast(`Welcome back, ${userObj.name}! Signed in as ${userObj.role}`);
  };

  const logout = () => {
    setIsAuthenticated(false);
    try {
      localStorage.removeItem('smartindia_auth_user');
    } catch (e) {}
    fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    showToast('Logged out of CRM workspace');
  };

  const addAudit = (action: AuditLog['action'], entity: AuditLog['entity'], details: string) => {
    const newLog: AuditLog = {
      id: `log_${Date.now()}`,
      timestamp: new Date().toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'medium' }),
      user: currentUser.name,
      userAvatar: currentUser.avatar,
      action,
      entity,
      details,
      ipAddress: 'web-session'
    };
    setAuditLogs((prev) => [newLog, ...prev]);
  };

  // Synchronize live data from PostgreSQL backend API routes once authenticated
  useEffect(() => {
    if (!isAuthenticated) return;
    const fetchLiveCrmData = async () => {
      try {
        const [
          leadsRes,
          projectsRes,
          clientsRes,
          metaRes,
          chatRes,
          employeesRes,
          attendanceRes,
          leavesRes,
          invoicesRes,
          quotationsRes,
          auditRes,
          notifRes
        ] = await Promise.allSettled([
          fetch('/api/leads').then((r) => r.json()),
          fetch('/api/projects').then((r) => r.json()),
          fetch('/api/clients').then((r) => r.json()),
          fetch('/api/meta').then((r) => r.json()),
          fetch('/api/chat').then((r) => r.json()),
          fetch('/api/hr/employees').then((r) => r.json()),
          fetch('/api/hr/attendance').then((r) => r.json()),
          fetch('/api/hr/leaves').then((r) => r.json()),
          fetch('/api/finance/invoices').then((r) => r.json()),
          fetch('/api/finance/quotations').then((r) => r.json()),
          fetch('/api/audit-logs').then((r) => r.json()),
          fetch('/api/notifications').then((r) => r.json())
        ]);

        if (leadsRes.status === 'fulfilled' && leadsRes.value?.success && leadsRes.value.data?.length) {
          setLeads(leadsRes.value.data);
        }
        if (projectsRes.status === 'fulfilled' && projectsRes.value?.success && projectsRes.value.data?.length) {
          setProjects(projectsRes.value.data);
          setSelectedProjectId(projectsRes.value.data[0]?.id || INITIAL_PROJECTS[0].id);
        }
        if (clientsRes.status === 'fulfilled' && clientsRes.value?.success && clientsRes.value.data?.length) {
          setClients(clientsRes.value.data);
        }
        if (metaRes.status === 'fulfilled' && metaRes.value?.success && metaRes.value.data?.campaigns?.length) {
          setCampaigns(metaRes.value.data.campaigns);
        }
        if (metaRes.status === 'fulfilled' && metaRes.value?.success && metaRes.value.data?.webhookLogs?.length) {
          setWebhookLogs(metaRes.value.data.webhookLogs);
        }
        if (chatRes.status === 'fulfilled' && chatRes.value?.success && chatRes.value.data?.messages?.length) {
          setChatMessages(chatRes.value.data.messages);
        } else if (chatRes.status === 'fulfilled' && chatRes.value?.success && Array.isArray(chatRes.value.data) && chatRes.value.data.length) {
          setChatMessages(chatRes.value.data);
        }
        if (employeesRes.status === 'fulfilled' && employeesRes.value?.success && employeesRes.value.data?.length) {
          setEmployees(employeesRes.value.data);
        }
        if (attendanceRes.status === 'fulfilled' && attendanceRes.value?.success && attendanceRes.value.data?.length) {
          setAttendance(attendanceRes.value.data);
        }
        if (leavesRes.status === 'fulfilled' && leavesRes.value?.success && leavesRes.value.data?.length) {
          setLeaveRequests(leavesRes.value.data);
        }
        if (invoicesRes.status === 'fulfilled' && invoicesRes.value?.success && invoicesRes.value.data?.length) {
          setInvoices(invoicesRes.value.data);
        }
        if (quotationsRes.status === 'fulfilled' && quotationsRes.value?.success && quotationsRes.value.data?.length) {
          setQuotations(quotationsRes.value.data);
        }
        if (auditRes.status === 'fulfilled' && auditRes.value?.success && auditRes.value.data?.length) {
          setAuditLogs(auditRes.value.data);
        }
        if (notifRes.status === 'fulfilled' && notifRes.value?.success && notifRes.value.data?.length) {
          setNotifications(notifRes.value.data);
        }
      } catch (err) {
        console.warn('Initial live API sync notice (using seed fallback):', err);
      }
    };

    fetchLiveCrmData();
  }, [isAuthenticated]);

  // Move Lead Stage
  const moveLeadStage = (leadId: string, newStage: LeadStage) => {
    setLeads((prev) =>
      prev.map((lead) => {
        if (lead.id === leadId) {
          if (newStage === 'Won') {
            confetti({
              particleCount: 80,
              spread: 70,
              origin: { y: 0.6 }
            });
          }
          return { ...lead, stage: newStage };
        }
        return lead;
      })
    );
    const lead = leads.find((l) => l.id === leadId);
    if (lead) {
      addAudit('STATUS_CHANGE', 'Lead', `Moved "${lead.name}" (${lead.company}) to stage: ${newStage}`);
      showToast(`Lead moved to "${newStage}"`);
    }

    // Persist to live PostgreSQL API
    fetch(`/api/leads/${leadId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stage: newStage })
    }).catch((err) => console.error('Failed to sync lead stage with API:', err));
  };

  // Add Call Note
  const addCallNote = (leadId: string, content: string) => {
    const newNote = {
      id: `note_${Date.now()}`,
      author: currentUser.name,
      timestamp: 'Just now',
      content
    };
    setLeads((prev) =>
      prev.map((lead) => {
        if (lead.id === leadId) {
          return {
            ...lead,
            lastFollowUp: 'Just now',
            callNotes: [newNote, ...lead.callNotes]
          };
        }
        return lead;
      })
    );
    addAudit('UPDATE', 'Lead', `Logged call notes for lead ID ${leadId}`);
    showToast('Call note recorded');

    // Persist to live PostgreSQL API
    fetch(`/api/leads/${leadId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ callNote: content })
    }).catch((err) => console.error('Failed to sync call note with API:', err));
  };

  // Zero-Re-Entry Lead Conversion
  const convertLeadToProject = (leadId: string) => {
    const lead = leads.find((l) => l.id === leadId);
    if (!lead) return;

    // Trigger fireworks confetti
    confetti({
      particleCount: 120,
      spread: 90,
      origin: { y: 0.5 },
      colors: ['#4f46e5', '#06b6d4', '#10b981', '#f59e0b']
    });

    const newProjectId = `proj_${Date.now().toString().slice(-4)}`;
    const newProject: Project = {
      id: newProjectId,
      title: `${lead.company} Delivery Engine`,
      clientName: lead.name,
      clientCompany: lead.company,
      clientEmail: lead.email,
      clientPhone: lead.phone,
      techStack: ['Next.js 14', 'PostgreSQL', 'Socket.io', 'Tailwind'],
      budget: lead.dealValue,
      invoicedAmount: 0,
      paidAmount: 0,
      health: 'On Track',
      status: 'Active',
      progress: 5,
      startDate: new Date().toISOString().split('T')[0],
      targetDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      scopeSummary: lead.requirements,
      convertedFromLeadId: lead.id,
      milestones: [
        {
          id: `m_${Date.now()}_1`,
          title: 'Milestone 1: Kickoff & Technical Architecture Blueprint',
          amount: Math.round(lead.dealValue * 0.4),
          status: 'In Progress',
          dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          completionPercent: 20
        },
        {
          id: `m_${Date.now()}_2`,
          title: 'Milestone 2: Functional Core & API Endpoints',
          amount: Math.round(lead.dealValue * 0.4),
          status: 'Pending',
          dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          completionPercent: 0
        },
        {
          id: `m_${Date.now()}_3`,
          title: 'Milestone 3: UAT, Final Signoff & Production Deploy',
          amount: Math.round(lead.dealValue * 0.2),
          status: 'Pending',
          dueDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          completionPercent: 0
        }
      ],
      tasks: [
        {
          id: `task_${Date.now()}_1`,
          projectId: newProjectId,
          title: 'Review baseline scope requirements with client tech point-of-contact',
          assignedTo: 'Amitav Ghosh',
          assignedAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
          priority: 'High',
          status: 'In Progress',
          deadline: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          estimatedHours: 8,
          actualHours: 2
        },
        {
          id: `task_${Date.now()}_2`,
          projectId: newProjectId,
          title: 'Initialize repository, schema migrations and CI/CD Coolify pipeline',
          assignedTo: 'Sameer Sheikh',
          assignedAvatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80',
          priority: 'Urgent',
          status: 'Pending',
          deadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          estimatedHours: 12,
          actualHours: 0
        }
      ]
    };

    setProjects((prev) => [newProject, ...prev]);
    const newClient: ClientAccount = {
      id: `cli_${Date.now().toString().slice(-4)}`,
      companyName: lead.company,
      clientSpoc: lead.name,
      email: lead.email,
      phone: lead.phone,
      gstin: '27AAACS1429B1Z8',
      address: 'Registered Headquarters, Maharashtra, India',
      industry: 'Enterprise Technology',
      portalAccessEnabled: true,
      portalLoginUsername: `client.${lead.company.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
      onboardedDate: new Date().toISOString().split('T')[0],
      accountManager: lead.assignedTo || 'Ananya Roy',
      totalContractValue: lead.dealValue,
      activeProjectsCount: 1,
      status: 'Active'
    };
    setClients((prev) => [newClient, ...prev]);
    setLeads((prev) =>
      prev.map((l) => (l.id === leadId ? { ...l, stage: 'Won', isConverted: true } : l))
    );
    setSelectedProjectId(newProjectId);

    addAudit('CONVERT', 'Project', `Converted Won lead "${lead.name}" (${lead.company}) into active Project: ${newProject.title}`);
    showToast(`✓ Zero-Re-entry: Created Project "${newProject.title}" for ₹${lead.dealValue.toLocaleString('en-IN')}`);

    // Persist to live PostgreSQL API
    fetch(`/api/leads/${leadId}/convert`, { method: 'POST' })
      .then((r) => r.json())
      .then((res) => {
        if (res.success && res.data) {
          if (res.data.project) {
            setProjects((prev) => [res.data.project, ...prev.filter((p) => p.id !== res.data.project.id && p.id !== newProjectId)]);
            setSelectedProjectId(res.data.project.id);
          }
          if (res.data.client) {
            setClients((prev) => [res.data.client, ...prev.filter((c) => c.id !== res.data.client.id && c.id !== newClient.id)]);
          }
          if (res.data.invoice) {
            setInvoices((prev) => [res.data.invoice, ...prev.filter((i) => i.id !== res.data.invoice.id)]);
          }
        }
      })
      .catch((err) => console.error('Failed to convert lead via API:', err));
    
    // Smooth auto-navigate to projects tab
    setTimeout(() => {
      setActiveTab('projects');
    }, 800);
  };

  const addNewLead = (leadData: Omit<Lead, 'id' | 'createdAt' | 'callNotes'>) => {
    const newLead: Lead = {
      ...leadData,
      id: `lead_${Date.now()}`,
      createdAt: 'Just now',
      callNotes: []
    };
    setLeads((prev) => [newLead, ...prev]);
    addAudit('CREATE', 'Lead', `Created new lead "${newLead.name}" (${newLead.company})`);
    showToast(`Lead created: ${newLead.company}`);

    fetch('/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(leadData)
    })
      .then((r) => r.json())
      .then((res) => {
        if (res.success && res.data) {
          setLeads((prev) => [res.data, ...prev.filter((l) => l.id !== newLead.id)]);
        }
      })
      .catch((err) => console.error('Failed to create lead via API:', err));
  };

  // Update Lead Details
  const updateLead = (leadId: string, updates: Partial<Lead>) => {
    setLeads((prev) => prev.map((l) => (l.id === leadId ? { ...l, ...updates } : l)));
    addAudit('UPDATE', 'Lead', `Updated details for lead ID ${leadId}`);
    showToast('Lead details updated successfully');

    fetch(`/api/leads/${leadId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates)
    }).catch((err) => console.error('Failed to update lead via API:', err));
  };

  // Mark Lead as Lost
  const markLeadLost = (leadId: string, reason: string) => {
    setLeads((prev) =>
      prev.map((l) => {
        if (l.id === leadId) {
          const lostNote = {
            id: `note_${Date.now()}`,
            author: currentUser.name,
            timestamp: 'Just now',
            content: `Marked as Lost. Reason: ${reason}`
          };
          return {
            ...l,
            stage: 'Lost' as LeadStage,
            callNotes: [lostNote, ...l.callNotes]
          };
        }
        return l;
      })
    );
    addAudit('STATUS_CHANGE', 'Lead', `Marked lead ID ${leadId} as Lost: ${reason}`);
    showToast(`Lead marked as Lost: ${reason}`);

    fetch(`/api/leads/${leadId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stage: 'Lost', callNote: `Marked as Lost. Reason: ${reason}` })
    }).catch((err) => console.error('Failed to mark lead lost via API:', err));
  };

  // Assign Lead to Sales Representative
  const assignLead = (leadId: string, repName: string, repAvatar?: string) => {
    setLeads((prev) =>
      prev.map((l) => {
        if (l.id === leadId) {
          return {
            ...l,
            assignedTo: repName,
            assignedAvatar:
              repAvatar ||
              l.assignedAvatar ||
              'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
          };
        }
        return l;
      })
    );
    setNotifications((prev) =>
      prev.filter((n) => !(n.title.toLowerCase().includes('unassigned') && n.description.includes(leadId)))
    );
    addAudit('UPDATE', 'Lead', `Assigned lead ID ${leadId} to ${repName}`);
    showToast(`Lead assigned to ${repName}`);

    fetch(`/api/leads/${leadId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ assignedToName: repName, assignedAvatar: repAvatar })
    }).catch((err) => console.error('Failed to assign lead via API:', err));
  };

  // Reconnect Meta OAuth Token
  const reconnectMetaToken = () => {
    setMetaTokenDays(60);
    addAudit('UPDATE', 'Meta Webhook', 'Re-authenticated Meta Graph API OAuth token (valid for 60 days)');
    setNotifications((prev) => prev.filter((n) => n.id !== 'notif_01'));
    showToast('✓ Meta Graph API re-authenticated! Token valid for 60 days.');
  };

  // Simulate Incoming Meta Webhook Lead
  const simulateIncomingLead = () => {
    const mockCompanies = [
      { name: 'Kunal Singhal', company: 'Bharat Biotech Logistics', budget: 520000, req: 'Cold storage vaccine temperature tracking & IoT telematics portal' },
      { name: 'Meera Chidambaram', company: 'Chennai Silk Crafts D2C', budget: 380000, req: 'WhatsApp digital catalog ordering and automated logistics tracking' },
      { name: 'Vikram Rajput', company: 'AeroSpace Precision Tooling', budget: 750000, req: 'Supplier vendor portal with CNC file drawing approval workflow' }
    ];
    const pick = mockCompanies[Math.floor(Math.random() * mockCompanies.length)];
    const leadId = `lead_meta_${Date.now().toString().slice(-4)}`;

    const newLead: Lead = {
      id: leadId,
      name: pick.name,
      company: pick.company,
      email: `${pick.name.toLowerCase().replace(' ', '.')}@${pick.company.toLowerCase().replace(/\s+/g, '')}.in`,
      phone: `+91 98${Math.floor(10000000 + Math.random() * 90000000)}`,
      source: 'Meta Ads',
      campaignName: 'Meta Lead Gen - Enterprise B2B Q4',
      requirements: pick.req,
      dealValue: pick.budget,
      stage: 'New Lead',
      assignedTo: 'Ananya Roy',
      assignedAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
      createdAt: 'Just now',
      callNotes: []
    };

    const newWebhookLog: WebhookLog = {
      id: `wh_${Date.now()}`,
      timestamp: new Date().toLocaleTimeString('en-IN'),
      source: 'Meta Graph API v19.0',
      event: 'leadgen_lead_created',
      status: 'SUCCESS',
      payloadSummary: `Live Ingestion: ${pick.name} (${pick.company}) via Meta Lead Form #482910`,
      rawPayload: {
        leadgen_id: Date.now().toString(),
        form_id: '482910',
        page_name: 'SMARTINDIA Official',
        field_data: [
          { name: 'full_name', values: [pick.name] },
          { name: 'company_name', values: [pick.company] },
          { name: 'estimated_budget', values: [`₹${pick.budget}`] },
          { name: 'service_required', values: [pick.req] }
        ]
      }
    };

    setLeads((prev) => [newLead, ...prev]);
    setWebhookLogs((prev) => [newWebhookLog, ...prev]);
    setCampaigns((prev) =>
      prev.map((c) =>
        c.id === 'camp_meta_01'
          ? { ...c, leads: c.leads + 1, spend: c.spend + 450, cpl: Math.round((c.spend + 450) / (c.leads + 1)) }
          : c
      )
    );

    addAudit('CREATE', 'Meta Webhook', `Webhook ingested lead: ${pick.name} (${pick.company})`);
    showToast(`⚡ Live Meta Lead Ingested: ${pick.company}`);

    fetch('/api/meta', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: pick.name,
        company: pick.company,
        dealValue: pick.budget,
        requirements: pick.req
      })
    })
      .then((r) => r.json())
      .then((res) => {
        if (res.success && res.data?.lead) {
          setLeads((prev) => [res.data.lead, ...prev.filter((l) => l.id !== leadId)]);
        }
      })
      .catch((err) => console.error('Failed to simulate meta lead via API:', err));
  };

  // Toggle Meta Campaign Status (ACTIVE / PAUSED)
  const toggleCampaignStatus = (campaignId: string) => {
    setCampaigns((prev) =>
      prev.map((c) => {
        if (c.id === campaignId) {
          const newStatus = c.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE';
          addAudit('STATUS_CHANGE', 'Meta Webhook', `Changed campaign "${c.name}" status to ${newStatus}`);
          showToast(`Campaign "${c.name}" is now ${newStatus}`);
          return { ...c, status: newStatus };
        }
        return c;
      })
    );
  };

  // Add Field Mapping
  const addFieldMapping = (mapping: FieldMapping) => {
    setFieldMappings((prev) => [...prev.filter((m) => m.metaField !== mapping.metaField), mapping]);
    addAudit('CREATE', 'Meta Webhook', `Added field mapping: ${mapping.metaField} -> ${mapping.crmField}`);
    showToast(`Mapping added: ${mapping.metaField} → ${mapping.crmField}`);
  };

  // Remove Field Mapping
  const removeFieldMapping = (metaField: string) => {
    setFieldMappings((prev) => prev.filter((m) => m.metaField !== metaField));
    addAudit('UPDATE', 'Meta Webhook', `Removed field mapping for: ${metaField}`);
    showToast(`Field mapping removed for ${metaField}`);
  };

  // Update Project Health
  const updateProjectHealth = (projectId: string, health: ProjectHealth) => {
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id === projectId) {
          addAudit('STATUS_CHANGE', 'Project', `Updated health for "${p.title}" to ${health}`);
          showToast(`Project health set to "${health}"`);
          return { ...p, health };
        }
        return p;
      })
    );

    fetch(`/api/projects/${projectId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ health })
    }).catch((err) => console.error('Failed to update project health via API:', err));
  };

  // Add Milestone
  const addMilestone = (projectId: string, milestone: Omit<Milestone, 'id'>) => {
    const newMilestone: Milestone = {
      ...milestone,
      id: `m_${Date.now()}`
    };
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id === projectId) {
          const updatedMilestones = [...p.milestones, newMilestone];
          return { ...p, milestones: updatedMilestones };
        }
        return p;
      })
    );
    addAudit('CREATE', 'Project', `Added milestone: "${newMilestone.title}"`);
    showToast(`Milestone "${newMilestone.title}" added`);

    fetch(`/api/projects/${projectId}/milestones`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(milestone)
    }).catch((err) => console.error('Failed to add milestone via API:', err));
  };

  // Update Milestone Status
  const updateMilestoneStatus = (projectId: string, milestoneId: string, status: Milestone['status']) => {
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id === projectId) {
          const updatedMilestones = p.milestones.map((m) => {
            if (m.id === milestoneId) {
              const comp = status === 'Paid' ? 100 : status === 'Delivered' ? 90 : status === 'In Progress' ? 50 : 0;
              return { ...m, status, completionPercent: comp };
            }
            return m;
          });
          const totalComp = updatedMilestones.reduce((acc, m) => acc + m.completionPercent, 0);
          const avgProgress = Math.round(totalComp / updatedMilestones.length);
          return { ...p, milestones: updatedMilestones, progress: avgProgress };
        }
        return p;
      })
    );
    addAudit('STATUS_CHANGE', 'Project', `Updated milestone status to ${status}`);
    showToast(`Milestone status updated to "${status}"`);
    if (status === 'Delivered' || status === 'Paid') {
      confetti({ particleCount: 50, spread: 50 });
    }

    fetch(`/api/projects/${projectId}/milestones/${milestoneId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    }).catch((err) => console.error('Failed to update milestone status via API:', err));
  };

  // Log Task Hours
  const logTaskHours = (projectId: string, taskId: string, hours: number) => {
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id === projectId) {
          const updatedTasks = p.tasks.map((t) => {
            if (t.id === taskId) {
              const newActual = (t.actualHours || 0) + hours;
              return { ...t, actualHours: newActual };
            }
            return t;
          });
          return { ...p, tasks: updatedTasks };
        }
        return p;
      })
    );
    addAudit('UPDATE', 'Task', `Logged ${hours}h for task ID ${taskId}`);
    showToast(`Logged ${hours} hours successfully`);

    fetch(`/api/projects/${projectId}/tasks/${taskId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ incrementHours: hours })
    }).catch((err) => console.error('Failed to log task hours via API:', err));
  };

  // Update Task Status
  const updateTaskStatus = (projectId: string, taskId: string, newStatus: ProjectTask['status']) => {
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id === projectId) {
          const updatedTasks = p.tasks.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t));
          const completedCount = updatedTasks.filter((t) => t.status === 'Completed').length;
          const progress = updatedTasks.length ? Math.round((completedCount / updatedTasks.length) * 100) : p.progress;
          return { ...p, tasks: updatedTasks, progress };
        }
        return p;
      })
    );
    addAudit('STATUS_CHANGE', 'Task', `Task updated to ${newStatus}`);
    showToast(`Task status updated to "${newStatus}"`);

    fetch(`/api/projects/${projectId}/tasks/${taskId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus })
    }).catch((err) => console.error('Failed to update task status via API:', err));
  };

  // Add Task
  const addTask = (projectId: string, taskData: Omit<ProjectTask, 'id' | 'projectId'>) => {
    const newTask: ProjectTask = {
      ...taskData,
      id: `task_${Date.now()}`,
      projectId
    };
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id === projectId) {
          const updatedTasks = [...p.tasks, newTask];
          return { ...p, tasks: updatedTasks };
        }
        return p;
      })
    );
    addAudit('CREATE', 'Task', `Created task: ${newTask.title}`);
    showToast('Task added to project');

    fetch(`/api/projects/${projectId}/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(taskData)
    }).catch((err) => console.error('Failed to add task via API:', err));
  };

  // Mark Project Completed (Automated Closure Flow)
  const markProjectCompleted = (projectId: string) => {
    const project = projects.find((p) => p.id === projectId);
    if (!project) return;

    const remainingBalance = project.budget - project.paidAmount;

    if (remainingBalance > 0) {
      // Auto-generate Final Tax Invoice
      const newInvoiceNumber = `SMART/2026-27/${(invoices.length + 42).toString().padStart(3, '0')}`;
      const subtotal = Math.round(remainingBalance / 1.18);
      const gstAmount = remainingBalance - subtotal;

      const finalInvoice: Invoice = {
        id: `inv_auto_${Date.now()}`,
        invoiceNumber: newInvoiceNumber,
        projectId: project.id,
        clientName: project.clientName,
        clientCompany: project.clientCompany,
        clientGst: '27AAACS1429B1Z8',
        clientAddress: 'Client Headquarters, India',
        date: new Date().toISOString().split('T')[0],
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        billingType: 'Final Completion',
        items: [
          {
            id: `li_final_${Date.now()}`,
            description: `Final Project Completion & Signoff Settlement: ${project.title}`,
            hsnSac: '998314',
            quantity: 1,
            unitPrice: subtotal,
            amount: subtotal
          }
        ],
        subtotal,
        discountAmount: 0,
        gstType: 'CGST_SGST',
        gstRate: 18,
        gstAmount,
        total: remainingBalance,
        amountPaid: 0,
        balanceDue: remainingBalance,
        status: 'Sent',
        whatsappReminderCount: 1,
        paymentHistory: []
      };

      setInvoices((prev) => [finalInvoice, ...prev]);
      setProjects((prev) =>
        prev.map((p) =>
          p.id === projectId
            ? { ...p, status: 'Review', invoicedAmount: p.budget, progress: 100 }
            : p
        )
      );

      addAudit('CREATE', 'Invoice', `Automated Project Closure: Generated Final Tax Invoice ${newInvoiceNumber} for ₹${remainingBalance.toLocaleString('en-IN')}`);
      showToast(`⚡ Project Completion: Generated Final Tax Invoice ${newInvoiceNumber} (Balance ₹${remainingBalance.toLocaleString('en-IN')}). WhatsApp payment reminder dispatched.`);
    } else {
      // Completed in full!
      confetti({
        particleCount: 150,
        spread: 100,
        origin: { y: 0.4 }
      });
      setProjects((prev) =>
        prev.map((p) => (p.id === projectId ? { ...p, status: 'Completed', progress: 100 } : p))
      );
      addAudit('STATUS_CHANGE', 'Project', `Marked project "${project.title}" as Fully Completed. All balances settled.`);
      showToast(`🎉 Project "${project.title}" completed! Certificate of Completion issued.`);
    }

    fetch(`/api/projects/${projectId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'Completed' })
    })
      .then((r) => r.json())
      .then((res) => {
        if (res.success && res.data?.invoice) {
          setInvoices((prev) => [res.data.invoice, ...prev.filter((i) => i.id !== res.data.invoice.id)]);
        }
      })
      .catch((err) => console.error('Failed to mark project completed via API:', err));
  };

  // Dedicated Client Onboarding Workflow
  const onboardClient = (
    clientData: Omit<ClientAccount, 'id' | 'onboardedDate'>, 
    projectScope?: { title?: string; techStack?: string[]; initialAdvancePercent?: number }
  ) => {
    const newClientId = `cli_${Date.now().toString().slice(-4)}`;
    const today = new Date().toISOString().split('T')[0];
    
    const newClient: ClientAccount = {
      ...clientData,
      id: newClientId,
      onboardedDate: today,
      portalAccessEnabled: true,
      portalLoginUsername: clientData.portalLoginUsername || `client.${clientData.companyName.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
      activeProjectsCount: 1,
      status: 'Active'
    };

    setClients((prev) => [newClient, ...prev]);

    // Automatically create Kickoff Project
    const newProjectId = `proj_${Date.now().toString().slice(-4)}`;
    const advancePercent = projectScope?.initialAdvancePercent || 40;
    const advanceAmount = Math.round((clientData.totalContractValue * advancePercent) / 100);

    const newProject: Project = {
      id: newProjectId,
      title: projectScope?.title || `${clientData.companyName} Core Implementation`,
      clientName: clientData.clientSpoc,
      clientCompany: clientData.companyName,
      clientEmail: clientData.email,
      clientPhone: clientData.phone,
      techStack: projectScope?.techStack && projectScope.techStack.length ? projectScope.techStack : ['Next.js 14', 'PostgreSQL', 'Socket.io', 'Tailwind'],
      budget: clientData.totalContractValue,
      invoicedAmount: advanceAmount,
      paidAmount: 0,
      health: 'On Track',
      status: 'Active',
      progress: 0,
      startDate: today,
      targetDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      scopeSummary: `Official enterprise project kickoff for ${clientData.companyName}. Handled by Account Manager: ${clientData.accountManager}.`,
      milestones: [
        {
          id: `m_${Date.now()}_1`,
          title: 'Milestone 1: Kickoff, Legal Retainer & Architecture Blueprint',
          amount: advanceAmount,
          status: 'In Progress',
          dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          completionPercent: 15
        },
        {
          id: `m_${Date.now()}_2`,
          title: 'Milestone 2: Functional Core & Integration Testing',
          amount: Math.round(clientData.totalContractValue * 0.4),
          status: 'Pending',
          dueDate: new Date(Date.now() + 28 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          completionPercent: 0
        },
        {
          id: `m_${Date.now()}_3`,
          title: 'Milestone 3: Final Acceptance, UAT & Production Launch',
          amount: clientData.totalContractValue - advanceAmount - Math.round(clientData.totalContractValue * 0.4),
          status: 'Pending',
          dueDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          completionPercent: 0
        }
      ],
      tasks: [
        {
          id: `task_${Date.now()}_1`,
          projectId: newProjectId,
          title: 'Client technical onboarding session & S3 vault document ingestion',
          assignedTo: 'Amitav Ghosh',
          assignedAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
          priority: 'Urgent',
          status: 'In Progress',
          deadline: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          estimatedHours: 6,
          actualHours: 1
        }
      ]
    };

    setProjects((prev) => [newProject, ...prev]);
    setSelectedProjectId(newProjectId);

    // Automatically generate Advance Tax Invoice
    const gstRate = 18;
    const gstAmount = Math.round(advanceAmount * (gstRate / 100));
    const totalWithGst = advanceAmount + gstAmount;
    const invCount = invoices.length + 1;
    const newInvoice: Invoice = {
      id: `inv_${Date.now().toString().slice(-4)}`,
      invoiceNumber: `INV-2026-${String(invCount).padStart(3, '0')}`,
      projectId: newProjectId,
      clientName: clientData.clientSpoc,
      clientCompany: clientData.companyName,
      clientGst: clientData.gstin,
      clientAddress: clientData.address,
      date: today,
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      billingType: 'Advance Billing',
      items: [
        {
          id: `item_${Date.now()}`,
          description: `Advance Retainer (${advancePercent}%) - ${projectScope?.title || clientData.companyName + ' Implementation'}`,
          hsnSac: '998314',
          quantity: 1,
          unitPrice: advanceAmount,
          amount: advanceAmount
        }
      ],
      subtotal: advanceAmount,
      discountAmount: 0,
      gstType: 'CGST_SGST',
      gstRate: 18,
      gstAmount: gstAmount,
      total: totalWithGst,
      amountPaid: 0,
      balanceDue: totalWithGst,
      status: 'Sent',
      paymentHistory: [],
      whatsappReminderCount: 0
    };

    setInvoices((prev) => [newInvoice, ...prev]);

    // Emit Audit Log
    addAudit('CREATE', 'Project', `Onboarded new client: ${clientData.companyName}. Created kickoff project and advance tax invoice ${newInvoice.invoiceNumber} (₹${totalWithGst.toLocaleString('en-IN')}).`);

    showToast(`✓ Client ${clientData.companyName} onboarded. Project & Advance Invoice generated.`);

    fetch('/api/clients', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...clientData, projectScope })
    })
      .then((r) => r.json())
      .then((res) => {
        if (res.success && res.data) {
          if (res.data.client) {
            setClients((prev) => [res.data.client, ...prev.filter((c) => c.id !== res.data.client.id && c.id !== newClientId)]);
          }
          if (res.data.project) {
            setProjects((prev) => [res.data.project, ...prev.filter((p) => p.id !== res.data.project.id && p.id !== newProjectId)]);
            setSelectedProjectId(res.data.project.id);
          }
          if (res.data.invoice) {
            setInvoices((prev) => [res.data.invoice, ...prev.filter((i) => i.id !== res.data.invoice.id)]);
          }
        }
      })
      .catch((err) => console.error('Failed to onboard client via API:', err));
  };

  const approveClientMilestone = (projectId: string, milestoneId: string) => {
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id !== projectId) return p;
        const updatedMilestones = p.milestones.map((m) =>
          m.id === milestoneId ? { ...m, status: 'Delivered' as const, completionPercent: 100 } : m
        );
        const deliveredCount = updatedMilestones.filter((m) => m.status === 'Delivered' || m.status === 'Paid').length;
        const newProgress = Math.round((deliveredCount / updatedMilestones.length) * 100);
        return {
          ...p,
          progress: Math.max(p.progress, newProgress),
          milestones: updatedMilestones
        };
      })
    );

    addAudit('STATUS_CHANGE', 'Project', `Client portal: Deliverable milestone approved for project ID: ${projectId}`);
    showToast('✓ Deliverable signed off by client. Status updated to Delivered.');

    fetch(`/api/projects/${projectId}/milestones/${milestoneId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'Delivered' })
    }).catch((err) => console.error('Failed to approve client milestone via API:', err));
  };

  // Send Chat Message
  const sendMessage = (
    channel: 'internal' | 'client',
    content: string,
    projectId?: string,
    attachment?: ChatMessage['attachment']
  ) => {
    const targetProjId = projectId || selectedProjectId;
    const newMsg: ChatMessage = {
      id: `msg_${Date.now()}`,
      channel,
      projectId: targetProjId,
      senderName: currentUser.name,
      senderAvatar: currentUser.avatar,
      senderRole: currentRole,
      content,
      timestamp: 'Just now',
      attachment
    };
    setChatMessages((prev) => [...prev, newMsg]);

    fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        channel,
        content,
        projectId: targetProjId,
        attachment
      })
    }).catch((err) => console.error('Failed to send message via API:', err));

    // Simulated auto-reply after 700ms
    setTimeout(() => {
      const isClient = channel === 'client';
      const autoReply: ChatMessage = {
        id: `msg_reply_${Date.now()}`,
        channel,
        projectId: targetProjId,
        senderName: isClient ? 'Rajesh Verma (VP Engineering)' : 'Pooja Hegde (Tech Lead)',
        senderAvatar: isClient
          ? 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80'
          : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        senderRole: isClient ? 'Client Stakeholder' : 'Tech Lead',
        content: isClient
          ? 'Acknowledged! The technical team has noted this and will review in our next sprint checkpoint.'
          : 'Understood. Reviewing with QA and pushing the latest release branch to the Coolify cluster.',
        timestamp: 'Just now'
      };
      setChatMessages((prev) => [...prev, autoReply]);
    }, 700);
  };

  // Toggle HR Check-In
  const toggleCheckIn = () => {
    const todayStr = new Date().toISOString().split('T')[0];
    if (todayCheckedIn) {
      setTodayCheckedIn(false);
      setAttendance((prev) =>
        prev.map((a) =>
          a.employeeId === currentUser.id || a.employeeName === currentUser.name
            ? { ...a, checkOut: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) }
            : a
        )
      );
      showToast('Checked out successfully. Today\'s working hours recorded.');
      addAudit('STATUS_CHANGE', 'Attendance', `User ${currentUser.name} checked out`);
    } else {
      setTodayCheckedIn(true);
      setAttendance((prev) => {
        const existingIdx = prev.findIndex((a) => a.employeeId === currentUser.id || a.employeeName === currentUser.name);
        if (existingIdx >= 0) {
          const updated = [...prev];
          updated[existingIdx] = {
            ...updated[existingIdx],
            checkIn: updated[existingIdx].checkIn || '09:05 AM',
            checkOut: undefined
          };
          return updated;
        } else {
          const newRecord: AttendanceRecord = {
            id: `att_${Date.now()}`,
            employeeId: currentUser.id,
            employeeName: currentUser.name,
            date: todayStr,
            checkIn: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
            workingHours: 6.2,
            ipAddress: '103.21.124.89 (Office Static IP)',
            exception: 'On Time'
          };
          return [newRecord, ...prev];
        }
      });
      showToast('✓ Checked in successfully for today! Have a productive day.');
      addAudit('STATUS_CHANGE', 'Attendance', `User ${currentUser.name} checked in`);
    }

    fetch('/api/hr/attendance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ipAddress: '103.21.124.89' })
    }).catch((err) => console.error('Failed to sync attendance via API:', err));
  };

  // Approve Leave & Deduct Quota
  const approveLeave = (leaveId: string) => {
    const targetLeave = leaveRequests.find((l) => l.id === leaveId);
    if (!targetLeave) return;

    setLeaveRequests((prev) =>
      prev.map((l) => (l.id === leaveId ? { ...l, status: 'Approved', managerComment: 'Approved by Manager' } : l))
    );

    // Deduct leave quota from employee ledger
    setEmployees((prev) =>
      prev.map((emp) => {
        if (emp.id === targetLeave.employeeId || emp.name === targetLeave.employeeName) {
          const updatedLeaves = { ...emp.leaves };
          if (targetLeave.type === 'Casual Leave') {
            updatedLeaves.casualRemaining = Math.max(0, updatedLeaves.casualRemaining - targetLeave.days);
          } else if (targetLeave.type === 'Sick Leave') {
            updatedLeaves.sickRemaining = Math.max(0, updatedLeaves.sickRemaining - targetLeave.days);
          } else if (targetLeave.type === 'Earned Leave') {
            updatedLeaves.earnedRemaining = Math.max(0, updatedLeaves.earnedRemaining - targetLeave.days);
          }
          return { ...emp, leaves: updatedLeaves };
        }
        return emp;
      })
    );

    addAudit('STATUS_CHANGE', 'Leave', `Approved leave request for ${targetLeave.employeeName} (${targetLeave.days} days ${targetLeave.type})`);
    showToast(`Leave approved for ${targetLeave.employeeName}. Leave balance updated.`);

    fetch('/api/hr/leaves', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ leaveId, status: 'Approved' })
    }).catch((err) => console.error('Failed to approve leave via API:', err));
  };

  // Reject Leave
  const rejectLeave = (leaveId: string, comment?: string) => {
    setLeaveRequests((prev) =>
      prev.map((l) => (l.id === leaveId ? { ...l, status: 'Rejected', managerComment: comment || 'Declined due to project deliverables' } : l))
    );
    addAudit('STATUS_CHANGE', 'Leave', `Rejected leave request ID ${leaveId}`);
    showToast('Leave request rejected');

    fetch('/api/hr/leaves', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ leaveId, status: 'Rejected', managerComment: comment })
    }).catch((err) => console.error('Failed to reject leave via API:', err));
  };

  // Submit Leave
  const submitLeave = (requestData: Omit<LeaveRequest, 'id' | 'appliedOn' | 'status'>) => {
    const newLeave: LeaveRequest = {
      ...requestData,
      id: `lv_${Date.now()}`,
      appliedOn: new Date().toISOString().split('T')[0],
      status: 'Pending'
    };
    setLeaveRequests((prev) => [newLeave, ...prev]);
    addAudit('CREATE', 'Leave', `Submitted ${newLeave.type} for ${newLeave.days} days`);
    showToast('Leave application submitted for approval');

    fetch('/api/hr/leaves', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestData)
    }).catch((err) => console.error('Failed to submit leave via API:', err));
  };

  // Add Employee to Directory
  const addEmployee = (employeeData: Omit<Employee, 'id'>) => {
    const newEmp: Employee = {
      ...employeeData,
      id: `emp_${(employees.length + 1).toString().padStart(2, '0')}`
    };
    setEmployees((prev) => [...prev, newEmp]);
    addAudit('CREATE', 'Attendance', `Onboarded new staff: ${newEmp.name} (${newEmp.designation})`);
    showToast(`Staff member "${newEmp.name}" added to directory`);

    fetch('/api/hr/employees', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(employeeData)
    }).catch((err) => console.error('Failed to add employee via API:', err));
  };

  // Record Payment
  const recordPayment = (
    invoiceId: string,
    amount: number,
    method: PaymentRecord['method'],
    referenceNo: string
  ) => {
    const newPayment: PaymentRecord = {
      id: `pay_${Date.now()}`,
      invoiceId,
      amount,
      date: new Date().toISOString().split('T')[0],
      method,
      referenceNo,
      recordedBy: currentUser.name
    };

    setInvoices((prev) =>
      prev.map((inv) => {
        if (inv.id === invoiceId) {
          const newPaid = inv.amountPaid + amount;
          const newBalance = Math.max(0, inv.total - newPaid);
          const newStatus = newBalance === 0 ? 'Paid' : 'Partially Paid';
          return {
            ...inv,
            amountPaid: newPaid,
            balanceDue: newBalance,
            status: newStatus,
            paymentHistory: [newPayment, ...inv.paymentHistory]
          };
        }
        return inv;
      })
    );

    // Also update project paidAmount if linked
    const targetInvoice = invoices.find((i) => i.id === invoiceId);
    if (targetInvoice?.projectId) {
      setProjects((prev) =>
        prev.map((p) =>
          p.id === targetInvoice.projectId ? { ...p, paidAmount: p.paidAmount + amount } : p
        )
      );
    }

    addAudit('UPDATE', 'Invoice', `Recorded payment of ₹${amount.toLocaleString('en-IN')} (${method}) for Invoice ${targetInvoice?.invoiceNumber}`);
    showToast(`Payment of ₹${amount.toLocaleString('en-IN')} recorded successfully`);

    if (targetInvoice && targetInvoice.total - (targetInvoice.amountPaid + amount) <= 0) {
      confetti({ particleCount: 70, spread: 60 });
    }

    fetch(`/api/finance/invoices/${invoiceId}/payments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount, method, referenceNo })
    }).catch((err) => console.error('Failed to record payment via API:', err));
  };

  // Create Quotation
  const createQuotation = (quoteData: Omit<Quotation, 'id' | 'quotationNumber'>) => {
    const newQuotation: Quotation = {
      ...quoteData,
      id: `qt_${Date.now()}`,
      quotationNumber: `QT-2026-${(quotations.length + 95).toString().padStart(3, '0')}`
    };
    setQuotations((prev) => [newQuotation, ...prev]);
    addAudit('CREATE', 'Invoice', `Generated formal quotation: ${newQuotation.quotationNumber}`);
    showToast(`Quotation ${newQuotation.quotationNumber} generated`);

    fetch('/api/finance/quotations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(quoteData)
    }).catch((err) => console.error('Failed to create quotation via API:', err));
  };

  // Convert Quotation to Tax Invoice
  const convertQuotationToInvoice = (quotationId: string, billingType: BillingType) => {
    const quote = quotations.find((q) => q.id === quotationId);
    if (!quote) return;

    const newInvoiceNumber = `SMART/2026-27/${(invoices.length + 45).toString().padStart(3, '0')}`;
    const newInvoice: Invoice = {
      id: `inv_${Date.now()}`,
      invoiceNumber: newInvoiceNumber,
      quotationNumber: quote.quotationNumber,
      clientName: quote.clientName,
      clientCompany: quote.clientCompany,
      clientGst: '27AAACS1429B1Z8',
      clientAddress: 'Corporate Office, India',
      date: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      billingType,
      items: quote.items,
      subtotal: quote.subtotal,
      discountAmount: (quote.subtotal * quote.discountPercent) / 100,
      gstType: quote.gstType,
      gstRate: 18,
      gstAmount: quote.gstAmount,
      total: quote.total,
      amountPaid: 0,
      balanceDue: quote.total,
      status: 'Sent',
      whatsappReminderCount: 0,
      paymentHistory: []
    };

    setInvoices((prev) => [newInvoice, ...prev]);
    setQuotations((prev) =>
      prev.map((q) => (q.id === quotationId ? { ...q, status: 'Converted to Invoice' } : q))
    );

    addAudit('CREATE', 'Invoice', `Converted Quotation ${quote.quotationNumber} into formal Tax Invoice ${newInvoiceNumber}`);
    showToast(`Converted to Tax Invoice ${newInvoiceNumber}`);

    fetch(`/api/finance/quotations/${quotationId}/convert`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ billingType })
    })
      .then((r) => r.json())
      .then((res) => {
        if (res.success && res.data) {
          setInvoices((prev) => [res.data, ...prev.filter((i) => i.id !== res.data.id && i.id !== newInvoice.id)]);
        }
      })
      .catch((err) => console.error('Failed to convert quotation via API:', err));
  };

  // Dispatch WhatsApp Payment Reminder
  const sendWhatsAppReminder = (invoiceId: string) => {
    const targetInvoice = invoices.find((i) => i.id === invoiceId);
    if (!targetInvoice) return;

    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === invoiceId ? { ...inv, whatsappReminderCount: inv.whatsappReminderCount + 1 } : inv
      )
    );

    addAudit('UPDATE', 'Invoice', `Dispatched WhatsApp automated payment reminder to ${targetInvoice.clientName} (${targetInvoice.clientCompany})`);
    showToast(`📲 WhatsApp Payment Reminder sent to ${targetInvoice.clientName}!`);

    fetch(`/api/finance/invoices/${invoiceId}/reminder`, {
      method: 'POST'
    }).catch((err) => console.error('Failed to send reminder via API:', err));
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));

    fetch('/api/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id })
    }).catch((err) => console.error('Failed to mark notification read via API:', err));
  };

  const clearAllNotifications = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    showToast('All notifications marked as read');

    fetch('/api/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ clearAll: true })
    }).catch((err) => console.error('Failed to clear notifications via API:', err));
  };

  return (
    <CrmContext.Provider
      value={{
        currentUser,
        currentRole,
        setCurrentRole,
        activeTab,
        setActiveTab,
        leads,
        moveLeadStage,
        addCallNote,
        convertLeadToProject,
        addNewLead,
        updateLead,
        markLeadLost,
        assignLead,
        campaigns,
        webhookLogs,
        fieldMappings,
        metaTokenDays,
        reconnectMetaToken,
        simulateIncomingLead,
        toggleCampaignStatus,
        addFieldMapping,
        removeFieldMapping,
        projects,
        selectedProjectId,
        setSelectedProjectId,
        updateTaskStatus,
        addTask,
        markProjectCompleted,
        updateProjectHealth,
        addMilestone,
        updateMilestoneStatus,
        logTaskHours,
        clients,
        onboardClient,
        approveClientMilestone,
        chatMessages,
        sendMessage,
        employees,
        addEmployee,
        attendance,
        leaveRequests,
        todayCheckedIn,
        toggleCheckIn,
        approveLeave,
        rejectLeave,
        submitLeave,
        invoices,
        quotations,
        recordPayment,
        createQuotation,
        convertQuotationToInvoice,
        sendWhatsAppReminder,
        auditLogs,
        notifications,
        markNotificationRead,
        clearAllNotifications,
        previewDoc,
        setPreviewDoc,
        toastMessage,
        showToast,
        isAuthenticated,
        login,
        logout
      }}
    >
      {children}
    </CrmContext.Provider>
  );
};

export const useCrm = () => {
  const context = useContext(CrmContext);
  if (!context) {
    throw new Error('useCrm must be used within a CrmProvider');
  }
  return context;
};
