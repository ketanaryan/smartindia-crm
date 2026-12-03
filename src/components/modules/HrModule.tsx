import React, { useState } from 'react';
import { 
  Users2, 
  Clock, 
  Calendar, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  ShieldCheck, 
  Plus, 
  Briefcase, 
  Phone, 
  Mail, 
  FileText,
  UserCheck,
  Check,
  X,
  UserPlus
} from 'lucide-react';
import { useCrm } from '../../context/CrmContext';
import { NewEmployeeModal } from '../modals/NewEmployeeModal';
import { Avatar } from '../ui/Avatar';

export const HrModule: React.FC<{ onOpenLeaveModal: () => void }> = ({ onOpenLeaveModal }) => {
  const { 
    employees, 
    attendance, 
    leaveRequests, 
    todayCheckedIn, 
    toggleCheckIn, 
    approveLeave, 
    rejectLeave, 
    currentUser,
    currentRole
  } = useCrm();

  const canManageLeaves = ['Super Admin', 'HR Manager', 'Project Manager'].includes(currentRole);

  const [activeTab, setActiveTab] = useState<'attendance' | 'directory' | 'leaves'>('attendance');
  const [isNewEmpModalOpen, setIsNewEmpModalOpen] = useState(false);
  const [attendanceFilter, setAttendanceFilter] = useState<'ALL' | 'Late Arrival' | 'On Time'>('ALL');

  const filteredAttendance = attendance.filter((a) => {
    if (attendanceFilter === 'ALL') return true;
    return a.exception === attendanceFilter;
  });

  const presentCount = attendance.length;
  const lateCount = attendance.filter((a) => a.exception === 'Late Arrival').length;
  const pendingLeavesCount = leaveRequests.filter((l) => l.status === 'Pending').length;

  return (
    <div className="space-y-6">
      
      {/* Title & HR Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">HR & Workforce Operations</h1>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700 border border-slate-200">
              Web Check-in
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Daily web attendance kiosk, automated late exceptions, and employee leave approval portal.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            onClick={() => setIsNewEmpModalOpen(true)}
            className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors whitespace-nowrap shrink-0"
          >
            <UserPlus className="h-4 w-4 text-slate-500 shrink-0" />
            <span>Onboard Staff</span>
          </button>

          <button
            onClick={toggleCheckIn}
            className={`flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
              todayCheckedIn
                ? 'bg-rose-50 text-rose-800 border border-rose-200 hover:bg-rose-100'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white'
            }`}
          >
            <Clock className="h-4 w-4 shrink-0" />
            <span>{todayCheckedIn ? 'Punch Check-Out' : 'Punch Check-In (Web Kiosk)'}</span>
          </button>

          <button
            onClick={onOpenLeaveModal}
            className="flex items-center gap-1.5 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] px-4 py-2 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4 shrink-0" />
            <span>Apply Leave / Permission</span>
          </button>
        </div>
      </div>

      {/* Workforce Telemetry Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="ent-card p-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Total Workforce</span>
          <p className="mt-1 num-mono text-2xl font-extrabold text-slate-900">{employees.length} Staff</p>
          <p className="text-[10px] text-slate-500">Across {new Set(employees.map((e) => e.department)).size} departments</p>
        </div>

        <div className="ent-card p-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Present Today</span>
          <p className="mt-1 num-mono text-2xl font-extrabold text-emerald-700">{presentCount} Present</p>
          <p className="text-[10px] text-slate-500">{Math.round((presentCount / employees.length) * 100)}% attendance</p>
        </div>

        <div className="ent-card p-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Late Arrivals (&gt;15m)</span>
          <p className="mt-1 num-mono text-2xl font-extrabold text-amber-700">{lateCount} Flagged</p>
          <p className="text-[10px] text-slate-500">Shift policy exceptions</p>
        </div>

        <div className="ent-card p-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Pending Leave Approvals</span>
          <p className="mt-1 num-mono text-2xl font-extrabold text-slate-900">
            {pendingLeavesCount} {pendingLeavesCount === 1 ? 'Request' : 'Requests'}
          </p>
          <p className="text-[10px] text-slate-500">Awaiting manager sign-off</p>
        </div>
      </div>

      {/* Sub-tab Navigation */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-1">
        {[
          { key: 'attendance', label: 'Daily Attendance Ledger', count: attendance.length },
          { key: 'leaves', label: 'Leave & Permission Requests', count: pendingLeavesCount },
          { key: 'directory', label: 'Employee Staff Directory', count: employees.length }
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as any)}
            className={`flex items-center gap-2 px-3.5 py-2 text-xs font-bold transition-all border-b-2 ${
              activeTab === tab.key
                ? 'border-slate-900 text-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <span>{tab.label}</span>
            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-mono text-slate-600">
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* View 1: Daily Attendance Ledger */}
      {activeTab === 'attendance' && (
        <div className="ent-card overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Today's Attendance & Shift Log</h3>
              <p className="text-[11px] text-slate-500">Shift standard: 09:00 AM - 06:00 PM (8.0 hours expected)</p>
            </div>
            
            {/* Filter pills */}
            <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-lg self-start sm:self-auto">
              {(['ALL', 'Late Arrival', 'On Time'] as const).map((filter) => (
                <button
                  key={filter}
                  onClick={() => setAttendanceFilter(filter)}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                    attendanceFilter === filter
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {filter === 'ALL' ? `All (${attendance.length})` : filter === 'Late Arrival' ? `Late (${lateCount})` : `On Time (${attendance.length - lateCount})`}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 text-[10px] font-bold uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-4">Employee</th>
                  <th className="py-2.5 px-3">Punch In Time</th>
                  <th className="py-2.5 px-3">Logged Hours</th>
                  <th className="py-2.5 px-3">IP & Network</th>
                  <th className="py-2.5 px-4 text-right">Exception Flag</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredAttendance.map((rec) => (
                  <tr key={rec.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 font-semibold text-slate-900">
                      {rec.employeeName}
                    </td>
                    <td className="py-3 px-3 font-mono text-slate-800">
                      {rec.checkIn}
                    </td>
                    <td className="py-3 px-3 font-mono text-slate-900 font-bold">
                      {rec.workingHours.toFixed(1)} hrs
                    </td>
                    <td className="py-3 px-3 font-mono text-[11px] text-slate-500">
                      {rec.ipAddress}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <span
                        className={`rounded px-2 py-0.5 text-[10px] font-bold border ${
                          rec.exception === 'On Time'
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                            : 'border-amber-200 bg-amber-50 text-amber-800'
                        }`}
                      >
                        {rec.exception}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* View 2: Leave & Permission Requests */}
      {activeTab === 'leaves' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {leaveRequests.map((leave) => (
              <div
                key={leave.id}
                className="ent-card p-5 space-y-3.5"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      {leave.type}
                    </span>
                    <h4 className="text-sm font-bold text-slate-900 mt-0.5">{leave.employeeName}</h4>
                    <p className="text-[11px] text-slate-500 font-mono">Applied: {leave.appliedOn}</p>
                  </div>

                  <span
                    className={`rounded px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider border ${
                      leave.status === 'Approved'
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                        : leave.status === 'Rejected'
                        ? 'border-rose-200 bg-rose-50 text-rose-800'
                        : 'border-amber-200 bg-amber-50 text-amber-800'
                    }`}
                  >
                    {leave.status}
                  </span>
                </div>

                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1 text-xs">
                  <div className="flex justify-between text-[11px] text-slate-600">
                    <span>Duration: <strong className="text-slate-900 font-mono">{leave.days} day(s)</strong></span>
                    <span>Dates: <strong className="text-slate-900 font-mono">{leave.startDate} to {leave.endDate}</strong></span>
                  </div>
                  <p className="text-slate-700 pt-1 border-t border-slate-200/80 italic">
                    "{leave.reason}"
                  </p>
                </div>

                {leave.status === 'Pending' ? (
                  canManageLeaves ? (
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        onClick={() => approveLeave(leave.id)}
                        className="flex-1 flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 py-2 text-xs font-bold text-white transition-colors shadow-xs"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>Approve Leave</span>
                      </button>
                      <button
                        onClick={() => rejectLeave(leave.id)}
                        className="flex-1 flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 py-2 text-xs font-bold text-rose-700 transition-colors"
                      >
                        <X className="h-3.5 w-3.5" />
                        <span>Decline</span>
                      </button>
                    </div>
                  ) : (
                    <div className="pt-1">
                      <div className="w-full py-2 px-3 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-amber-800 font-medium text-center">
                        Switch role to HR Manager or Super Admin to sign off on leave requests.
                      </div>
                    </div>
                  )
                ) : (
                  <p className="text-[11px] text-slate-500 font-mono">
                    Manager Note: {leave.managerComment || 'Processed.'}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* View 3: Employee Directory */}
      {activeTab === 'directory' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {employees.map((emp) => (
            <div
              key={emp.id}
              className="ent-card p-5 space-y-4"
            >
              <div className="flex items-center gap-3">
                <Avatar
                  src={emp.avatar}
                  name={emp.name}
                  className="h-12 w-12 text-sm"
                />
                <div>
                  <h4 className="text-sm font-bold text-slate-900">{emp.name}</h4>
                  <p className="text-xs text-slate-600">{emp.designation}</p>
                  <p className="text-[10px] text-slate-500">{emp.department} • Reports to {emp.reportingManager}</p>
                </div>
              </div>

              <div className="space-y-1.5 text-xs text-slate-600 border-t border-b border-slate-100 py-3">
                <div className="flex justify-between">
                  <span>PAN Number:</span>
                  <span className="font-mono text-slate-900">{emp.panNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span>Work Email:</span>
                  <span className="text-slate-900">{emp.email}</span>
                </div>
                <div className="flex justify-between">
                  <span>Mobile:</span>
                  <span className="font-mono text-slate-900">{emp.phone}</span>
                </div>
              </div>

              {/* Leave Ledger */}
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Leave Balance Ledger</span>
                <div className="grid grid-cols-3 gap-2 text-center pt-1">
                  <div className="p-2 rounded-lg bg-slate-50 border border-slate-200">
                    <p className="text-[10px] text-slate-500">Casual</p>
                    <p className="font-mono font-bold text-xs text-slate-900">{emp.leaves.casualRemaining}/{emp.leaves.casualTotal}</p>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-50 border border-slate-200">
                    <p className="text-[10px] text-slate-500">Sick</p>
                    <p className="font-mono font-bold text-xs text-slate-900">{emp.leaves.sickRemaining}/{emp.leaves.sickTotal}</p>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-50 border border-slate-200">
                    <p className="text-[10px] text-slate-500">Earned</p>
                    <p className="font-mono font-bold text-xs text-slate-900">{emp.leaves.earnedRemaining}/{emp.leaves.earnedTotal}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Onboard New Staff Modal */}
      <NewEmployeeModal
        isOpen={isNewEmpModalOpen}
        onClose={() => setIsNewEmpModalOpen(false)}
      />

    </div>
  );
};
