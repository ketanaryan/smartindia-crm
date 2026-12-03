import React, { useState } from 'react';
import { 
  Kanban, 
  Plus, 
  Search, 
  Filter, 
  Phone, 
  Mail, 
  Clock, 
  UserCheck, 
  Building2, 
  ChevronRight, 
  ChevronLeft, 
  X, 
  CheckCircle2, 
  AlertCircle,
  MessageSquare,
  Calendar,
  Share2,
  DollarSign,
  TrendingUp,
  FileText,
  ReceiptIndianRupee
} from 'lucide-react';
import { useCrm } from '../../context/CrmContext';
import { Lead, LeadStage } from '../../types';
import { Avatar } from '../ui/Avatar';
import { NewQuotationModal } from '../modals/NewQuotationModal';
import { OPEN_CHAT_KEY } from './WhatsAppModule';

export const LeadsModule: React.FC<{ onOpenNewLeadModal: () => void }> = ({ onOpenNewLeadModal }) => {
  const { 
    leads, 
    moveLeadStage, 
    addCallNote, 
    convertLeadToProject, 
    updateLead,
    markLeadLost,
    assignLead,
    setActiveTab,
    currentRole,
    currentUser, employees } = useCrm();

  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sourceFilter, setSourceFilter] = useState<string>('ALL');
  const [newNoteText, setNewNoteText] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [isQuoteModalOpen, setIsQuoteModalOpen] = useState(false);
  const [editDealValue, setEditDealValue] = useState(0);
  const [editPhone, setEditPhone] = useState('');
  const [editRequirements, setEditRequirements] = useState('');
  const [showLostPrompt, setShowLostPrompt] = useState(false);
  const [lostReason, setLostReason] = useState('Budget constraints');

  const stages: { key: LeadStage; label: string; color: string; dot: string }[] = [
    { key: 'New Lead', label: 'New Lead', color: 'bg-slate-100 text-slate-800', dot: 'bg-blue-500' },
    { key: 'Contacted', label: 'Contacted', color: 'bg-slate-100 text-slate-800', dot: 'bg-indigo-500' },
    { key: 'Requirement Gathering', label: 'Requirement Gathering', color: 'bg-slate-100 text-slate-800', dot: 'bg-sky-600' },
    { key: 'Proposal Sent', label: 'Proposal Sent', color: 'bg-slate-100 text-slate-800', dot: 'bg-amber-500' },
    { key: 'Negotiation', label: 'Negotiation', color: 'bg-slate-100 text-slate-800', dot: 'bg-cyan-600' },
    { key: 'Won', label: 'Won / Closed', color: 'bg-emerald-50 text-emerald-800', dot: 'bg-emerald-500' }
  ];

  const exportLeadsCsv = () => {
    const headers = ['ID', 'Name', 'Company', 'Email', 'Phone', 'Stage', 'Deal Value', 'Source', 'Assigned To'];
    const rows = leads.map((l) => [
      l.id,
      `"${l.name}"`,
      `"${l.company}"`,
      l.email,
      l.phone,
      l.stage,
      l.dealValue,
      l.source,
      `"${l.assignedTo}"`
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `leads_register_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const handleOpenLead = (lead: Lead) => {
    setSelectedLead(lead);
    setEditDealValue(lead.dealValue);
    setEditPhone(lead.phone);
    setEditRequirements(lead.requirements);
    setIsEditing(false);
    setShowLostPrompt(false);
  };

  const handleSaveEdit = () => {
    if (!selectedLead) return;
    updateLead(selectedLead.id, {
      dealValue: editDealValue,
      phone: editPhone,
      requirements: editRequirements
    });
    setSelectedLead((prev) => (prev ? { ...prev, dealValue: editDealValue, phone: editPhone, requirements: editRequirements } : null));
    setIsEditing(false);
  };

  // Filtering leads
  const filteredLeads = leads.filter((l) => {
    const matchesSearch = 
      l.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.requirements.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesSource = sourceFilter === 'ALL' || l.source === sourceFilter;
    return matchesSearch && matchesSource;
  });

  const totalPipelineValue = leads
    .filter((l) => l.stage !== 'Won' && l.stage !== 'Lost')
    .reduce((acc, l) => acc + l.dealValue, 0);

  const wonTotalValue = leads
    .filter((l) => l.stage === 'Won')
    .reduce((acc, l) => acc + l.dealValue, 0);

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLead || !newNoteText.trim()) return;
    addCallNote(selectedLead.id, newNoteText.trim());
    setNewNoteText('');
    const updated = leads.find((l) => l.id === selectedLead.id);
    if (updated) setSelectedLead({ ...updated });
  };

  return (
    <div className="space-y-6">
      
      {/* Title & Pipeline Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Sales Pipeline & Opportunity Kanban</h1>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700 border border-slate-200 whitespace-nowrap shrink-0">
              {leads.filter(l => l.stage !== 'Won' && l.stage !== 'Lost').length} Active Opportunities
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Full lifecycle opportunity tracking with direct conversion into active client projects and formal quotations.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={exportLeadsCsv}
            className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 shadow-xs transition-colors"
            title="Download CSV export of all pipeline opportunities"
          >
            <FileText className="h-4 w-4 text-slate-500" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={onOpenNewLeadModal}
            className="flex items-center gap-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>Create New Lead</span>
          </button>
        </div>
      </div>

      {/* Target & Pipeline Telemetry Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        {/* Card 1: Active Pipeline Value */}
        <div className="ent-card p-4 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Active Pipeline Value</span>
            <p className="mt-1 num-mono text-2xl font-extrabold text-slate-900">₹{(totalPipelineValue / 100000).toFixed(2)}L</p>
            <p className="text-[10px] text-slate-500">{leads.filter(l => l.stage !== 'Won' && l.stage !== 'Lost').length} open opportunities</p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
            <TrendingUp className="h-5 w-5" />
          </div>
        </div>

        {/* Card 2: Closed Won Value */}
        <div className="ent-card p-4 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Closed Won Contracts</span>
            <p className="mt-1 num-mono text-2xl font-extrabold text-emerald-700">₹{(wonTotalValue / 100000).toFixed(2)}L</p>
            <p className="text-[10px] text-slate-500">
              {leads.filter(l => l.stage === 'Won').length === 1 
                ? '1 won deal' 
                : `${leads.filter(l => l.stage === 'Won').length} won deals`}
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-100">
            <CheckCircle2 className="h-5 w-5" />
          </div>
        </div>

        {/* Card 3: Ingestion Velocity */}
        <div className="ent-card p-4 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Lead Conversion Rate</span>
            <p className="mt-1 num-mono text-2xl font-extrabold text-slate-900">
              {((leads.filter(l => l.stage === 'Won').length / (leads.length || 1)) * 100).toFixed(1)}%
            </p>
            <p className="text-[10px] text-slate-500">Benchmark: 15.0%</p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
            <DollarSign className="h-5 w-5" />
          </div>
        </div>

      </div>

      {/* Search and Source Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search leads by client name, company, or technical stack..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-slate-50/60 pl-9 pr-3 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-slate-400 focus:bg-white transition-colors"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 font-medium">Channel:</span>
          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 shadow-2xs focus:outline-none focus:border-slate-400"
          >
            <option value="ALL">All Sources</option>
            <option value="Meta Ads">Meta Ads (Facebook & IG)</option>
            <option value="Referral">Partner Referrals</option>
            <option value="Website Form">Direct Website Form</option>
          </select>
        </div>
      </div>

      {/* 6-Column Kanban Horizontal Flex Board with intentional scroll framing */}
      <div className="relative">
        <div className="flex gap-3.5 overflow-x-auto pb-4 pt-1 items-start pr-6">
          {stages.map((stage) => {
            const stageLeads = filteredLeads.filter((l) => l.stage === stage.key);
            const stageTotal = stageLeads.reduce((acc, l) => acc + l.dealValue, 0);

            return (
              <div
                key={stage.key}
                className="flex flex-col rounded-xl border border-[#E2E8F0] bg-slate-100/70 p-3 w-[238px] shrink-0"
              >
              {/* Column Header */}
              <div className="flex items-center justify-between pb-2.5 border-b border-slate-200">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className={`h-2 w-2 rounded-full ${stage.dot}`}></span>
                    <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">{stage.label}</h3>
                  </div>
                  <p className="text-[10px] num-mono text-slate-500">
                    ₹{(stageTotal / 1000).toFixed(0)}k ({stageLeads.length})
                  </p>
                </div>
                <span className="rounded-md bg-white px-2 py-0.5 text-[10px] font-mono font-bold text-slate-700 border border-slate-200">
                  {stageLeads.length}
                </span>
              </div>

              {/* Lead Cards List */}
              <div className="mt-3 space-y-2.5 flex-1 overflow-y-auto max-h-[calc(100vh-320px)] pr-0.5">
                {stageLeads.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-slate-300 p-6 text-center text-[11px] text-slate-400">
                    No leads in stage
                  </div>
                ) : (
                  stageLeads.map((lead) => (
                    <div
                      key={lead.id}
                      onClick={() => handleOpenLead(lead)}
                      className="group bg-white rounded-lg p-3.5 border border-slate-200 hover:border-slate-300 hover:shadow-xs transition-all cursor-pointer space-y-2"
                    >
                      {/* Top row: Company and Deal Value */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block line-clamp-1">
                            {lead.company}
                          </span>
                          <h4 className="text-xs font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-1">
                            {lead.name}
                          </h4>
                        </div>
                        <span className="num-mono text-xs font-extrabold text-slate-900 bg-slate-50 px-2 py-0.5 rounded border border-slate-200 shrink-0">
                          ₹{(lead.dealValue / 1000).toFixed(0)}k
                        </span>
                      </div>

                      {/* Requirement Snippet */}
                      <p className="text-[11px] text-slate-600 line-clamp-2 leading-relaxed">
                        {lead.requirements}
                      </p>

                      {/* Source & Assigned Rep */}
                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px]">
                        <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-600 font-medium truncate max-w-[110px]">
                          {lead.source}
                        </span>
                        
                        <div className="flex items-center gap-1.5">
                          <Avatar
                            src={lead.assignedAvatar}
                            name={lead.assignedTo}
                            className="h-4 w-4 text-[8px]"
                          />
                          <span className="text-slate-700 font-medium truncate max-w-[70px]">{lead.assignedTo.split(' ')[0]}</span>
                        </div>
                      </div>

                      {/* Stage Progression Buttons */}
                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px]">
                        {stage.key !== 'New Lead' ? (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              const currentIndex = stages.findIndex((s) => s.key === stage.key);
                              if (currentIndex > 0) {
                                moveLeadStage(lead.id, stages[currentIndex - 1].key);
                              }
                            }}
                            className="text-slate-500 hover:text-slate-900 flex items-center gap-0.5 py-0.5 px-1.5 rounded hover:bg-slate-100"
                          >
                            <ChevronLeft className="h-3 w-3" />
                            <span>Prev</span>
                          </button>
                        ) : <div></div>}

                        {stage.key !== 'Won' ? (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              const currentIndex = stages.findIndex((s) => s.key === stage.key);
                              if (currentIndex < stages.length - 1) {
                                moveLeadStage(lead.id, stages[currentIndex + 1].key);
                              }
                            }}
                            className="text-slate-800 font-semibold hover:text-slate-950 flex items-center gap-0.5 py-0.5 px-1.5 rounded hover:bg-slate-100"
                          >
                            <span>Next</span>
                            <ChevronRight className="h-3 w-3" />
                          </button>
                        ) : null}
                      </div>

                    </div>
                  ))
                )}
              </div>

            </div>
          );
        })}
        </div>
        <div className="pointer-events-none absolute top-0 right-0 bottom-4 w-8 bg-gradient-to-l from-[#F8FAFC] to-transparent hidden xl:block" />
      </div>

      {/* Slide-Over Drawer for Selected Lead */}
      {selectedLead && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-xl h-full bg-white border-l border-slate-200 p-6 overflow-y-auto space-y-6 shadow-2xl flex flex-col justify-between">
            
            <div className="space-y-6">
              
              {/* Drawer Header */}
              <div className="flex items-start justify-between pb-4 border-b border-slate-200">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Lead Opportunity Profile
                  </span>
                  <h2 className="text-xl font-bold text-slate-900 mt-0.5">{selectedLead.name}</h2>
                  <p className="text-xs text-slate-600">{selectedLead.company}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsEditing(!isEditing)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold border transition-colors ${
                      isEditing
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {isEditing ? 'Cancel Edit' : 'Edit Details'}
                  </button>
                  <button
                    onClick={() => setSelectedLead(null)}
                    className="rounded-lg p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>

              {/* Edit Details Form Mode */}
              {isEditing && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Edit Opportunity Data</h4>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-slate-600">Deal Value (₹)</label>
                      <input
                        type="number"
                        value={editDealValue}
                        onChange={(e) => setEditDealValue(Number(e.target.value))}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 font-mono focus:outline-none focus:border-slate-400"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-slate-600">Phone</label>
                      <input
                        type="text"
                        value={editPhone}
                        onChange={(e) => setEditPhone(e.target.value)}
                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 font-mono focus:outline-none focus:border-slate-400"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-slate-600">Requirements & Scope</label>
                    <textarea
                      rows={2}
                      value={editRequirements}
                      onChange={(e) => setEditRequirements(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-slate-400"
                    />
                  </div>
                  <div className="flex justify-end pt-1">
                    <button
                      onClick={handleSaveEdit}
                      className="rounded-lg bg-slate-900 hover:bg-slate-800 text-white px-4 py-1.5 text-xs font-bold transition-colors"
                    >
                      Save Changes
                    </button>
                  </div>
                </div>
              )}

              {/* Conversion CTA Banner if Won */}
              {selectedLead.stage === 'Won' && !selectedLead.isConverted && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 flex items-center justify-between gap-4">
                  <div>
                    <h4 className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      Client Account & Project Kickoff Ready
                    </h4>
                    <p className="text-[11px] text-emerald-800 mt-0.5">
                      Convert this won deal into a formal Client Account & active Delivery Project with 1 click.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      convertLeadToProject(selectedLead.id);
                      setSelectedLead(null);
                    }}
                    className="shrink-0 flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 px-3.5 py-2 text-xs font-bold text-white shadow-xs transition-colors"
                  >
                    <span>Convert Now</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              {/* Key Details Grid */}
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-0.5">
                  <span className="text-[10px] text-slate-500 uppercase font-semibold">Deal Value</span>
                  <p className="num-mono text-base font-bold text-slate-900">₹{selectedLead.dealValue.toLocaleString('en-IN')}</p>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-0.5">
                  <span className="text-[10px] text-slate-500 uppercase font-semibold">Current Stage</span>
                  <p className="text-xs font-bold text-slate-900">{selectedLead.stage}</p>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-0.5">
                  <span className="text-[10px] text-slate-500 uppercase font-semibold flex items-center gap-1">
                    <Phone className="h-3 w-3" /> Phone
                  </span>
                  <p className="text-xs font-mono text-slate-800">{selectedLead.phone}</p>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-0.5">
                  <span className="text-[10px] text-slate-500 uppercase font-semibold flex items-center gap-1">
                    <Mail className="h-3 w-3" /> Email
                  </span>
                  <p className="text-xs text-slate-800 truncate">{selectedLead.email}</p>
                </div>
              </div>

              {/* Scope & Requirements */}
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Client Technical Scope Requirements
                </span>
                <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line">
                  {selectedLead.requirements}
                </p>
                {selectedLead.campaignName && (
                  <p className="pt-2 text-[10px] text-slate-600 border-t border-slate-200">
                    Acquired via Meta Ad Campaign: <strong className="text-slate-900">{selectedLead.campaignName}</strong>
                  </p>
                )}
              </div>

              {/* Direct Proposal & WhatsApp Quick Action Bar */}
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsQuoteModalOpen(true)}
                  className="flex-1 flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white py-2 text-xs font-bold transition-colors shadow-2xs"
                >
                  <ReceiptIndianRupee className="h-3.5 w-3.5 text-amber-400" />
                  <span>Generate Formal Quotation</span>
                </button>

                {(currentRole === 'Super Admin' || currentRole === 'Sales Lead') && (
                  <button
                    type="button"
                    onClick={() => {
                      sessionStorage.setItem(OPEN_CHAT_KEY, selectedLead.id);
                      setActiveTab('whatsapp');
                    }}
                    className="flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 px-3.5 py-2 text-xs font-bold text-emerald-800 transition-colors shadow-2xs"
                    title="Open this lead's WhatsApp conversation"
                  >
                    <Share2 className="h-3.5 w-3.5 text-emerald-600" />
                    <span>WhatsApp chat</span>
                  </button>
                )}
              </div>

              {/* Call Notes & Activity History */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <MessageSquare className="h-4 w-4 text-slate-700" />
                    Call Log & Interaction History
                  </h3>
                  <span className="text-[10px] font-mono text-slate-400">
                    {selectedLead.callNotes.length} entries
                  </span>
                </div>

                {/* Add new call note input */}
                <form onSubmit={handleAddNote} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Log call notes, client feedback, or next steps..."
                    value={newNoteText}
                    onChange={(e) => setNewNoteText(e.target.value)}
                    className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-slate-400"
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-slate-900 hover:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-white transition-colors"
                  >
                    Log
                  </button>
                </form>

                {/* Timeline */}
                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {selectedLead.callNotes.map((note) => (
                    <div
                      key={note.id}
                      className="p-3 rounded-lg border border-slate-200 bg-slate-50 space-y-1 text-xs"
                    >
                      <div className="flex items-center justify-between text-[10px] text-slate-500">
                        <span className="font-semibold text-slate-800">{note.author}</span>
                        <span className="font-mono text-slate-400">{note.timestamp}</span>
                      </div>
                      <p className="text-slate-700 leading-relaxed">{note.content}</p>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* Bottom Drawer Actions */}
            <div className="pt-4 border-t border-slate-200 space-y-3">
              {showLostPrompt && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-rose-800">Specify Reason for Lost Deal</span>
                    <button
                      onClick={() => setShowLostPrompt(false)}
                      className="text-slate-400 hover:text-slate-600 text-xs"
                    >
                      Cancel
                    </button>
                  </div>
                  <input
                    type="text"
                    placeholder="e.g. Budget mismatch, Competitor chosen..."
                    value={lostReason}
                    onChange={(e) => setLostReason(e.target.value)}
                    className="w-full rounded border border-rose-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:outline-none"
                  />
                  <div className="flex justify-end">
                    <button
                      onClick={() => {
                        markLeadLost(selectedLead.id, lostReason);
                        setSelectedLead(null);
                      }}
                      className="rounded bg-rose-600 hover:bg-rose-500 text-white px-3 py-1 text-xs font-bold transition-colors"
                    >
                      Confirm Mark Lost
                    </button>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs">
                  <span className="text-slate-500 text-[11px]">Assign Rep:</span>
                  <select
                    value={selectedLead.assignedTo}
                    onChange={(e) => {
                      assignLead(selectedLead.id, e.target.value);
                      setSelectedLead((prev) => (prev ? { ...prev, assignedTo: e.target.value } : null));
                    }}
                    className="rounded border border-slate-200 bg-white px-2 py-1 text-xs text-slate-800 font-semibold focus:outline-none"
                  >
                    <option value="Unassigned">Unassigned</option>
                    {employees
                      .filter((e) => e.department.toLowerCase().includes('sales') || e.name === selectedLead.assignedTo)
                      .map((e) => (
                        <option key={e.id} value={e.name}>{e.name}</option>
                      ))}
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  {selectedLead.stage !== 'Lost' && selectedLead.stage !== 'Won' && (
                    <button
                      onClick={() => setShowLostPrompt(!showLostPrompt)}
                      className="rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 px-3 py-1.5 text-xs font-semibold text-rose-700 transition-colors"
                    >
                      Mark Lost
                    </button>
                  )}

                  <button
                    onClick={() => setSelectedLead(null)}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Close
                  </button>

                  {selectedLead.stage !== 'Won' && (
                    <button
                      onClick={() => {
                        moveLeadStage(selectedLead.id, 'Won');
                        setSelectedLead(null);
                      }}
                      className="rounded-lg bg-emerald-600 hover:bg-emerald-500 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs"
                    >
                      Mark as Won
                    </button>
                  )}
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Direct Quotation Generator Modal */}
      {selectedLead && (
        <NewQuotationModal
          isOpen={isQuoteModalOpen}
          onClose={() => setIsQuoteModalOpen(false)}
          initialData={{
            clientName: selectedLead.name,
            clientCompany: selectedLead.company,
            dealValue: selectedLead.dealValue,
            scope: selectedLead.requirements
          }}
        />
      )}

    </div>
  );
};
