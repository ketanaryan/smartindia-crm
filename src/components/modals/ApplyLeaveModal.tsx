import React, { useState } from 'react';
import { X, Calendar } from 'lucide-react';
import { useCrm } from '../../context/CrmContext';

export const ApplyLeaveModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({
  isOpen,
  onClose
}) => {
  const { currentUser, submitLeave } = useCrm();

  const [type, setType] = useState<'Casual Leave' | 'Sick Leave' | 'Earned Leave' | '2-Hour Permission'>('Casual Leave');
  const [startDate, setStartDate] = useState(new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
  const [days, setDays] = useState('2');
  const [reason, setReason] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason) return;

    submitLeave({
      employeeId: currentUser.id,
      employeeName: currentUser.name,
      type,
      startDate,
      endDate,
      days: Number(days) || 1,
      reason
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 animate-in fade-in">
      <div className="relative w-full max-w-md rounded-2xl bg-white border border-slate-200 p-6 shadow-2xl space-y-5">
        
        <div className="flex items-center justify-between pb-3 border-b border-slate-200">
          <div>
            <h3 className="text-base font-bold text-slate-900">Apply for Leave / Permission</h3>
            <p className="text-xs text-slate-500">Formal submission to Reporting Manager</p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block text-slate-600 font-semibold mb-1">Leave Category</label>
            <select
              value={type}
              onChange={(e) => {
                const val = e.target.value as any;
                setType(val);
                if (val === '2-Hour Permission') setDays('0.25');
              }}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:border-slate-400"
            >
              <option value="Casual Leave">Casual Leave (CL)</option>
              <option value="Sick Leave">Sick Leave (SL)</option>
              <option value="Earned Leave">Earned Leave (EL)</option>
              <option value="2-Hour Permission">2-Hour Short Permission</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Start Date</label>
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 font-mono focus:outline-none focus:border-slate-400"
              />
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-1">End Date</label>
              <input
                type="date"
                required
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 font-mono focus:outline-none focus:border-slate-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-600 font-semibold mb-1">Total Days / Fraction</label>
            <input
              type="number"
              step="0.25"
              required
              value={days}
              onChange={(e) => setDays(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 font-mono focus:outline-none focus:border-slate-400"
            />
          </div>

          <div>
            <label className="block text-slate-600 font-semibold mb-1">Purpose / Reason</label>
            <textarea
              rows={3}
              required
              placeholder="State reason for absence..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-slate-400"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-4 py-2 text-slate-600 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-slate-900 hover:bg-slate-800 px-5 py-2 font-bold text-white shadow-xs transition-colors"
            >
              Submit Application
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
