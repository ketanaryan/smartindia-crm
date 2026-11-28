import React, { useState } from 'react';
import { X, CheckSquare } from 'lucide-react';
import { useCrm } from '../../context/CrmContext';

export const NewTaskModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({
  isOpen,
  onClose
}) => {
  const { projects, selectedProjectId, addTask } = useCrm();

  const [title, setTitle] = useState('');
  const [assignedTo, setAssignedTo] = useState('Amitav Ghosh');
  const [priority, setPriority] = useState<'Urgent' | 'High' | 'Medium' | 'Low'>('High');
  const [estimatedHours, setEstimatedHours] = useState('16');
  const [deadline, setDeadline] = useState(new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !selectedProjectId) return;

    addTask(selectedProjectId, {
      title,
      assignedTo,
      assignedAvatar:
        assignedTo === 'Amitav Ghosh'
          ? 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80'
          : assignedTo === 'Nidhi Bansal'
          ? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
          : 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80',
      priority,
      status: 'In Progress',
      deadline,
      estimatedHours: Number(estimatedHours) || 8,
      actualHours: 0
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 animate-in fade-in">
      <div className="relative w-full max-w-md rounded-2xl bg-white border border-slate-200 p-6 shadow-2xl space-y-5">
        
        <div className="flex items-center justify-between pb-3 border-b border-slate-200">
          <div>
            <h3 className="text-base font-bold text-slate-900">Create Sprint Task</h3>
            <p className="text-xs text-slate-500">Allocate engineering task into active milestone</p>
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
            <label className="block text-slate-600 font-semibold mb-1">Task Title / Technical Requirement</label>
            <input
              type="text"
              required
              placeholder="e.g. Implement Webhook deduplication hash check"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:border-slate-400"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Assigned Developer</label>
              <select
                value={assignedTo}
                onChange={(e) => setAssignedTo(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:border-slate-400"
              >
                <option value="Amitav Ghosh">Amitav Ghosh (Backend)</option>
                <option value="Nidhi Bansal">Nidhi Bansal (UI/UX)</option>
                <option value="Sameer Sheikh">Sameer Sheikh (Full Stack)</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Priority Level</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as any)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:border-slate-400"
              >
                <option value="Urgent">Urgent (P0 Blocker)</option>
                <option value="High">High Priority</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Estimated Hours</label>
              <input
                type="number"
                required
                value={estimatedHours}
                onChange={(e) => setEstimatedHours(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 font-mono focus:outline-none focus:border-slate-400"
              />
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Deadline Date</label>
              <input
                type="date"
                required
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 font-mono focus:outline-none focus:border-slate-400"
              />
            </div>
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
              Add Task to Sprint
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
