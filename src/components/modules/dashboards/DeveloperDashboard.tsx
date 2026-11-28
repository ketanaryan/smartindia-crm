import React from 'react';
import { 
  Briefcase, 
  CheckCircle2, 
  Clock, 
  Terminal, 
  CheckSquare, 
  ArrowRight, 
  Zap, 
  MessageSquare, 
  Code2, 
  Layers, 
  ShieldCheck, 
  ChevronRight,
  ExternalLink
} from 'lucide-react';
import { useCrm } from '../../../context/CrmContext';

export const DeveloperDashboard: React.FC = () => {
  const { 
    projects, 
    updateTaskStatus, 
    logTaskHours, 
    todayCheckedIn, 
    toggleCheckIn, 
    setActiveTab,
    selectedProjectId,
    setSelectedProjectId
  } = useCrm();

  const selectedProject = projects.find((p) => p.id === selectedProjectId) || projects[0];
  const allTasks = projects.flatMap((p) => p.tasks);
  
  // Filter developer tasks (Amitav / Sameer / Nidhi)
  const myTasks = allTasks.filter(
    (t) => t.assignedTo.includes('Amitav') || t.assignedTo.includes('Sameer') || t.assignedTo.includes('Nidhi')
  );
  const inProgressTasks = myTasks.filter((t) => t.status === 'In Progress');
  const reviewTasks = myTasks.filter((t) => t.status === 'Review');
  const completedTasks = myTasks.filter((t) => t.status === 'Completed');
  const totalActualHours = myTasks.reduce((acc, t) => acc + t.actualHours, 0);

  const taskStatuses = ['Pending', 'In Progress', 'Review', 'Completed'] as const;

  return (
    <div className="space-y-6">
      
      {/* Title & Developer Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Developer Workbench & Sprint Cockpit</h1>
            <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 border border-emerald-200">
              Developer View
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Assigned sprint tasks, live billable hours logger, and technical architecture specs.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={toggleCheckIn}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors border ${
              todayCheckedIn
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                : 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
            }`}
          >
            {todayCheckedIn ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                <span>Checked In (09:05 AM)</span>
              </>
            ) : (
              <>
                <Clock className="h-3.5 w-3.5 text-amber-600" />
                <span>Punch Check-In</span>
              </>
            )}
          </button>

          <button
            onClick={() => setActiveTab('chat')}
            className="flex items-center gap-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition-colors"
          >
            <MessageSquare className="h-3.5 w-3.5" />
            <span>Open Tech Chat</span>
          </button>
        </div>
      </div>

      {/* Action Center Alerts */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Active Shift Card */}
        <div className="ent-card p-4 border-slate-200 bg-white">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200">
              <Clock className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Daily Shift Status</p>
              <p className="text-xs font-semibold text-slate-900">
                {todayCheckedIn ? 'Shift Active (7.2 Hours Logged)' : 'Shift Inactive'}
              </p>
            </div>
          </div>
          <p className="mt-2 text-[11px] text-slate-600">
            Shift policy: 09:00 AM - 06:00 PM • Standard 8.0 billable hours expected.
          </p>
          <button
            onClick={toggleCheckIn}
            className="mt-2.5 flex items-center gap-1 text-xs font-semibold text-slate-900 hover:underline"
          >
            <span>{todayCheckedIn ? 'Punch Out / Break' : 'Punch Check-In Now'}</span>
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>

        {/* Sprint Deadline Card */}
        <div className="ent-card p-4 border-amber-200 bg-amber-50/50">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100 text-amber-800">
              <Zap className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-amber-800">Priority Deadline</p>
              <p className="text-xs font-semibold text-slate-900">GPS Socket Stream Ingestion</p>
            </div>
          </div>
          <p className="mt-2 text-[11px] text-slate-600">
            Due tomorrow for Singhania Logistics • 18h logged of 24h estimate.
          </p>
          <button
            onClick={() => setActiveTab('projects')}
            className="mt-2.5 flex items-center gap-1 text-xs font-semibold text-amber-900 hover:underline"
          >
            <span>View Ticket Scope</span>
            <ChevronRight className="h-3 w-3" />
          </button>
        </div>

        {/* Infrastructure & Telemetry Card */}
        <div className="ent-card p-4 border-slate-200 bg-white">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-800">
              <Terminal className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Live Socket Engine</p>
              <p className="text-xs font-semibold text-slate-900">38ms • ap-south-1 (Mumbai)</p>
            </div>
          </div>
          <p className="mt-2 text-[11px] text-slate-600">
            Node KVM-BOM-01 • Redis Pub/Sub cluster healthy • Zero packet drops.
          </p>
          <span className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
            <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
            <span>Cluster Operational</span>
          </span>
        </div>

      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="ent-card p-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">My Assigned Tasks</span>
          <p className="mt-1 num-mono text-2xl font-extrabold text-slate-900">{myTasks.length} Tickets</p>
          <p className="text-[10px] text-slate-500">{inProgressTasks.length} currently in progress</p>
        </div>

        <div className="ent-card p-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Hours Logged</span>
          <p className="mt-1 num-mono text-2xl font-extrabold text-slate-900">{totalActualHours}h Logged</p>
          <p className="text-[10px] text-slate-500">Across current sprint</p>
        </div>

        <div className="ent-card p-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Pending Code Reviews</span>
          <p className="mt-1 num-mono text-2xl font-extrabold text-blue-700">{reviewTasks.length} PRs</p>
          <p className="text-[10px] text-slate-500">Awaiting PM signoff</p>
        </div>

        <div className="ent-card p-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Completed Sprints</span>
          <p className="mt-1 num-mono text-2xl font-extrabold text-emerald-700">{completedTasks.length} Tasks</p>
          <p className="text-[10px] text-slate-500">100% test coverage</p>
        </div>
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: My Active Sprint Task Cards */}
        <div className="lg:col-span-2 ent-card p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200">
            <div className="flex items-center gap-2">
              <CheckSquare className="h-4 w-4 text-slate-700" />
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                My Active Sprint Backlog
              </h3>
            </div>
            <span className="text-[10px] font-mono text-slate-500">{myTasks.length} Active Tickets</span>
          </div>

          <div className="space-y-3">
            {myTasks.map((task) => {
              const proj = projects.find((p) => p.id === task.projectId);
              return (
                <div key={task.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${
                          task.priority === 'Urgent' ? 'border-rose-200 bg-rose-50 text-rose-800' :
                          task.priority === 'High' ? 'border-amber-200 bg-amber-50 text-amber-800' :
                          'border-slate-200 bg-slate-100 text-slate-700'
                        }`}>
                          {task.priority}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">Due: {task.deadline}</span>
                      </div>
                      <h4 className="text-xs font-bold text-slate-900">{task.title}</h4>
                      <p className="text-[11px] text-slate-500">
                        Project: <strong className="text-slate-800">{proj?.title || 'Core Delivery'}</strong> ({proj?.clientCompany})
                      </p>
                    </div>

                    <span className={`rounded px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider border shrink-0 ${
                      task.status === 'Completed' ? 'border-emerald-200 bg-emerald-50 text-emerald-800' :
                      task.status === 'Review' ? 'border-blue-200 bg-blue-50 text-blue-800' :
                      task.status === 'In Progress' ? 'border-amber-200 bg-amber-50 text-amber-800' :
                      'border-slate-200 bg-slate-100 text-slate-700'
                    }`}>
                      {task.status}
                    </span>
                  </div>

                  {/* Hours Logger and Status Advance Row */}
                  <div className="pt-2 border-t border-slate-200/80 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-slate-700 text-[11px]">
                        <strong>{task.actualHours}h</strong> / {task.estimatedHours}h est
                      </span>
                      <button
                        onClick={() => proj && logTaskHours(proj.id, task.id, 1)}
                        className="rounded border border-slate-200 bg-white hover:bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700 shadow-2xs transition-colors"
                        title="Quick log 1 hour for this ticket"
                      >
                        +1h
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      {task.status !== 'Completed' && (
                        <button
                          onClick={() => {
                            if (!proj) return;
                            const nextStatus = taskStatuses[taskStatuses.indexOf(task.status) + 1];
                            updateTaskStatus(proj.id, task.id, nextStatus);
                          }}
                          className="flex items-center gap-1 text-[11px] font-bold text-slate-900 hover:text-blue-600 transition-colors"
                        >
                          <span>Advance Status</span>
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right 1 Col: Tech Stack & Architecture Specs */}
        <div className="ent-card p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200">
            <div className="flex items-center gap-2">
              <Code2 className="h-4 w-4 text-slate-700" />
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Project Tech Stack</h3>
            </div>
            <span className="text-[10px] font-mono text-slate-500">Active</span>
          </div>

          <div className="space-y-3">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <p className="text-xs font-bold text-slate-900">{selectedProject.title}</p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {selectedProject.techStack.map((tech) => (
                  <span key={tech} className="rounded bg-white px-2 py-0.5 text-[10px] font-mono font-bold text-slate-800 border border-slate-200">
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 p-3 space-y-2 text-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">MinIO S3 Architecture Specs</span>
              <p className="text-[11px] text-slate-600">
                Encrypted object store with OpenAPI v3 specs and Redis streams schema.
              </p>
              <button
                onClick={() => setActiveTab('chat')}
                className="w-full mt-1 flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 py-1.5 text-xs font-semibold text-slate-800 transition-colors"
              >
                <Terminal className="h-3.5 w-3.5 text-slate-500" />
                <span>Open Dev Socket Stream</span>
              </button>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};