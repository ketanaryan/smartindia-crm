import React, { useState } from 'react';
import { 
  X, 
  Building2, 
  User, 
  Mail, 
  Phone, 
  FileCheck, 
  MapPin, 
  ReceiptIndianRupee, 
  ShieldCheck, 
  Sparkles,
  Layers,
  ArrowRight
} from 'lucide-react';
import { useCrm } from '../../context/CrmContext';

interface NewClientOnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NewClientOnboardingModal: React.FC<NewClientOnboardingModalProps> = ({
  isOpen,
  onClose
}) => {
  const { onboardClient, employees } = useCrm();

  const [companyName, setCompanyName] = useState('');
  const [clientSpoc, setClientSpoc] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('+91 ');
  const [gstin, setGstin] = useState('');
  const [address, setAddress] = useState('');
  const [industry, setIndustry] = useState('Logistics & Supply Chain');
  const [totalContractValue, setTotalContractValue] = useState(500000);
  const [advancePercent, setAdvancePercent] = useState(40);
  const [accountManager, setAccountManager] = useState('');
  const [techStackStr, setTechStackStr] = useState('');
  const [enablePortal, setEnablePortal] = useState(true);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim() || !clientSpoc.trim()) return;

    const stack = techStackStr
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    onboardClient(
      {
        companyName: companyName.trim(),
        clientSpoc: clientSpoc.trim(),
        email: email.trim(),
        phone: phone.trim(),
        gstin: gstin.trim().toUpperCase() || 'PENDING',
        address: address.trim() || 'Not provided',
        industry,
        portalAccessEnabled: enablePortal,
        portalLoginUsername: `client.${companyName.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
        accountManager: accountManager || employees[0]?.name || 'Unassigned',
        totalContractValue: Number(totalContractValue),
        activeProjectsCount: 1,
        status: 'Active'
      },
      {
        title: `${companyName} Digital Delivery Engine`,
        techStack: stack,
        initialAdvancePercent: advancePercent
      }
    );

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4 animate-in fade-in overflow-y-auto">
      <div className="relative w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 my-8">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Enterprise Client Onboarding</h3>
              <p className="text-xs text-slate-500">
                Setup client legal account, kickoff delivery project, and generate initial GST tax invoice.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          
          {/* Section 1: Legal Entity Details */}
          <div className="rounded-xl bg-slate-50 p-4 border border-slate-200 space-y-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Legal Entity & GSTIN</span>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Company Legal Name *</label>
                <input
                  type="text"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="e.g. Mahavir Express Logistics Ltd"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-slate-900 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Industry Sector</label>
                <select
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-slate-900 focus:outline-hidden"
                >
                  <option value="Logistics & Supply Chain">Logistics & Supply Chain</option>
                  <option value="Financial Services & NBFC">Financial Services & NBFC</option>
                  <option value="Healthcare & Diagnostics">Healthcare & Diagnostics</option>
                  <option value="E-Commerce & D2C Brands">E-Commerce & D2C Brands</option>
                  <option value="Manufacturing & Industrial">Manufacturing & Industrial</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">GSTIN (15 Digits)</label>
                <input
                  type="text"
                  value={gstin}
                  onChange={(e) => setGstin(e.target.value.toUpperCase())}
                  placeholder="27AAACS1429B1Z8"
                  maxLength={15}
                  className="w-full font-mono rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-slate-900 focus:outline-hidden uppercase"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Registered Address</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="MIDC Industrial Area, Navi Mumbai 400705"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-slate-900 focus:outline-hidden"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Primary Client SPOC Contact */}
          <div className="rounded-xl bg-slate-50 p-4 border border-slate-200 space-y-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Primary Client Point-of-Contact (SPOC)</span>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">SPOC Full Name *</label>
                <input
                  type="text"
                  required
                  value={clientSpoc}
                  onChange={(e) => setClientSpoc(e.target.value)}
                  placeholder="e.g. Ramesh Chandra"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-slate-900 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Work Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ramesh@mahavirexpress.in"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-slate-900 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Phone / WhatsApp</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98200 12345"
                  className="w-full font-mono rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-slate-900 focus:outline-hidden"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Commercial Terms & Initial Billing */}
          <div className="rounded-xl bg-slate-50 p-4 border border-slate-200 space-y-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Commercial Contract & Advance Invoice</span>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Total Contract (INR ₹) *</label>
                <input
                  type="number"
                  required
                  min="0"
                  step="5000"
                  value={totalContractValue}
                  onChange={(e) => setTotalContractValue(Number(e.target.value))}
                  className="w-full font-mono rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-slate-900 focus:outline-hidden font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Advance Retainer (%)</label>
                <select
                  value={advancePercent}
                  onChange={(e) => setAdvancePercent(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-slate-900 focus:outline-hidden"
                >
                  <option value={30}>30% Advance (₹{Math.round(totalContractValue * 0.3).toLocaleString('en-IN')})</option>
                  <option value={40}>40% Advance (₹{Math.round(totalContractValue * 0.4).toLocaleString('en-IN')})</option>
                  <option value={50}>50% Advance (₹{Math.round(totalContractValue * 0.5).toLocaleString('en-IN')})</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Assigned Account Manager</label>
                <select
                  value={accountManager}
                  onChange={(e) => setAccountManager(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-slate-900 focus:outline-hidden"
                >
                  <option value="">Select a staff member</option>
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.name}>
                      {emp.name} ({emp.department})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Implementation Tech Stack</label>
              <input
                type="text"
                value={techStackStr}
                onChange={(e) => setTechStackStr(e.target.value)}
                placeholder="Next.js 14, PostgreSQL, Socket.io, Tailwind"
                className="w-full font-mono text-xs rounded-lg border border-slate-200 px-3 py-2 focus:border-slate-900 focus:outline-hidden"
              />
            </div>

            <div className="pt-2 flex items-center justify-between border-t border-slate-200">
              <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-800">
                <input
                  type="checkbox"
                  checked={enablePortal}
                  onChange={(e) => setEnablePortal(e.target.checked)}
                  className="rounded border-slate-300 text-slate-900 focus:ring-slate-900"
                />
                <span>Generate Client Self-Service Portal Access</span>
              </label>
              <span className="text-[10px] font-mono text-slate-500">SAC: 998314 • 18% GST Auto-Calculated</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-2 rounded-lg bg-slate-900 hover:bg-slate-800 px-5 py-2 text-xs font-bold text-white shadow-sm transition-colors"
            >
              <span>Onboard Client & Generate Kickoff</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};