import React, { useState } from 'react';
import { X, Sliders, ArrowRight } from 'lucide-react';
import { useCrm } from '../../context/CrmContext';

export const AddFieldMappingModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
}> = ({ isOpen, onClose }) => {
  const { addFieldMapping } = useCrm();

  const [metaField, setMetaField] = useState('');
  const [crmField, setCrmField] = useState('requirements');
  const [description, setDescription] = useState('');
  const [required, setRequired] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!metaField.trim() || !crmField.trim()) return;

    addFieldMapping({
      metaField: metaField.trim().toLowerCase().replace(/\s+/g, '_'),
      crmField: crmField.trim(),
      description: description.trim() || 'Custom Meta instant form field mapping',
      required
    });

    setMetaField('');
    setDescription('');
    setRequired(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4 animate-in fade-in">
      <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-white shadow-xs">
              <Sliders className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Add Meta Field Mapping</h3>
              <p className="text-xs text-slate-500">Map Facebook/IG form questions to CRM columns</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">Meta Form Field Key *</label>
            <input
              type="text"
              required
              placeholder="e.g. annual_turnover, team_size, city"
              value={metaField}
              onChange={(e) => setMetaField(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-slate-400 font-mono"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">Target CRM Column *</label>
            <select
              value={crmField}
              onChange={(e) => setCrmField(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-slate-400 font-mono"
            >
              <option value="requirements">leads.requirements (Appends to Scope)</option>
              <option value="dealValue">leads.dealValue (Budget Amount)</option>
              <option value="company">leads.company (Company Name)</option>
              <option value="phone">leads.phone (Contact Mobile)</option>
              <option value="email">leads.email (Email Address)</option>
              <option value="name">leads.name (Full Name)</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">Description</label>
            <input
              type="text"
              placeholder="e.g. Maps lead team size response"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-slate-400"
            />
          </div>

          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="reqCheck"
              checked={required}
              onChange={(e) => setRequired(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-0"
            />
            <label htmlFor="reqCheck" className="text-xs text-slate-700 cursor-pointer">
              Enforce field validation (Reject payload if empty)
            </label>
          </div>

          {/* Footer Buttons */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-slate-900 hover:bg-slate-800 px-4 py-2 text-xs font-semibold text-white shadow-xs"
            >
              Save Mapping Rule
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
