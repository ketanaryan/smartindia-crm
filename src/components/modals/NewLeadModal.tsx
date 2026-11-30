import React, { useState } from 'react';
import { X, Plus, Building2, User, Mail, Phone, DollarSign } from 'lucide-react';
import { useCrm } from '../../context/CrmContext';
import { LeadStage } from '../../types';

export const NewLeadModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({
  isOpen,
  onClose
}) => {
  const { addNewLead } = useCrm();

  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('+91 ');
  const [dealValue, setDealValue] = useState('');
  const [source, setSource] = useState<'Meta Ads' | 'Instagram Direct' | 'Website Form' | 'Referral'>('Meta Ads');
  const [requirements, setRequirements] = useState('');
  const [assignedTo, setAssignedTo] = useState('Ananya Roy');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !company) return;

    addNewLead({
      name,
      company,
      email,
      phone,
      dealValue: Number(dealValue) || 250000,
      source,
      requirements: requirements || 'Custom enterprise software requirements.',
      stage: 'New Lead',
      assignedTo,
      assignedAvatar:
        assignedTo === 'Ananya Roy'
          ? 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80'
          : 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80'
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 animate-in fade-in">
      <div className="relative w-full max-w-lg rounded-2xl bg-white border border-slate-200 p-6 shadow-2xl space-y-5">
        
        <div className="flex items-center justify-between pb-3 border-b border-slate-200">
          <div>
            <h3 className="text-base font-bold text-slate-900">Capture Inbound Opportunity</h3>
            <p className="text-xs text-slate-500">Record a new qualified prospect into the pipeline</p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-600 font-semibold mb-1">
                Contact Person Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Ramesh Chandra"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:border-slate-400"
              />
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-1">
                Company / Organization <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Chandra Steel Corp"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:border-slate-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-600 font-semibold mb-1">
                Mobile / WhatsApp <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="+91 98200 00000"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 font-mono focus:outline-none focus:border-slate-400"
              />
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-1">
                Email Address <span className="text-rose-500">*</span>
              </label>
              <input
                type="email"
                required
                placeholder="contact@company.in"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:border-slate-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-600 font-semibold mb-1">
                Estimated Deal Value (₹ INR) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                required
                min={1000}
                placeholder="e.g. 350000"
                value={dealValue}
                onChange={(e) => setDealValue(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 font-mono focus:outline-none focus:border-slate-400"
              />
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Acquisition Source</label>
              <select
                value={source}
                onChange={(e) => setSource(e.target.value as any)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:border-slate-400"
              >
                <option value="Meta Ads">Meta Ads (Facebook / Instagram)</option>
                <option value="Website Form">Direct Website Form</option>
                <option value="Referral">Partner Referral</option>
                <option value="Instagram Direct">Instagram Direct</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-slate-600 font-semibold mb-1">Assigned Sales Representative</label>
            <select
              value={assignedTo}
              onChange={(e) => setAssignedTo(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:border-slate-400"
            >
              <option value="Ananya Roy">Ananya Roy (VP Enterprise Sales)</option>
              <option value="Rohan Mehta">Rohan Mehta (Senior Account Exec)</option>
              <option value="Kavita Patel">Kavita Patel (Key Accounts)</option>
            </select>
          </div>

          <div>
            <label className="block text-slate-600 font-semibold mb-1">Requirements & Functional Scope</label>
            <textarea
              rows={3}
              placeholder="Detail client specifications, integrations, timeline constraints..."
              value={requirements}
              onChange={(e) => setRequirements(e.target.value)}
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
              Create Opportunity
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
