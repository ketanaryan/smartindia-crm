export type UserRole = 
  | 'Super Admin'
  | 'Sales Lead'
  | 'Project Manager'
  | 'Developer'
  | 'HR Manager'
  | 'Finance Officer'
  | 'Client';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
  department: string;
  designation: string;
}

export interface ClientAccount {
  id: string;
  companyName: string;
  clientSpoc: string;
  email: string;
  phone: string;
  gstin: string;
  address: string;
  industry: string;
  portalAccessEnabled: boolean;
  hasPortalLogin?: boolean;
  portalLoginUsername: string;
  onboardedDate: string;
  accountManager: string;
  totalContractValue: number;
  activeProjectsCount: number;
  status: 'Active' | 'Onboarding' | 'Completed';
}

export type LeadStage = 
  | 'New Lead'
  | 'Contacted'
  | 'Requirement Gathering'
  | 'Proposal Sent'
  | 'Negotiation'
  | 'Won'
  | 'Lost';

export interface CallNote {
  id: string;
  author: string;
  timestamp: string;
  content: string;
}

export interface Lead {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  source: 'Meta Ads' | 'Instagram Direct' | 'Website Form' | 'Website Chat' | 'WhatsApp' | 'Referral' | 'Google Search';
  campaignName?: string;
  requirements: string;
  dealValue: number;
  stage: LeadStage;
  assignedTo: string;
  assignedAvatar: string;
  createdAt: string;
  lastFollowUp?: string;
  nextFollowUp?: string;
  callNotes: CallNote[];
  metaFormId?: string;
  isConverted?: boolean;
}

export interface MetaCampaign {
  id: string;
  name: string;
  platform: 'Facebook' | 'Instagram' | 'Both';
  status: 'ACTIVE' | 'PAUSED' | 'COMPLETED';
  spend: number;
  impressions: number;
  clicks: number;
  leads: number;
  cpl: number;
  ctr: number;
}

export interface WebhookLog {
  id: string;
  timestamp: string;
  source: string;
  event: string;
  status: 'SUCCESS' | 'RETRY' | 'FAILED';
  payloadSummary: string;
  rawPayload: Record<string, any>;
}

export interface FieldMapping {
  metaField: string;
  crmField: string;
  description: string;
  required: boolean;
}

export type ProjectHealth = 'On Track' | 'Delayed' | 'Blocked';
export type ProjectStatus = 'Planning' | 'Active' | 'Review' | 'Completed';

export interface ProjectTask {
  id: string;
  projectId: string;
  title: string;
  assignedTo: string;
  assignedToId?: string;
  description?: string;
  assignedAvatar: string;
  priority: 'Urgent' | 'High' | 'Medium' | 'Low';
  status: 'Pending' | 'In Progress' | 'Review' | 'Completed';
  deadline: string;
  estimatedHours: number;
  actualHours: number;
}

export interface Milestone {
  id: string;
  title: string;
  amount: number;
  status: 'Pending' | 'In Progress' | 'Delivered' | 'Paid';
  dueDate: string;
  completionPercent: number;
}

export interface Project {
  id: string;
  title: string;
  clientName: string;
  clientCompany: string;
  clientEmail: string;
  clientPhone: string;
  techStack: string[];
  budget: number;
  invoicedAmount: number;
  paidAmount: number;
  health: ProjectHealth;
  status: ProjectStatus;
  progress: number;
  startDate: string;
  targetDate: string;
  scopeSummary: string;
  tasks: ProjectTask[];
  milestones: Milestone[];
  convertedFromLeadId?: string;
}

export interface ChatMessage {
  id: string;
  channel: 'internal' | 'client';
  projectId?: string;
  senderName: string;
  senderAvatar: string;
  senderRole: string;
  content: string;
  timestamp: string;
  attachment?: {
    name: string;
    size: string;
    type: 'pdf' | 'image' | 'code';
    url: string;
  };
}

export interface Employee {
  id: string;
  name: string;
  email: string;
  phone: string;
  department: 'Engineering' | 'Sales' | 'Operations' | 'Design' | 'Finance' | 'HR';
  designation: string;
  avatar: string;
  reportingManager: string;
  joinDate: string;
  status: 'Active' | 'On Leave' | 'Remote';
  panNumber: string;
  leaves: {
    casualRemaining: number;
    casualTotal: number;
    sickRemaining: number;
    sickTotal: number;
    earnedRemaining: number;
    earnedTotal: number;
  };
}

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  date: string;
  checkIn: string;
  checkOut?: string;
  workingHours: number;
  ipAddress: string;
  exception?: 'On Time' | 'Late Arrival' | 'Half-Day' | 'Missing Checkout';
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  type: 'Casual Leave' | 'Sick Leave' | 'Earned Leave' | '2-Hour Permission';
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  appliedOn: string;
  managerComment?: string;
}

export interface InvoiceLineItem {
  id: string;
  description: string;
  hsnSac: string;
  quantity: number;
  unitPrice: number;
  amount: number;
}

export type InvoiceStatus = 'Draft' | 'Sent' | 'Partially Paid' | 'Paid' | 'Overdue';
export type BillingType = 'Advance Billing' | 'Milestone Installment' | 'Final Completion';

export interface PaymentRecord {
  id: string;
  invoiceId: string;
  amount: number;
  date: string;
  method: 'UPI' | 'NEFT / RTGS' | 'Credit Card' | 'Cheque';
  referenceNo: string;
  recordedBy: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  quotationNumber?: string;
  projectId?: string;
  clientName: string;
  clientCompany: string;
  clientGst: string;
  clientAddress: string;
  date: string;
  dueDate: string;
  billingType: BillingType;
  items: InvoiceLineItem[];
  subtotal: number;
  discountAmount: number;
  gstType: 'CGST_SGST' | 'IGST';
  gstRate: number; // e.g. 18
  gstAmount: number;
  total: number;
  amountPaid: number;
  balanceDue: number;
  status: InvoiceStatus;
  paymentHistory: PaymentRecord[];
  whatsappReminderCount: number;
}

export interface Quotation {
  id: string;
  quotationNumber: string;
  leadId?: string;
  clientName: string;
  clientCompany: string;
  date: string;
  validUntil: string;
  items: InvoiceLineItem[];
  subtotal: number;
  discountPercent: number;
  gstType: 'CGST_SGST' | 'IGST';
  gstAmount: number;
  total: number;
  status: 'Draft' | 'Sent' | 'Approved' | 'Converted to Invoice' | 'Declined';
}

export interface AuditLog {
  id: string;
  timestamp: string;
  user: string;
  userAvatar: string;
  action: 'CREATE' | 'UPDATE' | 'DELETE' | 'CONVERT' | 'STATUS_CHANGE';
  entity: 'Lead' | 'Project' | 'Task' | 'Invoice' | 'Leave' | 'Attendance' | 'Meta Webhook';
  details: string;
  ipAddress: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  type: 'warning' | 'info' | 'success' | 'alert';
  timestamp: string;
  read: boolean;
  actionLabel?: string;
  actionTargetTab?: string;
}

export interface Developer {
  id: string;
  name: string;
  avatar: string | null;
  designation: string | null;
  department: string | null;
  isProjectManager: boolean;
  openTasks: number;
  openHours: number;
}
