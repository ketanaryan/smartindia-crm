'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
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
  ClientAccount,
  Developer
} from '../types';
import { INITIAL_FIELD_MAPPINGS } from '../data/mockData';
import { api, ApiError } from '../lib/api-client';

interface CrmContextType {
  currentUser: User;
  currentRole: UserRole;
  setCurrentRole: (role: UserRole) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  refresh: () => Promise<void>;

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
  metaTokenDays: number | null;
  toggleCampaignStatus: (campaignId: string) => void;
  addFieldMapping: (mapping: FieldMapping) => void;
  removeFieldMapping: (metaField: string) => void;

  // Projects
  projects: Project[];
  developers: Developer[];
  selectedProjectId: string;
  setSelectedProjectId: (id: string) => void;
  updateTaskStatus: (projectId: string, taskId: string, newStatus: ProjectTask['status']) => void;
  addTask: (projectId: string, task: Omit<ProjectTask, 'id' | 'projectId'>) => void;
  reassignTask: (projectId: string, taskId: string, developerId: string) => void;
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
  isCheckingSession: boolean;
  login: (userData: any) => void;
  logout: () => void;
}

const CrmContext = createContext<CrmContextType | undefined>(undefined);

const SIGNED_OUT_USER: User = {
  id: '',
  name: '',
  email: '',
  role: 'Developer',
  avatar: '',
  department: '',
  designation: ''
};

const REFRESH_INTERVAL_MS = 30_000;

function toUser(data: any): User {
  return {
    id: data.id,
    name: data.name,
    email: data.email,
    role: data.role as UserRole,
    avatar: data.avatar || '',
    department: data.department || 'General',
    designation: data.designation || data.role
  };
}

export const CrmProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User>(SIGNED_OUT_USER);
  const [currentRole, setCurrentRole] = useState<UserRole>('Developer');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [activeTab, setActiveTabState] = useState('dashboard');

  const [leads, setLeads] = useState<Lead[]>([]);
  const [campaigns, setCampaigns] = useState<MetaCampaign[]>([]);
  const [webhookLogs, setWebhookLogs] = useState<WebhookLog[]>([]);
  const [fieldMappings, setFieldMappings] = useState<FieldMapping[]>(INITIAL_FIELD_MAPPINGS);
  const [metaTokenDays, setMetaTokenDays] = useState<number | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [developers, setDevelopers] = useState<Developer[]>([]);
  const [clients, setClients] = useState<ClientAccount[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [previewDoc, setPreviewDoc] = useState<{ type: 'invoice' | 'quotation'; data: any } | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage((current) => (current === msg ? null : current)), 4000);
  }, []);

  const setActiveTab = useCallback((tab: string) => {
    setActiveTabState(tab);
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    if (url.searchParams.get('tab') !== tab) {
      url.searchParams.set('tab', tab);
      window.history.pushState({ tab }, '', url.toString());
    }
    window.scrollTo({ top: 0 });
    document.querySelector('main')?.scrollTo({ top: 0 });
  }, []);

  useEffect(() => {
    const syncFromUrl = () => {
      const tab = new URLSearchParams(window.location.search).get('tab');
      if (tab) setActiveTabState(tab);
    };
    syncFromUrl();
    window.addEventListener('popstate', syncFromUrl);
    return () => window.removeEventListener('popstate', syncFromUrl);
  }, []);

  const clearData = useCallback(() => {
    setLeads([]);
    setCampaigns([]);
    setWebhookLogs([]);
    setMetaTokenDays(null);
    setProjects([]);
    setDevelopers([]);
    setClients([]);
    setSelectedProjectId('');
    setChatMessages([]);
    setEmployees([]);
    setAttendance([]);
    setLeaveRequests([]);
    setInvoices([]);
    setQuotations([]);
    setAuditLogs([]);
    setNotifications([]);
    setPreviewDoc(null);
  }, []);

  const endSession = useCallback(() => {
    setIsAuthenticated(false);
    setCurrentUser(SIGNED_OUT_USER);
    clearData();
  }, [clearData]);

  // The server database is the only source of truth. A request the current role
  // is not allowed to make simply leaves that list empty.
  const refresh = useCallback(async () => {
    const load = async <T,>(url: string, apply: (data: T) => void) => {
      try {
        apply(await api<T>(url));
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) endSession();
        else if (!(error instanceof ApiError && error.status === 403)) console.error(`Could not load ${url}`, error);
      }
    };

    await Promise.all([
      load<Lead[]>('/api/leads', setLeads),
      load<Project[]>('/api/projects', (data) => {
        setProjects(data);
        setSelectedProjectId((id) => (data.some((p) => p.id === id) ? id : data[0]?.id || ''));
      }),
      load<ClientAccount[]>('/api/clients', setClients),
      load<any>('/api/meta', (data) => {
        setCampaigns(data.campaigns);
        setWebhookLogs(data.webhookLogs);
        const expires = data.metaAccount?.tokenExpiresAt;
        setMetaTokenDays(expires ? Math.max(0, Math.ceil((Date.parse(expires) - Date.now()) / 86_400_000)) : null);
      }),
      load<{ messages: ChatMessage[] }>('/api/chat', (data) => setChatMessages(data.messages)),
      load<Developer[]>('/api/team/developers', setDevelopers),
      load<Employee[]>('/api/hr/employees', setEmployees),
      load<AttendanceRecord[]>('/api/hr/attendance', setAttendance),
      load<LeaveRequest[]>('/api/hr/leaves', setLeaveRequests),
      load<any[]>('/api/finance/invoices', setInvoices),
      load<any[]>('/api/finance/quotations', setQuotations),
      load<AuditLog[]>('/api/audit-logs', setAuditLogs),
      load<NotificationItem[]>('/api/notifications', setNotifications)
    ]);
  }, [endSession]);

  const startSession = useCallback(
    (user: User) => {
      setCurrentUser(user);
      setCurrentRole(user.role);
      setIsAuthenticated(true);
      if (user.role === 'Client') setActiveTab('client-portal');
    },
    [setActiveTab]
  );

  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      (window.location.pathname.startsWith('/chat') || window.location.pathname.startsWith('/reset-password'))
    ) {
      setIsCheckingSession(false);
      return;
    }
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((res) => {
        if (res.success) startSession(toUser(res.user));
      })
      .catch(() => {})
      .finally(() => setIsCheckingSession(false));
  }, [startSession]);

  // Keep data fresh via SSE real-time push + background poll.
  useEffect(() => {
    if (!isAuthenticated) return;
    refresh();
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') refresh();
    }, REFRESH_INTERVAL_MS);

    const es = new EventSource('/api/events/stream');
    es.addEventListener('chat.message', (e) => {
      try {
        const evt = JSON.parse((e as MessageEvent).data);
        if (evt?.message?.id) {
          setChatMessages((prev) =>
            prev.some((m) => m.id === evt.message.id) ? prev : [...prev, evt.message]
          );
        }
      } catch {}
    });

    return () => {
      clearInterval(timer);
      es.close();
    };
  }, [isAuthenticated, refresh]);

  const login = (userData: any) => {
    const user = toUser(userData);
    clearData();
    startSession(user);
    if (user.role !== 'Client') setActiveTab('dashboard');
    showToast(`Welcome back, ${user.name}`);
  };

  const logout = () => {
    endSession();
    fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    showToast('Signed out');
  };

  /** Saves a change, reports the real outcome, then reloads from the server. */
  const mutate = async <T,>(
    request: () => Promise<T>,
    success: string | ((result: T) => string),
    onSuccess?: (result: T) => void
  ) => {
    try {
      const result = await request();
      onSuccess?.(result);
      showToast(typeof success === 'string' ? success : success(result));
    } catch (error) {
      showToast(`Not saved: ${error instanceof Error ? error.message : 'unknown error'}`);
    }
    await refresh();
  };

  // ---------------- Leads ----------------
  const patchLead = (leadId: string, body: object, message: string, onSuccess?: () => void) =>
    mutate(() => api(`/api/leads/${leadId}`, 'PATCH', body), message, onSuccess);

  const moveLeadStage = (leadId: string, newStage: LeadStage) => {
    setLeads((prev) => prev.map((l) => (l.id === leadId ? { ...l, stage: newStage } : l)));
    patchLead(leadId, { stage: newStage }, `Lead moved to "${newStage}"`, () => {
      if (newStage === 'Won') confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
    });
  };

  const addCallNote = (leadId: string, content: string) => {
    patchLead(leadId, { callNote: content }, 'Call note recorded');
  };

  const convertLeadToProject = (leadId: string) => {
    mutate<any>(
      () => api(`/api/leads/${leadId}/convert`, 'POST'),
      (res) => `Created project "${res.project.title}" and its advance invoice`,
      (res) => {
        confetti({ particleCount: 120, spread: 90, origin: { y: 0.5 } });
        setSelectedProjectId(res.project.id);
        setActiveTab('projects');
      }
    );
  };

  const addNewLead = (lead: Omit<Lead, 'id' | 'createdAt' | 'callNotes'>) => {
    mutate(() => api('/api/leads', 'POST', lead), `Lead created: ${lead.company || lead.name}`);
  };

  const updateLead = (leadId: string, updates: Partial<Lead>) => {
    patchLead(leadId, updates, 'Lead updated');
  };

  const markLeadLost = async (leadId: string, reason: string) => {
    try {
      await api(`/api/leads/${leadId}`, 'PATCH', { callNote: `Marked as Lost. Reason: ${reason}` });
    } catch (error) {
      console.error('Could not record lost reason', error);
    }
    patchLead(leadId, { stage: 'Lost' }, 'Lead marked as Lost');
  };

  const assignLead = (leadId: string, repName: string) => {
    patchLead(leadId, { assignedToName: repName }, `Lead assigned to ${repName}`);
  };

  // ---------------- Meta ----------------
  const toggleCampaignStatus = (campaignId: string) => {
    const campaign = campaigns.find((c) => c.id === campaignId);
    if (!campaign) return;
    const status = campaign.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE';
    mutate(
      () => api('/api/meta', 'PATCH', { id: campaignId, status }),
      `Marked ${status} in the CRM. Change delivery in Meta Ads Manager.`
    );
  };

  // Field mappings are a reference view and are not yet stored on the server.
  const addFieldMapping = (mapping: FieldMapping) => {
    setFieldMappings((prev) => [...prev.filter((m) => m.metaField !== mapping.metaField), mapping]);
    showToast('Mapping added for this session only');
  };
  const removeFieldMapping = (metaField: string) => {
    setFieldMappings((prev) => prev.filter((m) => m.metaField !== metaField));
    showToast('Mapping removed for this session only');
  };

  // ---------------- Projects & tasks ----------------
  const patchProject = (projectId: string, body: object, message: string) =>
    mutate(() => api(`/api/projects/${projectId}`, 'PATCH', body), message);

  const patchTask = (projectId: string, taskId: string, body: object, message: string) =>
    mutate(() => api(`/api/projects/${projectId}/tasks/${taskId}`, 'PATCH', body), message);

  const updateTaskStatus = (projectId: string, taskId: string, status: ProjectTask['status']) => {
    patchTask(projectId, taskId, { status }, `Task moved to "${status}"`);
  };

  const logTaskHours = (projectId: string, taskId: string, hours: number) => {
    patchTask(projectId, taskId, { incrementHours: hours }, `Logged ${hours}h`);
  };

  const reassignTask = (projectId: string, taskId: string, developerId: string) => {
    patchTask(projectId, taskId, { assignedToId: developerId }, 'Task reassigned');
  };

  const addTask = (projectId: string, task: Omit<ProjectTask, 'id' | 'projectId'>) => {
    mutate(() => api(`/api/projects/${projectId}/tasks`, 'POST', task), `Task assigned to ${task.assignedTo || 'nobody yet'}`);
  };

  const markProjectCompleted = (projectId: string) => {
    mutate<any>(
      () => api(`/api/projects/${projectId}`, 'PATCH', { status: 'Completed' }),
      (res) =>
        res.finalInvoice
          ? `Project completed. Final invoice ${res.finalInvoice.invoiceNumber} created.`
          : 'Project completed'
    );
  };

  const updateProjectHealth = (projectId: string, health: ProjectHealth) => {
    patchProject(projectId, { health }, `Project health set to "${health}"`);
  };

  const addMilestone = (projectId: string, milestone: Omit<Milestone, 'id'>) => {
    mutate(() => api(`/api/projects/${projectId}/milestones`, 'POST', milestone), `Milestone "${milestone.title}" added`);
  };

  const updateMilestoneStatus = (projectId: string, milestoneId: string, status: Milestone['status']) => {
    const completionPercent = status === 'Paid' || status === 'Delivered' ? 100 : status === 'In Progress' ? 50 : 0;
    mutate(
      () => api(`/api/projects/${projectId}/milestones/${milestoneId}`, 'PATCH', { status, completionPercent }),
      `Milestone updated to "${status}"`
    );
  };

  const approveClientMilestone = (projectId: string, milestoneId: string) => {
    mutate(
      () => api(`/api/projects/${projectId}/milestones/${milestoneId}`, 'PATCH', { status: 'Delivered' }),
      'Deliverable signed off'
    );
  };

  // ---------------- Clients ----------------
  const onboardClient: CrmContextType['onboardClient'] = (clientData, projectScope) => {
    mutate<any>(
      () => api('/api/clients', 'POST', { ...clientData, projectScope }),
      `${clientData.companyName} onboarded with a kickoff project and advance invoice`,
      (res) => setSelectedProjectId(res.project.id)
    );
  };

  // ---------------- Chat ----------------
  const sendMessage: CrmContextType['sendMessage'] = (channel, content, projectId, attachment) => {
    mutate(
      () => api('/api/chat', 'POST', { channel, content, projectId: projectId || selectedProjectId, attachment }),
      'Message sent'
    );
  };

  // ---------------- HR ----------------
  const myAttendance = attendance.find((a) => a.employeeId === currentUser.id);
  const todayCheckedIn = Boolean(myAttendance && !myAttendance.checkOut);

  const toggleCheckIn = () => {
    mutate<any>(
      () => api('/api/hr/attendance', 'POST', {}),
      (res) => (res.action === 'CHECKED_IN' ? 'Checked in for today' : 'Checked out')
    );
  };

  const reviewLeave = (leaveId: string, status: 'Approved' | 'Rejected', managerComment?: string) =>
    mutate(() => api('/api/hr/leaves', 'PATCH', { leaveId, status, managerComment }), `Leave ${status.toLowerCase()}`);

  const approveLeave = (leaveId: string) => {
    reviewLeave(leaveId, 'Approved');
  };
  const rejectLeave = (leaveId: string, comment?: string) => {
    reviewLeave(leaveId, 'Rejected', comment);
  };

  const submitLeave = (request: Omit<LeaveRequest, 'id' | 'appliedOn' | 'status'>) => {
    // The server decides whose leave this is from the signed-in user.
    const { employeeId, ...rest } = request;
    const onBehalf = employees.some((e) => e.id === employeeId) ? { employeeId } : {};
    mutate(() => api('/api/hr/leaves', 'POST', { ...rest, ...onBehalf }), 'Leave application submitted');
  };

  const addEmployee = (employee: Omit<Employee, 'id'>) => {
    mutate<any>(
      () => api('/api/hr/employees', 'POST', employee),
      `${employee.name} added to the directory`,
      (res) => {
        window.prompt(
          `Temporary password for ${res.email}. Copy it now: it is not shown again.`,
          res.temporaryPassword
        );
      }
    );
  };

  // ---------------- Finance ----------------
  const recordPayment: CrmContextType['recordPayment'] = (invoiceId, amount, method, referenceNo) => {
    mutate(
      () => api(`/api/finance/invoices/${invoiceId}/payments`, 'POST', { amount, method, referenceNo }),
      `Payment of ₹${amount.toLocaleString('en-IN')} recorded`
    );
  };

  const createQuotation = (quote: Omit<Quotation, 'id' | 'quotationNumber'>) => {
    mutate<any>(
      () => api('/api/finance/quotations', 'POST', quote),
      (res) => `Quotation ${res.quotationNumber} created`
    );
  };

  const convertQuotationToInvoice = (quotationId: string, billingType: BillingType) => {
    mutate<any>(
      () => api(`/api/finance/quotations/${quotationId}/convert`, 'POST', { billingType }),
      (res) => `Created tax invoice ${res.invoiceNumber}`
    );
  };

  const sendWhatsAppReminder = (invoiceId: string) => {
    // Open the tab during the click so the browser does not block it.
    const tab = window.open('about:blank', '_blank');
    mutate<{ whatsappUrl: string }>(
      async () => {
        try {
          return await api(`/api/finance/invoices/${invoiceId}/reminder`, 'POST');
        } catch (error) {
          tab?.close();
          throw error;
        }
      },
      'Reminder ready. Press send in WhatsApp.',
      (res) => {
        if (tab) {
          tab.opener = null;
          tab.location.href = res.whatsappUrl;
        } else {
          window.location.href = res.whatsappUrl;
        }
      }
    );
  };

  // ---------------- Notifications ----------------
  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    api('/api/notifications', 'PATCH', { id }).catch((error) => console.error(error));
  };

  const clearAllNotifications = () => {
    mutate(() => api('/api/notifications', 'PATCH', { clearAll: true }), 'All notifications marked as read');
  };

  return (
    <CrmContext.Provider
      value={{
        currentUser,
        currentRole,
        setCurrentRole,
        activeTab,
        setActiveTab,
        refresh,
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
        toggleCampaignStatus,
        addFieldMapping,
        removeFieldMapping,
        projects,
        developers,
        selectedProjectId,
        setSelectedProjectId,
        updateTaskStatus,
        addTask,
        reassignTask,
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
        isCheckingSession,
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
