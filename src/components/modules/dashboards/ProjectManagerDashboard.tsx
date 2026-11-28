import React from 'react';
import { 
  Briefcase, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  Plus, 
  Calendar, 
  Users, 
  Building2, 
  Phone, 
  ArrowRight, 
  ChevronRight, 
  ShieldCheck, 
  ReceiptIndianRupee 
} from 'lucide-react';
import { useCrm } from '../../../context/CrmContext';

interface ProjectManagerDashboardProps {
  onOpenNewTaskModal?: () => void;
  onOpenNewClientModal?: () => void;
}

export const ProjectManagerDashboard: React.FC<ProjectManagerDashboardProps> = ({
  onOpenNewTaskModal,
  onOpenNewClientModal
}) => {
  const { 
    projects, 
    clients, 
    updateProjectHealth, 
    setActiveTab, 
    setSelectedProjectId 
  } = useCrm();

  const activeProjects = projects.filter((p) => p.status === 'Active');
  const delayedProjects = projects.filter((p) => p.health === 'Delayed');
  const allTasks = projects.flatMap((p) => p.tasks);
  const reviewTasks = allTasks.filter((t) => t.status === 'Review');
  const totalBudgetInDelivery = activeProjects.reduce((acc, p) => acc + p.budget, 0);

  // Engineer workloads
  const developerWorkloads = [
    { name: 'Amitav Ghosh', role: 'Lead Backend Developer', activeTasks: 3, avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80' },
    { name: 'Sameer Sheikh', role: 'Full Stack Engineer', activeTasks: 2, avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80' },
    { name: 'Nidhi Bansal', role: 'Frontend & UI Specialist', activeTasks: 3, avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80' }
  ];

  return (
    <div className="space-y-6">
      
      {/* Title & PM Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Project Operations & Sprint Command</h1>
            <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 border border-emerald-200">
              Project Manager View
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Milestone deliverable timelines, sprint velocity, and developer task allocation.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {onOpenNewClientModal && (
            <button
              onClick={onOpenNewClientModal}
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition-colors"
            >
              <Building2 className="h-4 w-4 text-slate-500" />
              <span>+ Onboard Client</span>
            </button>
          )}

          {onOpenNewTaskModal && (
            <button
              onClick={onOpenNewTaskModal}
              className="flex items-center gap-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors"
            >
              <Plus className="h-4 w-4" />
              <span>+ Add Delivery Task</span>
            </button>
          )}
        </div>
      </div>

      {/* Action Center Alerts */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Project Health Exception Card */}
        <div className={`ent-card p-4 ${delayedProjects.length ? 'border-amber-200 bg-amber-50/50' : 'border-emerald-200 bg-emerald-50/50'}`}>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2.5">
              <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${delayedProjects.length ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}`}>
                <AlertTriangle className="h-4 w-4" />
              </div>
              <div>
                <p className={`text-[10px] font-bold uppercase tracking-wider ${delayedProjects.length ? 'text-amber-800' : 'text-emerald-800'}`}>
                  Delivery Health Status
                </p>
                <p className="text-xs font-semibold text-slate-900">
                  {delayedProjects.length ? `${delayedProjects.length} Project Flagged Delayed` : 'All Engagements On Track'}
                </p>
              </div>
            </div>
          </div>
          <p className="mt-2 text-[11px] text-slate-600">
            {delayedProjects.length 
              ? `${delayedProjects[0].title} (${delayedProjects[0].clientCompany}) has pending blocker.` 
              : 'Zero delivery blockers. Sprints progressing according to milestone schedules.'}
          </p>
          <button
            onClick={() => setActiveTab('projects')}
            className="mt-2.5 flex items-center gap-1 text-xs font-semibold text-slate-900 hover:underline"
          >
            <span>Review Active Sprints</span>
            <ChevronRight className="h-3 w-3" />
          </button>
        </div>

        {/* Milestone Handoff Due */}
        <div className="ent-card p-4 border-slate-200 bg-white">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-800">
              <Clock className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Milestone Due Soon</p>
              <p className="text-xs font-semibold text-slate-900">Milestone 2 (₹2,00,000)</p>
            </div>
          </div>
          <p className="mt-2 text-[11px] text-slate-600">
            Singhania Logistics driver mobile app & real-time sync deliverable due on Nov 30.
          </p>
          <a
            href="https://wa.me/919820145829"
            target="_blank"
            rel="noreferrer"
            className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
          >
            <Phone className="h-3 w-3" />
            <span>Send WhatsApp Milestone Update</span>
          </a>
        </div>

        {/* Code Review Queue */}
        <div className="ent-card p-4 border-slate-200 bg-white">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-700 border border-blue-200">
              <CheckCircle2 className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Quality Assurance</p>
              <p className="text-xs font-semibold text-slate-900">{reviewTasks.length} Pull Requests in Review</p>
            </div>
          </div>
          <p className="mt-2 text-[11px] text-slate-600">
            {reviewTasks.length ? `${reviewTasks[0].title} awaiting PM acceptance.` : 'Zero tasks blocked in code review.'}
          </p>
          <button
            onClick={() => setActiveTab('projects')}
            className="mt-2.5 flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline"
          >
            <span>Inspect Task Backlog</span>
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>

      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="ent-card p-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Active Projects</span>
          <p className="mt-1 num-mono text-2xl font-extrabold text-slate-900">{activeProjects.length} Engagements</p>
          <p className="text-[10px] text-slate-500">{clients.length} Total accounts</p>
        </div>

        <div className="ent-card p-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Contract Value In Flight</span>
          <p className="mt-1 num-mono text-2xl font-extrabold text-slate-900">₹{(totalBudgetInDelivery / 100000).toFixed(2)}L</p>
          <p className="text-[10px] text-slate-500">Under active delivery</p>
        </div>

        <div className="ent-card p-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Active Tasks</span>
          <p className="mt-1 num-mono text-2xl font-extrabold text-slate-900">{allTasks.length} Sprint Tasks</p>
          <p className="text-[10px] text-slate-500">{reviewTasks.length} in code review</p>
        </div>

        <div className="ent-card p-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">On-Time Handover</span>
          <p className="mt-1 num-mono text-2xl font-extrabold text-emerald-700">94.2%</p>
          <p className="text-[10px] text-slate-500">SLA compliance</p>
        </div>
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Active Project Delivery Cards with Health Controller */}
        <div className="lg:col-span-2 ent-card p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200">
            <div className="flex items-center gap-2">
              <Briefcase className="h-4 w-4 text-slate-700" />
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Live Delivery Engagements
              </h3>
            </div>
            <button
              onClick={() => setActiveTab('projects')}
              className="text-xs font-bold text-slate-900 hover:underline flex items-center gap-1"
            >
              <span>View Full Sprints</span>
              <ChevronRight className="h-3 w-3" />
            </button>
          </div>

          <div className="space-y-3">
            {projects.map((proj) => (
              <div key={proj.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">{proj.title}</h4>
                    <p className="text-[11px] text-slate-500">
                      Client: <strong className="text-slate-800">{proj.clientCompany}</strong> • Target: <span className="font-mono text-slate-800">{proj.targetDate}</span>
                    </p>
                  </div>

                  {/* Interactive Health Selector */}
                  <div className="flex items-center gap-1.5 self-start sm:self-auto">
                    {(['On Track', 'Delayed', 'Blocked'] as const).map((h) => (
                      <button
                        key={h}
                        onClick={() => updateProjectHealth(proj.id, h)}
                        className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border transition-colors ${
                          proj.health === h
                            ? h === 'On Track'
                              ? 'border-emerald-300 bg-emerald-600 text-white'
                              : h === 'Delayed'
                              ? 'border-amber-300 bg-amber-600 text-white'
                              : 'border-rose-300 bg-rose-600 text-white'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {h}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-200/80">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-slate-900">₹{(proj.budget / 100000).toFixed(2)}L</span>
                    <span className="text-[10px] text-slate-400">•</span>
                    <span className="text-[10px] text-slate-500">{proj.milestones.length} Milestones</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-slate-700 text-[11px]">{proj.progress}%</span>
                    <div className="w-20 h-1.5 rounded-full bg-slate-200 overflow-hidden">
                      <div style={{ width: `${proj.progress}%` }} className="h-full bg-slate-900 rounded-full"></div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right 1 Col: Developer Resource Allocation Matrix */}
        <div className="ent-card p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-slate-700" />
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Engineering Capacity</h3>
            </div>
            <span className="text-[10px] font-mono text-slate-500">3 Engineers</span>
          </div>

          <div className="space-y-3">
            {developerWorkloads.map((dev) => (
              <div key={dev.name} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <img
                      src={dev.avatar}
                      alt={dev.name}
                      className="h-7 w-7 rounded-full object-cover border border-slate-200"
                    />
                    <div>
                      <p className="text-xs font-bold text-slate-900">{dev.name}</p>
                      <p className="text-[10px] text-slate-500">{dev.role}</p>
                    </div>
                  </div>
                  <span className="rounded bg-white px-2 py-0.5 text-[10px] font-bold font-mono text-slate-800 border border-slate-200">
                    {dev.activeTasks} Tasks
                  </span>
                </div>
                <div className="flex justify-between text-[10px] text-slate-500 pt-1 border-t border-slate-200/80">
                  <span>Sprint Allocation</span>
                  <span className="text-emerald-700 font-semibold">Active & Healthy</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};