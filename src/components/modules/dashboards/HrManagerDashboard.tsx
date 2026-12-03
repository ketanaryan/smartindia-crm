import React from 'react';
import { 
  Users2, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  Check, 
  X, 
  Plus, 
  Calendar, 
  UserCheck, 
  ChevronRight, 
  Briefcase 
} from 'lucide-react';
import { useCrm } from '../../../context/CrmContext';

interface HrManagerDashboardProps {
  onOpenLeaveModal?: () => void;
}

export const HrManagerDashboard: React.FC<HrManagerDashboardProps> = ({
  onOpenLeaveModal
}) => {
  const { 
    employees, 
    attendance, 
    leaveRequests, 
    approveLeave, 
    rejectLeave, 
    setActiveTab 
  } = useCrm();

  const presentCount = attendance.length;
  const lateCount = attendance.filter((a) => a.exception === 'Late Arrival').length;
  const pendingLeaves = leaveRequests.filter((l) => l.status === 'Pending');

  return (
    <div className="space-y-6">
      
      {/* Title & HR Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">People Operations & Attendance Command</h1>
            <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 border border-emerald-200">
              HR Manager View
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time staff attendance ledger, shift adherence policies, and employee leave requests sign-off.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {onOpenLeaveModal && (
            <button
              onClick={onOpenLeaveModal}
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition-colors"
            >
              <Calendar className="h-4 w-4 text-slate-500" />
              <span>Apply Staff Leave</span>
            </button>
          )}

          <button
            onClick={() => setActiveTab('hr')}
            className="flex items-center gap-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>Manage HR Directory</span>
          </button>
        </div>
      </div>

      {/* Action Center Alerts */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Pending Leave Approval Card */}
        <div className={`ent-card p-4 ${pendingLeaves.length ? 'border-amber-200 bg-amber-50/50' : 'border-emerald-200 bg-emerald-50/50'}`}>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2.5">
              <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${pendingLeaves.length ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}`}>
                <AlertTriangle className="h-4 w-4" />
              </div>
              <div>
                <p className={`text-[10px] font-bold uppercase tracking-wider ${pendingLeaves.length ? 'text-amber-800' : 'text-emerald-800'}`}>
                  Leave Approval Queue
                </p>
                <p className="text-xs font-semibold text-slate-900">
                  {pendingLeaves.length ? `${pendingLeaves.length} Request Awaiting Approval` : 'All Requests Processed'}
                </p>
              </div>
            </div>
          </div>
          {pendingLeaves.length ? (
            <div className="mt-2.5 space-y-2">
              <p className="text-[11px] text-slate-700">
                <strong>{pendingLeaves[0].employeeName}</strong>: {pendingLeaves[0].type} ({pendingLeaves[0].days} days)
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => approveLeave(pendingLeaves[0].id)}
                  className="flex-1 flex items-center justify-center gap-1 rounded bg-emerald-600 hover:bg-emerald-500 py-1 text-[10px] font-bold text-white shadow-2xs transition-colors"
                >
                  <Check className="h-3 w-3" />
                  <span>Approve (-{pendingLeaves[0].days}d)</span>
                </button>
                <button
                  onClick={() => rejectLeave(pendingLeaves[0].id)}
                  className="flex-1 flex items-center justify-center gap-1 rounded border border-slate-200 bg-white hover:bg-slate-50 py-1 text-[10px] font-bold text-rose-700 transition-colors"
                >
                  <X className="h-3 w-3" />
                  <span>Decline</span>
                </button>
              </div>
            </div>
          ) : (
            <p className="mt-2 text-[11px] text-slate-600">
              Zero pending leave requests in queue. Staff leave balances synchronized.
            </p>
          )}
        </div>

        {/* Shift Exception Flag */}
        <div className="ent-card p-4 border-slate-200 bg-white">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-700 border border-amber-200">
              <Clock className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Shift Exceptions Today</p>
              <p className="text-xs font-semibold text-slate-900">{lateCount} Late Arrivals (&gt;15m)</p>
            </div>
          </div>
          <p className="mt-2 text-[11px] text-slate-600">
            Automated punch policy: Check-in after 09:15 AM flagged for manager review.
          </p>
          <button
            onClick={() => setActiveTab('hr')}
            className="mt-2.5 flex items-center gap-1 text-xs font-semibold text-slate-900 hover:underline"
          >
            <span>Inspect Daily Ledger</span>
            <ChevronRight className="h-3 w-3" />
          </button>
        </div>

        {/* Headcount Cadence */}
        <div className="ent-card p-4 border-slate-200 bg-white">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-800">
              <Users2 className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Headcount Capacity</p>
              <p className="text-xs font-semibold text-slate-900">{employees.length} Staff Enrolled</p>
            </div>
          </div>
          <p className="mt-2 text-[11px] text-slate-600">
            6 core departments active: Engineering, Sales, Operations, Design, Finance, HR.
          </p>
          <button
            onClick={() => setActiveTab('hr')}
            className="mt-2.5 flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
          >
            <span>View Staff Directory</span>
            <ChevronRight className="h-3 w-3" />
          </button>
        </div>

      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="ent-card p-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Total Staff</span>
          <p className="mt-1 num-mono text-2xl font-extrabold text-slate-900">{employees.length} Employees</p>
          <p className="text-[10px] text-slate-500">All contracts active</p>
        </div>

        <div className="ent-card p-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Present Today</span>
          <p className="mt-1 num-mono text-2xl font-extrabold text-emerald-700">{presentCount} Present</p>
          <p className="text-[10px] text-slate-500">{Math.round((presentCount / employees.length) * 100)}% attendance</p>
        </div>

        <div className="ent-card p-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Late Arrivals</span>
          <p className="mt-1 num-mono text-2xl font-extrabold text-amber-700">{lateCount} Flagged</p>
          <p className="text-[10px] text-slate-500">Shift exceptions</p>
        </div>

        <div className="ent-card p-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Pending Approvals</span>
          <p className="mt-1 num-mono text-2xl font-extrabold text-slate-900">
            {pendingLeaves.length} {pendingLeaves.length === 1 ? 'Request' : 'Requests'}
          </p>
          <p className="text-[10px] text-slate-500">Awaiting HR signoff</p>
        </div>
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Daily Attendance Ledger */}
        <div className="lg:col-span-2 ent-card p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-slate-700" />
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Today's Real-Time Attendance Ledger
              </h3>
            </div>
            <span className="text-[10px] font-mono text-slate-500">Shift: 09:00 - 18:00</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 text-[10px] font-bold uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-4">Employee</th>
                  <th className="py-2.5 px-3">Punch In</th>
                  <th className="py-2.5 px-3 text-right">Hours</th>
                  <th className="py-2.5 px-3">IP Address</th>
                  <th className="py-2.5 px-4 text-right">Exception</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {attendance.map((rec) => (
                  <tr key={rec.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-semibold text-slate-900">{rec.employeeName}</td>
                    <td className="py-3 px-3 font-mono">{rec.checkIn}</td>
                    <td className="py-3 px-3 font-mono text-right font-bold">{rec.workingHours}h</td>
                    <td className="py-3 px-3 font-mono text-slate-400 text-[11px]">{rec.ipAddress}</td>
                    <td className="py-3 px-4 text-right">
                      <span className={`rounded px-2 py-0.5 text-[9px] font-bold border ${
                        rec.exception === 'On Time' ? 'border-emerald-200 bg-emerald-50 text-emerald-800' :
                        'border-amber-200 bg-amber-50 text-amber-800'
                      }`}>
                        {rec.exception}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right 1 Col: Department Headcount Matrix */}
        <div className="ent-card p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200">
            <div className="flex items-center gap-2">
              <Briefcase className="h-4 w-4 text-slate-700" />
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Staff Distribution</h3>
            </div>
            <span className="text-[10px] font-mono text-slate-500">{employees.length} People</span>
          </div>

          <div className="space-y-3">
            {[...new Set(employees.map((e) => e.department))].map((dept) => {
              const count = employees.filter((e) => e.department === dept).length;
              return { dept, count, percent: Math.round((count / employees.length) * 100) };
            }).map((d) => (
              <div key={d.dept} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <div className="flex justify-between text-xs font-bold text-slate-900">
                  <span>{d.dept}</span>
                  <span className="font-mono">{d.count} Staff</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-200 overflow-hidden">
                  <div style={{ width: `${d.percent}%` }} className="h-full bg-slate-900 rounded-full"></div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};