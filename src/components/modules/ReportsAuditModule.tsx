import React, { useState } from 'react';
import { 
  FileSpreadsheet, 
  Download, 
  Search, 
  Filter, 
  ShieldAlert, 
  Terminal, 
  User, 
  Clock, 
  Database,
  CheckCircle2,
  BarChart,
  Calendar
} from 'lucide-react';
import { useCrm } from '../../context/CrmContext';
import { Avatar } from '../ui/Avatar';

export const ReportsAuditModule: React.FC = () => {
  const { auditLogs, leads, invoices, employees, campaigns, attendance } = useCrm();

  const [activeDepartment, setActiveDepartment] = useState<'marketing' | 'sales' | 'hr' | 'finance'>('marketing');
  const [auditSearch, setAuditSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('ALL');

  // Filtered audit logs
  const filteredAuditLogs = auditLogs.filter((log) => {
    const matchesSearch = 
      log.details.toLowerCase().includes(auditSearch.toLowerCase()) ||
      log.user.toLowerCase().includes(auditSearch.toLowerCase()) ||
      log.entity.toLowerCase().includes(auditSearch.toLowerCase());

    const matchesAction = actionFilter === 'ALL' || log.action === actionFilter;
    return matchesSearch && matchesAction;
  });

  // Dynamic CSV Export
  const exportCsv = (dept: string) => {
    let csvContent = 'data:text/csv;charset=utf-8,';
    
    if (dept === 'marketing') {
      csvContent += 'Campaign Name,Platform,Status,Spend (INR),Impressions,Clicks,Leads,CPL (INR)\n';
      campaigns.forEach((c) => {
        csvContent += `"${c.name}","${c.platform}","${c.status}",${c.spend},${c.impressions},${c.clicks},${c.leads},${c.cpl}\n`;
      });
    } else if (dept === 'sales') {
      csvContent += 'Lead ID,Name,Company,Phone,Deal Value,Stage,Source,Assigned To\n';
      leads.forEach((l) => {
        csvContent += `"${l.id}","${l.name}","${l.company}","${l.phone}",${l.dealValue},"${l.stage}","${l.source}","${l.assignedTo}"\n`;
      });
    } else if (dept === 'finance') {
      csvContent += 'Invoice Number,Client,GSTIN,Date,Due Date,Billing Type,Total Amount,Paid Amount,Balance Due,Status\n';
      invoices.forEach((i) => {
        csvContent += `"${i.invoiceNumber}","${i.clientCompany}","${i.clientGst}","${i.date}","${i.dueDate}","${i.billingType}",${i.total},${i.amountPaid},${i.balanceDue},"${i.status}"\n`;
      });
    } else if (dept === 'hr') {
      csvContent += 'Employee Name,Department,Date,Punch In,Working Hours,IP Address,Exception Flag\n';
      attendance.forEach((a) => {
        csvContent += `"${a.employeeName}","Tech","${a.date}","${a.checkIn}",${a.workingHours},"${a.ipAddress}","${a.exception}"\n`;
      });
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `SMARTINDIA_${dept.toUpperCase()}_REPORT_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      
      {/* Title & Reports Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Audit Trail & Compliance Reports</h1>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700 border border-slate-200">
              Immutable Audit Log
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Operational activity trail, department event ledgers, and one-click compliance CSV exports.
          </p>
        </div>

        <button
          onClick={() => exportCsv(activeDepartment)}
          className="flex items-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 px-4 py-2 text-xs font-bold text-white shadow-xs transition-colors"
        >
          <Download className="h-4 w-4" />
          <span>Export {activeDepartment.toUpperCase()} Register (.CSV)</span>
        </button>
      </div>

      {/* Department Selector Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { key: 'marketing', label: 'Marketing & CPL' },
          { key: 'sales', label: 'Sales Velocity & Quotas' },
          { key: 'finance', label: 'Finance & GST Output' },
          { key: 'hr', label: 'HR Attendance & LOP' }
        ].map((dept) => (
          <button
            key={dept.key}
            onClick={() => setActiveDepartment(dept.key as any)}
            className={`p-3.5 rounded-xl border text-left transition-all ${
              activeDepartment === dept.key
                ? 'border-slate-900 bg-slate-900 text-white shadow-xs'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <span className={`text-[10px] font-bold uppercase tracking-wider block ${activeDepartment === dept.key ? 'text-slate-400' : 'text-slate-500'}`}>
              Department
            </span>
            <p className="text-xs font-bold mt-1">{dept.label}</p>
          </button>
        ))}
      </div>

      {/* Department Data Preview Table */}
      <div className="ent-card overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="h-4 w-4 text-slate-700" />
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              {activeDepartment.toUpperCase()} Operational Register
            </h3>
          </div>
          <span className="text-[10px] font-mono text-slate-500">Ready for automated export</span>
        </div>

        <div className="overflow-x-auto">
          {activeDepartment === 'marketing' && (
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 text-[10px] font-bold uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-4">Campaign</th>
                  <th className="py-2.5 px-3">Platform</th>
                  <th className="py-2.5 px-3 text-right">Spend</th>
                  <th className="py-2.5 px-3 text-right">Leads</th>
                  <th className="py-2.5 px-3 text-right">Cost Per Lead</th>
                  <th className="py-2.5 px-4 text-right">Conversion Share</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {campaigns.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-semibold text-slate-900">{c.name}</td>
                    <td className="py-3 px-3 font-mono">{c.platform}</td>
                    <td className="py-3 px-3 text-right font-mono">₹{c.spend.toLocaleString('en-IN')}</td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-slate-900">{c.leads ?? (c as any).leadsCount ?? 0}</td>
                    <td className="py-3 px-3 text-right font-mono text-emerald-700">₹{Math.round(c.cpl || 0)}</td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-slate-900">
                      {((((c.leads ?? (c as any).leadsCount ?? 0) / (leads.length || 1)) * 100)).toFixed(1)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeDepartment === 'sales' && (
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 text-[10px] font-bold uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-4">Lead / Client</th>
                  <th className="py-2.5 px-3">Company</th>
                  <th className="py-2.5 px-3 text-right">Deal Value</th>
                  <th className="py-2.5 px-3">Stage</th>
                  <th className="py-2.5 px-3">Source</th>
                  <th className="py-2.5 px-4 text-right">Assigned Rep</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {leads.map((l) => (
                  <tr key={l.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-semibold text-slate-900">{l.name}</td>
                    <td className="py-3 px-3">{l.company}</td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-slate-900">₹{l.dealValue.toLocaleString('en-IN')}</td>
                    <td className="py-3 px-3 font-semibold text-slate-800">{l.stage}</td>
                    <td className="py-3 px-3">{l.source}</td>
                    <td className="py-3 px-4 text-right text-slate-600">{l.assignedTo}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeDepartment === 'finance' && (
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 text-[10px] font-bold uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-4">Invoice #</th>
                  <th className="py-2.5 px-3">Company</th>
                  <th className="py-2.5 px-3 text-right">Total Amount</th>
                  <th className="py-2.5 px-3 text-right">GST (18%)</th>
                  <th className="py-2.5 px-3 text-right">Cash Received</th>
                  <th className="py-2.5 px-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {invoices.map((i) => (
                  <tr key={i.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-mono font-bold text-slate-900">{i.invoiceNumber}</td>
                    <td className="py-3 px-3">{i.clientCompany}</td>
                    <td className="py-3 px-3 text-right font-mono font-bold">₹{i.total.toLocaleString('en-IN')}</td>
                    <td className="py-3 px-3 text-right font-mono text-slate-700">₹{i.gstAmount.toLocaleString('en-IN')}</td>
                    <td className="py-3 px-3 text-right font-mono text-emerald-700">₹{i.amountPaid.toLocaleString('en-IN')}</td>
                    <td className="py-3 px-4 text-right font-semibold text-slate-900">{i.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeDepartment === 'hr' && (
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 text-[10px] font-bold uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-4">Employee</th>
                  <th className="py-2.5 px-3">Date</th>
                  <th className="py-2.5 px-3">Check-In</th>
                  <th className="py-2.5 px-3 text-right">Logged Hours</th>
                  <th className="py-2.5 px-4 text-right">Exception Tag</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {attendance.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-semibold text-slate-900">{a.employeeName}</td>
                    <td className="py-3 px-3 font-mono">{a.date}</td>
                    <td className="py-3 px-3 font-mono">{a.checkIn}</td>
                    <td className="py-3 px-3 text-right font-mono">{a.workingHours} hrs</td>
                    <td className="py-3 px-4 text-right font-semibold text-emerald-700">{a.exception}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Global Administrative Audit Log Console */}
      <div className="ent-card p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <Terminal className="h-4 w-4 text-slate-700" />
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Immutable Platform Audit Log
            </h3>
          </div>

          {/* Search & Action Filters */}
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search audit trail..."
                value={auditSearch}
                onChange={(e) => setAuditSearch(e.target.value)}
                className="rounded-lg border border-slate-200 bg-slate-50 pl-8 pr-3 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-slate-400 focus:bg-white"
              />
            </div>

            <select
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-700 focus:outline-none focus:border-slate-400"
            >
              <option value="ALL">All Actions</option>
              <option value="CREATE">CREATE</option>
              <option value="UPDATE">UPDATE</option>
              <option value="STATUS_CHANGE">STATUS_CHANGE</option>
              <option value="CONVERT">CONVERT</option>
            </select>
          </div>
        </div>

        <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
          {filteredAuditLogs.map((log) => (
            <div
              key={log.id}
              className="p-3 rounded-lg border border-slate-200 bg-slate-50/60 flex items-center justify-between gap-3 text-xs"
            >
              <div className="flex items-center gap-3">
                <Avatar
                  src={log.userAvatar}
                  name={log.user}
                  className="h-7 w-7 text-[10px]"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">{log.user}</span>
                    <span
                      className={`rounded px-1.5 py-0.5 text-[9px] font-mono font-bold border ${
                        log.action === 'CREATE'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : log.action === 'CONVERT'
                          ? 'bg-teal-50 text-teal-800 border-teal-200'
                          : log.action === 'STATUS_CHANGE'
                          ? 'bg-blue-50 text-blue-800 border-blue-200'
                          : 'bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      {log.action}
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono">[{log.entity}]</span>
                  </div>
                  <p className="text-[11px] text-slate-600 mt-0.5">{log.details}</p>
                </div>
              </div>

              <div className="text-right text-[10px] font-mono text-slate-400 whitespace-nowrap hidden sm:block">
                <div>{log.timestamp}</div>
                <div>{log.ipAddress}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
