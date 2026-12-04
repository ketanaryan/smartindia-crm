import React, { useState } from 'react';
import { 
  Briefcase, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  Plus, 
  Layers, 
  Calendar, 
  Users, 
  ChevronRight, 
  FileText, 
  CheckSquare, 
  ReceiptIndianRupee,
  Cpu,
  ShieldCheck,
  Zap,
  ArrowRight,
  Share2,
  Building2,
  Phone,
  Mail,
  ExternalLink,
  UserCheck
} from 'lucide-react';
import { useCrm } from '../../context/CrmContext';
import { Avatar } from '../ui/Avatar';
import { Project, ProjectTask, ProjectHealth } from '../../types';
import { NewMilestoneModal } from '../modals/NewMilestoneModal';
import { TaskPlannerModal } from '../modals/TaskPlannerModal';
import { PortalLoginButton } from './PortalLoginButton';

export const ProjectsModule: React.FC<{ 
  onOpenNewTaskModal: () => void;
  onOpenNewClientModal?: () => void;
}> = ({ onOpenNewTaskModal, onOpenNewClientModal }) => {
  const { 
    projects, 
    selectedProjectId, 
    setSelectedProjectId, 
    updateTaskStatus, 
    markProjectCompleted,
    updateProjectHealth,
    updateMilestoneStatus,
    logTaskHours,
    setActiveTab,
    clients,
    currentRole,
    developers,
    reassignTask
  } = useCrm();

  const [activeSubTab, setActiveSubTab] = useState<'projects' | 'clients'>('projects');
  const [isMilestoneModalOpen, setIsMilestoneModalOpen] = useState(false);
  const [isPlannerOpen, setIsPlannerOpen] = useState(false);
  const canAssign = currentRole === 'Super Admin' || currentRole === 'Project Manager';
  const selectedProject = projects.find((p) => p.id === selectedProjectId) || projects[0];

  const taskStatuses: ProjectTask['status'][] = ['Pending', 'In Progress', 'Review', 'Completed'];

  return (
    <div className="space-y-6">
      
      {/* Title & Project Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Client Operations & Project Delivery</h1>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Structured requirement baselines, client accounts, milestone delivery, and developer sprint orchestration.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {onOpenNewClientModal && (
            <button
              onClick={onOpenNewClientModal}
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition-colors"
            >
              <Building2 className="h-4 w-4 text-slate-500" />
              <span>+ Onboard Client</span>
            </button>
          )}

          {canAssign && selectedProject && (
            <button
              onClick={() => setIsPlannerOpen(true)}
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition-colors"
            >
              <Cpu className="h-4 w-4 text-slate-500" />
              <span>AI Plan & Assign</span>
            </button>
          )}

          {canAssign && <button
            onClick={onOpenNewTaskModal}
            className="flex items-center gap-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>Add Delivery Task</span>
          </button>}
        </div>
      </div>

      {/* Sub-tab Navigation */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-1">
        {[
          { key: 'projects', label: 'Active Projects & Sprints', count: projects.length, icon: Briefcase },
          { key: 'clients', label: 'Client Accounts & Directory', count: clients.length, icon: Building2 }
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveSubTab(tab.key as any)}
              className={`flex items-center gap-2 px-3.5 py-2 text-xs font-bold transition-all border-b-2 ${
                activeSubTab === tab.key
                  ? 'border-slate-900 text-slate-900'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
              <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-mono text-slate-600">
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* View 1: Active Projects & Sprints */}
      {activeSubTab === 'projects' && (
        <div className="space-y-6">

      {/* Project Selector Horizontal Scroll / Pills */}
      <div className="flex items-center gap-3 overflow-x-auto pb-2 no-scrollbar">
        {projects.length === 0 && (
          <p className="text-xs text-slate-500">No projects yet. Convert a won lead or onboard a client to create one.</p>
        )}
        {projects.map((proj) => {
          const isSelected = proj.id === selectedProject?.id;

          return (
            <button
              key={proj.id}
              onClick={() => setSelectedProjectId(proj.id)}
              className={`shrink-0 flex items-center gap-3 p-3 rounded-xl border transition-all text-left ${
                isSelected
                  ? 'border-slate-900 bg-slate-900 text-white shadow-xs'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                  isSelected ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                <Briefcase className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-bold truncate max-w-[180px]">{proj.title}</p>
                <div className={`flex items-center gap-2 mt-0.5 text-[10px] ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                  <span>{proj.clientCompany}</span>
                  <span>•</span>
                  <span className={`font-semibold ${isSelected ? 'text-emerald-300' : 'text-emerald-700'}`}>
                    {proj.health}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Project Overview Card */}
      {selectedProject && (
        <div className="ent-card p-6 space-y-6">
          
          {/* Top Bar: Title, Health, Status & Complete Action */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-200">
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="text-xl font-bold text-slate-900 tracking-tight">{selectedProject.title}</h2>
                <select
                  value={selectedProject.health}
                  onChange={(e) => updateProjectHealth(selectedProject.id, e.target.value as ProjectHealth)}
                  className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border focus:outline-none cursor-pointer ${
                    selectedProject.health === 'On Track'
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                      : selectedProject.health === 'Delayed'
                      ? 'border-amber-200 bg-amber-50 text-amber-800'
                      : 'border-rose-200 bg-rose-50 text-rose-800'
                  }`}
                  title="Change project health status"
                >
                  <option value="On Track">On Track</option>
                  <option value="Delayed">Delayed</option>
                  <option value="Blocked">Blocked</option>
                </select>
                <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700 border border-slate-200">
                  Status: {selectedProject.status}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Client: <strong className="text-slate-900">{selectedProject.clientName}</strong> ({selectedProject.clientCompany}) • Target Delivery: <strong className="text-slate-800 font-mono">{selectedProject.targetDate}</strong>
              </p>
            </div>

            {/* Complete Project CTA with automated final billing */}
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <a
                href={`https://wa.me/${selectedProject.clientPhone?.replace(/[^0-9]/g, '') || '919820145829'}?text=${encodeURIComponent(`Hi ${selectedProject.clientName}, providing you with the sprint checkpoint update for ${selectedProject.title}.`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 px-3 py-2 text-xs font-bold text-emerald-800 transition-colors whitespace-nowrap shrink-0"
                title="Dispatch milestone status to client WhatsApp"
              >
                <Share2 className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>WhatsApp Client</span>
              </a>

              {selectedProject.status !== 'Completed' ? (
                <button
                  onClick={() => markProjectCompleted(selectedProject.id)}
                  className="flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 px-4 py-2 text-xs font-bold text-white transition-colors whitespace-nowrap shrink-0"
                  title="Mark project as completed and automatically trigger final tax invoice workflow"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>Mark Completed & Trigger Billing</span>
                </button>
              ) : (
                <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-800 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200 whitespace-nowrap shrink-0">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  Project Delivered & Closed
                </span>
              )}
            </div>
          </div>

          {/* Key Metrics Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-0.5">
              <span className="text-[10px] text-slate-500 uppercase font-semibold">Total Contract Budget</span>
              <p className="num-mono text-lg font-bold text-slate-900">₹{selectedProject.budget.toLocaleString('en-IN')}</p>
            </div>

            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-0.5">
              <span className="text-[10px] text-slate-500 uppercase font-semibold">Invoiced to Date</span>
              <p className="num-mono text-lg font-bold text-slate-900">₹{selectedProject.invoicedAmount.toLocaleString('en-IN')}</p>
            </div>

            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-0.5">
              <span className="text-[10px] text-slate-500 uppercase font-semibold">Cash Settled</span>
              <p className="num-mono text-lg font-bold text-emerald-700">₹{selectedProject.paidAmount.toLocaleString('en-IN')}</p>
            </div>

            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-0.5">
              <span className="text-[10px] text-slate-500 uppercase font-semibold">Outstanding Balance</span>
              <p className="num-mono text-lg font-bold text-rose-600">
                ₹{(selectedProject.budget - selectedProject.paidAmount).toLocaleString('en-IN')}
              </p>
            </div>
          </div>

          {/* Scope Baseline & Tech Stack */}
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600">
                Agreed Architecture & Scope Specifications
              </span>
              <div className="flex items-center gap-1.5">
                {selectedProject.techStack.map((tech, idx) => (
                  <span
                    key={idx}
                    className="text-[10px] font-mono text-slate-700 bg-white px-2 py-0.5 rounded border border-slate-200"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">
              {selectedProject.scopeSummary}
            </p>
          </div>

          {/* Milestones Roadmap */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <Layers className="h-4 w-4 text-slate-600" />
                Delivery Milestones & Installments
              </h3>
              <button
                onClick={() => setIsMilestoneModalOpen(true)}
                className="flex items-center gap-1 rounded bg-white hover:bg-slate-50 border border-slate-200 px-2.5 py-1 text-[10px] font-bold text-slate-800 transition-colors shadow-2xs"
              >
                <Plus className="h-3 w-3" />
                <span>Add Milestone</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {selectedProject.milestones.map((m) => (
                <div
                  key={m.id}
                  className="p-3.5 rounded-lg border border-slate-200 bg-white space-y-2.5 shadow-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900 line-clamp-1">{m.title}</span>
                    <button
                      onClick={() => {
                        const nextStatus =
                          m.status === 'Pending'
                            ? 'In Progress'
                            : m.status === 'In Progress'
                            ? 'Delivered'
                            : m.status === 'Delivered'
                            ? 'Paid'
                            : 'Pending';
                        updateMilestoneStatus(selectedProject.id, m.id, nextStatus);
                      }}
                      className={`text-[9px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded border transition-opacity hover:opacity-85 cursor-pointer whitespace-nowrap shrink-0 ${
                        m.status === 'Paid'
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                          : m.status === 'Delivered'
                          ? 'border-cyan-200 bg-cyan-50 text-cyan-800'
                          : m.status === 'In Progress'
                          ? 'border-blue-200 bg-blue-50 text-blue-800'
                          : 'border-slate-200 bg-slate-100 text-slate-600'
                      }`}
                      title="Click to cycle status (Pending -> In Progress -> Delivered -> Paid)"
                    >
                      {m.status}
                    </button>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="num-mono font-bold text-slate-900">₹{m.amount.toLocaleString('en-IN')}</span>
                    <span className="text-[10px] text-slate-500 font-mono">Due: {m.dueDate}</span>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] text-slate-500">
                      <span>Delivery Completion</span>
                      <span className="font-mono text-slate-800 font-semibold">{m.completionPercent}%</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        style={{ width: `${m.completionPercent}%` }}
                        className="h-full bg-slate-900 rounded-full"
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Tasks Kanban Board */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <CheckSquare className="h-4 w-4 text-slate-700" />
                Engineering Sprint Tasks ({selectedProject.tasks.length})
              </h3>
              <span className="text-[11px] text-slate-500">Sprint backlog view</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {taskStatuses.map((status) => {
                const tasksInStatus = selectedProject.tasks.filter((t) => t.status === status);

                return (
                  <div
                    key={status}
                    className="rounded-xl border border-slate-200 bg-slate-100/70 p-3 space-y-2.5"
                  >
                    <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                      <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">{status}</span>
                      <span className="text-[10px] font-mono font-bold text-slate-600 bg-white px-2 py-0.5 rounded border border-slate-200">
                        {tasksInStatus.length}
                      </span>
                    </div>

                    <div className="space-y-2">
                      {tasksInStatus.length === 0 ? (
                        <div className="py-8 text-center text-[10px] text-slate-400 border border-dashed border-slate-200 rounded-lg">
                          No tasks
                        </div>
                      ) : (
                        tasksInStatus.map((task) => (
                          <div
                            key={task.id}
                            className="p-3 rounded-lg border border-slate-200 bg-white hover:border-slate-300 transition-all space-y-2 shadow-xs"
                          >
                            <div className="flex items-start justify-between gap-1">
                              <span className="text-xs font-semibold text-slate-900 leading-snug">
                                {task.title}
                              </span>
                              <span
                                className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded border ${
                                  task.priority === 'Urgent'
                                    ? 'bg-rose-50 text-rose-800 border-rose-200'
                                    : task.priority === 'High'
                                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                                    : 'bg-slate-100 text-slate-600 border-slate-200'
                                }`}
                              >
                                {task.priority}
                              </span>
                            </div>

                            <div className="flex items-center justify-between pt-1 border-t border-slate-100 text-[10px] text-slate-500">
                              <div className="flex items-center gap-1.5">
                                <Avatar
                                  src={task.assignedAvatar}
                                  name={task.assignedTo}
                                  className="h-4 w-4 text-[8px]"
                                />
                                {canAssign ? (
                                  <select
                                    aria-label="Assign developer"
                                    value={task.assignedToId || ''}
                                    onChange={(e) => reassignTask(selectedProject.id, task.id, e.target.value)}
                                    className="max-w-[90px] rounded border border-slate-200 bg-white text-[10px] font-medium text-slate-700"
                                  >
                                    <option value="">Unassigned</option>
                                    {developers.map((d) => (
                                      <option key={d.id} value={d.id}>{d.name}</option>
                                    ))}
                                  </select>
                                ) : (
                                  <span className="truncate max-w-[80px] font-medium text-slate-700">{task.assignedTo.split(' ')[0]}</span>
                                )}
                              </div>
                              <div className="flex items-center gap-1.5">
                                <span className="font-mono text-slate-500">{task.actualHours}/{task.estimatedHours}h</span>
                                <button
                                  onClick={() => logTaskHours(selectedProject.id, task.id, 1)}
                                  className="rounded bg-slate-100 hover:bg-slate-200 text-slate-700 px-1 py-0.5 text-[9px] font-bold transition-colors"
                                  title="Log 1 hour of sprint work"
                                >
                                  +1h
                                </button>
                              </div>
                            </div>

                            {/* Status mover buttons */}
                            <div className="flex items-center justify-between pt-1 text-[9px]">
                              {status !== 'Pending' ? (
                                <button
                                  onClick={() => {
                                    const prevStatus = taskStatuses[taskStatuses.indexOf(status) - 1];
                                    updateTaskStatus(selectedProject.id, task.id, prevStatus);
                                  }}
                                  className="text-slate-500 hover:text-slate-900"
                                >
                                  ← Back
                                </button>
                              ) : <div></div>}

                              {status !== 'Completed' && (
                                <button
                                  onClick={() => {
                                    const nextStatus = taskStatuses[taskStatuses.indexOf(status) + 1];
                                    updateTaskStatus(selectedProject.id, task.id, nextStatus);
                                  }}
                                  className="text-slate-800 font-bold hover:text-slate-950"
                                >
                                  Advance →
                                </button>
                              )}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      )}
        </div>
      )}

      {/* View 2: Client Accounts & Directory */}
      {activeSubTab === 'clients' && (
        <div className="space-y-4">
          
          {/* Summary KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="ent-card p-4 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Onboarded Accounts</span>
                <p className="mt-1 num-mono text-2xl font-extrabold text-slate-900">{clients.length} Clients</p>
                <p className="text-[10px] text-slate-500">Across {new Set(clients.map((c) => c.industry)).size} industries</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
                <Building2 className="h-5 w-5" />
              </div>
            </div>

            <div className="ent-card p-4 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Active Retainer Contracts</span>
                <p className="mt-1 num-mono text-2xl font-extrabold text-emerald-700">
                  ₹{(clients.reduce((acc, c) => acc + c.totalContractValue, 0) / 100000).toFixed(2)}L
                </p>
                <p className="text-[10px] text-slate-500">Combined contractual commitment</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-100">
                <ReceiptIndianRupee className="h-5 w-5" />
              </div>
            </div>

            <div className="ent-card p-4 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Client Portal Adoption</span>
                <p className="mt-1 num-mono text-2xl font-extrabold text-slate-900">
                  {Math.round((clients.filter((c) => c.portalAccessEnabled).length / (clients.length || 1)) * 100)}%
                </p>
                <p className="text-[10px] text-slate-500">Self-service sign-off active</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
                <ShieldCheck className="h-5 w-5" />
              </div>
            </div>
          </div>

          {/* Client Directory Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {clients.map((client) => {
              const clientProj = projects.find(p => p.clientCompany.toLowerCase().includes(client.companyName.toLowerCase().slice(0, 8)));
              
              return (
                <div key={client.id} className="ent-card p-5 space-y-3.5 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-mono font-bold text-slate-400">ID: {client.id}</span>
                        <h4 className="text-sm font-bold text-slate-900 leading-tight mt-0.5">{client.companyName}</h4>
                        <p className="text-[11px] text-slate-500">{client.industry}</p>
                      </div>
                      <span className={`rounded px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider border ${
                        client.status === 'Active' 
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-800' 
                          : 'border-slate-200 bg-slate-100 text-slate-700'
                      }`}>
                        {client.status}
                      </span>
                    </div>

                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                      <div className="flex justify-between text-[11px]">
                        <span className="text-slate-500">SPOC:</span>
                        <span className="font-semibold text-slate-900">{client.clientSpoc}</span>
                      </div>
                      <div className="flex justify-between text-[11px]">
                        <span className="text-slate-500">GSTIN:</span>
                        <span className="font-mono text-slate-800">{client.gstin}</span>
                      </div>
                      <div className="flex justify-between text-[11px]">
                        <span className="text-slate-500">Contract Value:</span>
                        <span className="font-mono font-bold text-slate-900">₹{(client.totalContractValue / 100000).toFixed(2)}L</span>
                      </div>
                      <div className="flex justify-between text-[11px]">
                        <span className="text-slate-500">Account Manager:</span>
                        <span className="text-slate-800 font-medium">{client.accountManager}</span>
                      </div>
                    </div>
                  </div>

                  <PortalLoginButton clientId={client.id} hasLogin={client.hasPortalLogin} />

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                    <a
                      href={`https://wa.me/${client.phone.replace(/[^0-9]/g, '')}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex-1 flex items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 py-1.5 text-xs font-semibold text-slate-700 transition-colors"
                    >
                      <Phone className="h-3 w-3 text-emerald-600" />
                      <span>WhatsApp</span>
                    </a>

                    {clientProj && (
                      <button
                        onClick={() => {
                          setSelectedProjectId(clientProj.id);
                          setActiveSubTab('projects');
                        }}
                        className="flex-1 flex items-center justify-center gap-1 rounded-lg bg-slate-900 hover:bg-slate-800 py-1.5 text-xs font-bold text-white transition-colors shadow-2xs"
                      >
                        <span>View Sprints</span>
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      )}

      {/* Add Milestone Modal */}
      {isPlannerOpen && selectedProject && (
        <TaskPlannerModal projectId={selectedProject.id} onClose={() => setIsPlannerOpen(false)} />
      )}

      {selectedProject && (
        <NewMilestoneModal
          isOpen={isMilestoneModalOpen}
          onClose={() => setIsMilestoneModalOpen(false)}
          projectId={selectedProject.id}
        />
      )}

    </div>
  );
};
