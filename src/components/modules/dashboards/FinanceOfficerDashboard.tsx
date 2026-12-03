import React from 'react';
import { 
  ReceiptIndianRupee, 
  FileText, 
  AlertTriangle, 
  CheckCircle2, 
  Printer, 
  Phone, 
  Plus, 
  ChevronRight, 
  ShieldCheck, 
  Download, 
  CreditCard,
  ArrowRight
} from 'lucide-react';
import { useCrm } from '../../../context/CrmContext';

interface FinanceOfficerDashboardProps {
  onOpenNewQuoteModal?: () => void;
  onOpenPaymentModal?: (invoiceId: string) => void;
}

export const FinanceOfficerDashboard: React.FC<FinanceOfficerDashboardProps> = ({
  onOpenNewQuoteModal,
  onOpenPaymentModal
}) => {
  const { 
    invoices, 
    projects, 
    sendWhatsAppReminder, 
    setPreviewDoc, 
    setActiveTab 
  } = useCrm();

  const totalInvoiced = invoices.reduce((acc, i) => acc + i.total, 0);
  const totalReceived = invoices.reduce((acc, i) => acc + i.amountPaid, 0);
  const totalBalanceDue = invoices.reduce((acc, i) => acc + i.balanceDue, 0);
  const overdueInvoices = invoices.filter((i) => i.status === 'Overdue');
  const totalGstOutput = invoices.reduce((acc, i) => acc + i.gstAmount, 0);

  return (
    <div className="space-y-6">
      
      {/* Title & Finance Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Finance & Cashflow Command</h1>
            <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 border border-emerald-200">
              Finance Officer View
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            GST compliance billing, invoice realizations, overdue receivables, and statutory tax liabilities.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {onOpenNewQuoteModal && (
            <button
              onClick={onOpenNewQuoteModal}
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition-colors"
            >
              <FileText className="h-4 w-4 text-slate-500" />
              <span>+ Generate Quotation</span>
            </button>
          )}

          <button
            onClick={() => setActiveTab('finance')}
            className="flex items-center gap-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>Manage Tax Invoices</span>
          </button>
        </div>
      </div>

      {/* Action Center Alerts */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Overdue Invoice Watchlist Card */}
        <div className={`ent-card p-4 ${overdueInvoices.length ? 'border-rose-200 bg-rose-50/50' : 'border-emerald-200 bg-emerald-50/50'}`}>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2.5">
              <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${overdueInvoices.length ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'}`}>
                <AlertTriangle className="h-4 w-4" />
              </div>
              <div>
                <p className={`text-[10px] font-bold uppercase tracking-wider ${overdueInvoices.length ? 'text-rose-800' : 'text-emerald-800'}`}>
                  Overdue Receivables
                </p>
                <p className="text-xs font-semibold text-slate-900">
                  {overdueInvoices.length ? `₹${overdueInvoices.reduce((acc, i) => acc + i.balanceDue, 0).toLocaleString('en-IN')} Pending` : 'All Accounts Current'}
                </p>
              </div>
            </div>
            {overdueInvoices.length > 0 && (
              <span className="rounded-md bg-rose-100 px-1.5 py-0.5 text-[9px] font-bold text-rose-800">
                Action Required
              </span>
            )}
          </div>
          {overdueInvoices.length ? (
            <div className="mt-2.5 space-y-2">
              <p className="text-[11px] text-slate-600">
                <strong>{overdueInvoices[0].clientCompany}</strong> ({overdueInvoices[0].invoiceNumber}): Due since {overdueInvoices[0].dueDate}
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => sendWhatsAppReminder(overdueInvoices[0].id)}
                  className="flex-1 flex items-center justify-center gap-1 rounded bg-emerald-600 hover:bg-emerald-500 py-1 text-[10px] font-bold text-white shadow-2xs transition-colors"
                >
                  <Phone className="h-3 w-3" />
                  <span>WhatsApp Dunning</span>
                </button>
                {onOpenPaymentModal && (
                  <button
                    onClick={() => onOpenPaymentModal(overdueInvoices[0].id)}
                    className="flex-1 flex items-center justify-center gap-1 rounded border border-slate-200 bg-white hover:bg-slate-50 py-1 text-[10px] font-bold text-slate-800 transition-colors"
                  >
                    <CreditCard className="h-3 w-3 text-slate-500" />
                    <span>Record Cash</span>
                  </button>
                )}
              </div>
            </div>
          ) : (
            <p className="mt-2 text-[11px] text-slate-600">
              Zero overdue receivables. All client milestone retainers paid on schedule.
            </p>
          )}
        </div>

        {/* GST Output Tax Liability Card */}
        <div className="ent-card p-4 border-slate-200 bg-white">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-800">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Statutory Tax Ledger</p>
              <p className="text-xs font-semibold text-slate-900">₹{totalGstOutput.toLocaleString('en-IN')} Output GST</p>
            </div>
          </div>
          <p className="mt-2 text-[11px] text-slate-600">
            SAC 998314 • CGST 9% (₹{(totalGstOutput / 2).toLocaleString('en-IN')}) + SGST 9% (₹{(totalGstOutput / 2).toLocaleString('en-IN')}).
          </p>
          <span className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
            <span>GST Law Compliant</span>
          </span>
        </div>

        {/* Realization Rate Card */}
        <div className="ent-card p-4 border-slate-200 bg-white">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200">
              <ReceiptIndianRupee className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Cash Realization</p>
              <p className="text-xs font-semibold text-slate-900">
                {((totalReceived / (totalInvoiced || 1)) * 100).toFixed(1)}% Realized
              </p>
            </div>
          </div>
          <p className="mt-2 text-[11px] text-slate-600">
            ₹{(totalReceived / 100000).toFixed(2)}L collected of ₹{(totalInvoiced / 100000).toFixed(2)}L invoiced.
          </p>
          <button
            onClick={() => setActiveTab('finance')}
            className="mt-2.5 flex items-center gap-1 text-xs font-semibold text-slate-900 hover:underline"
          >
            <span>Review Aging Schedule</span>
            <ChevronRight className="h-3 w-3" />
          </button>
        </div>

      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="ent-card p-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Total Invoiced</span>
          <p className="mt-1 num-mono text-2xl font-extrabold text-slate-900">₹{(totalInvoiced / 100000).toFixed(2)}L</p>
          <p className="text-[10px] text-slate-500">{invoices.length} tax invoices</p>
        </div>

        <div className="ent-card p-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Cash Realized</span>
          <p className="mt-1 num-mono text-2xl font-extrabold text-emerald-700">₹{(totalReceived / 100000).toFixed(2)}L</p>
          <p className="text-[10px] text-slate-500">Bank settled</p>
        </div>

        <div className="ent-card p-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Outstanding Due</span>
          <p className="mt-1 num-mono text-2xl font-extrabold text-rose-700">₹{(totalBalanceDue / 100000).toFixed(2)}L</p>
          <p className="text-[10px] text-slate-500">{overdueInvoices.length} overdue</p>
        </div>

        <div className="ent-card p-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Total GST Output</span>
          <p className="mt-1 num-mono text-2xl font-extrabold text-slate-900">₹{(totalGstOutput / 100000).toFixed(2)}L</p>
          <p className="text-[10px] text-slate-500">FY 2026-27 Q3</p>
        </div>
      </div>

      {/* Invoices Ledger Watchlist */}
      <div className="ent-card p-5 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <ReceiptIndianRupee className="h-4 w-4 text-slate-700" />
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Recent Tax Invoices & Aging Ledger
            </h3>
          </div>
          <button
            onClick={() => setActiveTab('finance')}
            className="text-xs font-bold text-slate-900 hover:underline flex items-center gap-1"
          >
            <span>Open Invoicing Register</span>
            <ChevronRight className="h-3 w-3" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 text-[10px] font-bold uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-4">Invoice #</th>
                <th className="py-2.5 px-3">Client Company</th>
                <th className="py-2.5 px-3">Due Date</th>
                <th className="py-2.5 px-3 text-right">Total Amount</th>
                <th className="py-2.5 px-3 text-right">Balance Due</th>
                <th className="py-2.5 px-3 text-right">Status</th>
                <th className="py-2.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {invoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-mono font-bold text-slate-900">{inv.invoiceNumber}</td>
                  <td className="py-3 px-3 font-semibold text-slate-800">{inv.clientCompany}</td>
                  <td className="py-3 px-3 font-mono text-slate-500">{inv.dueDate}</td>
                  <td className="py-3 px-3 text-right font-mono font-bold">₹{inv.total.toLocaleString('en-IN')}</td>
                  <td className="py-3 px-3 text-right font-mono text-rose-700 font-bold">₹{inv.balanceDue.toLocaleString('en-IN')}</td>
                  <td className="py-3 px-3 text-right">
                    <span className={`rounded px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider border ${
                      inv.status === 'Paid' ? 'border-emerald-200 bg-emerald-50 text-emerald-800' :
                      inv.status === 'Overdue' ? 'border-rose-200 bg-rose-50 text-rose-800' :
                      'border-amber-200 bg-amber-50 text-amber-800'
                    }`}>
                      {inv.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => setPreviewDoc({ type: 'invoice', data: inv })}
                        className="text-slate-500 hover:text-slate-900 p-1"
                        title="Print PDF Tax Invoice"
                      >
                        <Printer className="h-3.5 w-3.5" />
                      </button>
                      {inv.status !== 'Paid' && onOpenPaymentModal && (
                        <button
                          onClick={() => onOpenPaymentModal(inv.id)}
                          className="rounded bg-slate-900 hover:bg-slate-800 text-white px-2 py-0.5 text-[10px] font-bold transition-colors"
                        >
                          Record
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};