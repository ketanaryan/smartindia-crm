import React, { useState } from 'react';
import { 
  ReceiptIndianRupee, 
  FileText, 
  Plus, 
  Send, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  Printer, 
  Eye, 
  Share2, 
  MessageSquare, 
  ArrowRight,
  ShieldCheck,
  CreditCard
} from 'lucide-react';
import { useCrm } from '../../context/CrmContext';
import { Invoice, Quotation } from '../../types';

export const FinanceModule: React.FC<{
  onOpenNewQuoteModal: () => void;
  onOpenPaymentModal: (invoiceId: string) => void;
}> = ({ onOpenNewQuoteModal, onOpenPaymentModal }) => {
  const { 
    invoices, 
    quotations, 
    sendWhatsAppReminder, 
    convertQuotationToInvoice, 
    setPreviewDoc 
  } = useCrm();

  const [activeTab, setActiveTab] = useState<'invoices' | 'quotations' | 'closureFlow'>('invoices');

  const totalInvoiced = invoices.reduce((acc, i) => acc + i.total, 0);
  const totalReceived = invoices.reduce((acc, i) => acc + i.amountPaid, 0);
  const totalBalanceDue = invoices.reduce((acc, i) => acc + i.balanceDue, 0);
  const overdueCount = invoices.filter((i) => i.status === 'Overdue').length;

  return (
    <div className="space-y-6">
      
      {/* Title & Finance Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Finance, GST Billing & Quotations</h1>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700 border border-slate-200">
              GST Law Compliant (SAC 998314)
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Automated advance/milestone tax invoices, WhatsApp payment reminders, and project closure reconciliation.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={onOpenNewQuoteModal}
            className="flex items-center gap-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>Generate New Quotation</span>
          </button>
        </div>
      </div>

      {/* Financial Health Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="ent-card p-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Gross Invoiced Revenue</span>
          <p className="mt-1 num-mono text-2xl font-extrabold text-slate-900">₹{(totalInvoiced / 100000).toFixed(2)}L</p>
          <p className="text-[10px] text-slate-500">{invoices.length} Invoices issued</p>
        </div>

        <div className="ent-card p-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Total Cash Realized</span>
          <p className="mt-1 num-mono text-2xl font-extrabold text-emerald-700">₹{(totalReceived / 100000).toFixed(2)}L</p>
          <p className="text-[10px] text-slate-500">{((totalReceived / totalInvoiced) * 100).toFixed(1)}% Realization</p>
        </div>

        <div className="ent-card p-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Total Balance Receivable</span>
          <p className="mt-1 num-mono text-2xl font-extrabold text-rose-600">₹{(totalBalanceDue / 100000).toFixed(2)}L</p>
          <p className="text-[10px] text-slate-500">Uncollected receivables</p>
        </div>

        <div className="ent-card p-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Overdue Invoices</span>
          <p className="mt-1 num-mono text-2xl font-extrabold text-amber-700">{overdueCount} Flagged</p>
          <p className="text-[10px] text-slate-500">WhatsApp dunning active</p>
        </div>
      </div>

      {/* Sub-tab Navigation */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-1">
        {[
          { key: 'invoices', label: 'Tax Invoices & Ledgers', count: invoices.length },
          { key: 'quotations', label: 'Commercial Quotations', count: quotations.length },
          { key: 'closureFlow', label: 'Automated Closure Architecture', count: 'Live' }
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

      {/* Tab 1: Tax Invoices & Payments */}
      {activeTab === 'invoices' && (
        <div className="space-y-4">
          <div className="ent-card overflow-hidden">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Official Tax Invoices Register</h3>
                <p className="text-[11px] text-slate-500">GSTIN: 27AAACS1429B1Z8 • SMARTINDIA Technologies Pvt Ltd</p>
              </div>
              <span className="text-[10px] font-mono text-slate-500">Total: {invoices.length} Invoices</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 text-[10px] font-bold uppercase tracking-wider border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4 whitespace-nowrap min-w-[120px]">Invoice #</th>
                    <th className="py-3 px-4 whitespace-nowrap min-w-[170px]">Client & Company</th>
                    <th className="py-3 px-4 whitespace-nowrap min-w-[110px]">Billing Model</th>
                    <th className="py-3 px-4 whitespace-nowrap min-w-[105px]">Due Date</th>
                    <th className="py-3 px-4 whitespace-nowrap min-w-[130px]">Total (Inc. GST)</th>
                    <th className="py-3 px-4 whitespace-nowrap min-w-[130px]">Balance Due</th>
                    <th className="py-3 px-4 whitespace-nowrap min-w-[95px]">Status</th>
                    <th className="py-3 px-4 text-right whitespace-nowrap min-w-[175px]">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {invoices.map((inv) => (
                    <tr key={inv.id} className="hover:bg-[#F9FAFB] transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-900 whitespace-nowrap tabular-nums">
                        {inv.invoiceNumber}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-900">{inv.clientCompany}</div>
                        <div className="text-[10px] text-slate-500">{inv.clientName}</div>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="inline-block rounded bg-slate-100 px-2.5 py-0.5 text-[10px] font-medium text-slate-700 border border-slate-200 whitespace-nowrap">
                          {inv.billingType}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-700 whitespace-nowrap tabular-nums">
                        {inv.dueDate}
                      </td>
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-900 whitespace-nowrap tabular-nums">
                        ₹{inv.total.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td className="py-3.5 px-4 font-mono font-bold whitespace-nowrap tabular-nums">
                        {inv.balanceDue > 0 ? (
                          <span className="text-rose-600">
                            ₹{inv.balanceDue.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </span>
                        ) : (
                          <span className="text-emerald-700">₹0.00 (Settled)</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-block rounded px-2.5 py-0.5 text-[10px] font-bold border whitespace-nowrap ${
                            inv.status === 'Paid'
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                              : inv.status === 'Overdue'
                              ? 'border-rose-200 bg-rose-50 text-rose-800'
                              : 'border-blue-200 bg-blue-50 text-blue-800'
                          }`}
                        >
                          {inv.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5 whitespace-nowrap">
                          <button
                            onClick={() => setPreviewDoc({ type: 'invoice', data: inv })}
                            className="rounded-lg p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors shrink-0"
                            title="Preview / Print Official PDF"
                          >
                            <Printer className="h-4 w-4" />
                          </button>

                          {inv.balanceDue > 0 && (
                            <>
                              <button
                                onClick={() => sendWhatsAppReminder(inv.id)}
                                className="flex items-center gap-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2.5 py-1 text-[10px] font-bold text-emerald-800 transition-colors whitespace-nowrap shrink-0"
                                title="Send WhatsApp payment reminder"
                              >
                                <MessageSquare className="h-3 w-3 shrink-0" />
                                <span>Remind ({inv.whatsappReminderCount})</span>
                              </button>

                              <button
                                onClick={() => onOpenPaymentModal(inv.id)}
                                className="flex items-center gap-1 rounded-lg bg-[#0F172A] hover:bg-[#1E293B] px-2.5 py-1 text-[10px] font-bold text-white transition-colors whitespace-nowrap shrink-0"
                                title="Record payment reference"
                              >
                                <CreditCard className="h-3 w-3 shrink-0" />
                                <span>Pay</span>
                              </button>
                            </>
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
      )}

      {/* Tab 2: Commercial Quotations */}
      {activeTab === 'quotations' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {quotations.map((quote) => (
            <div
              key={quote.id}
              className="ent-card p-5 space-y-4"
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-mono font-bold uppercase text-slate-500">
                    {quote.quotationNumber}
                  </span>
                  <h4 className="text-sm font-bold text-slate-900 mt-0.5">{quote.clientCompany}</h4>
                  <p className="text-[11px] text-slate-500">Recipient: {quote.clientName}</p>
                </div>

                <span
                  className={`rounded px-2.5 py-0.5 text-[10px] font-bold border ${
                    quote.status === 'Converted to Invoice'
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                      : 'border-slate-200 bg-slate-100 text-slate-700'
                  }`}
                >
                  {quote.status}
                </span>
              </div>

              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5 text-xs">
                <div className="flex justify-between text-[11px] text-slate-600">
                  <span>Scope Items:</span>
                  <span className="font-semibold text-slate-900">{quote.items.length} deliverables</span>
                </div>
                <div className="flex justify-between text-[11px] text-slate-600">
                  <span>GST Applicable:</span>
                  <span className="font-semibold text-slate-900">{quote.gstType === 'CGST_SGST' ? 'CGST 9% + SGST 9%' : 'IGST 18%'}</span>
                </div>
                <div className="flex justify-between text-xs pt-1 border-t border-slate-200">
                  <span className="font-bold text-slate-700">Total Proposal Value:</span>
                  <span className="font-mono font-extrabold text-slate-900 text-sm">
                    ₹{quote.total.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <button
                  onClick={() => setPreviewDoc({ type: 'quotation', data: quote })}
                  className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-slate-950"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>Preview PDF</span>
                </button>

                {quote.status !== 'Converted to Invoice' && (
                  <button
                    onClick={() => convertQuotationToInvoice(quote.id, 'Advance Billing')}
                    className="flex items-center gap-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 px-3 py-1.5 text-xs font-bold text-white transition-colors shadow-xs"
                  >
                    <span>Convert to Tax Invoice</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 3: Automated Project Closure Architecture Walkthrough */}
      {activeTab === 'closureFlow' && (
        <div className="ent-card p-6 space-y-6">
          <div>
            <h3 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-emerald-600" />
              Automated Project Closure & Billing State Machine
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              End-to-end reconciliation flow specified in Section 5 (Module 7). Guaranteed idempotent billing and automated reminder loops.
            </p>
          </div>

          <div className="relative border-l-2 border-slate-200 pl-6 space-y-6 my-4">
            
            <div className="relative">
              <span className="absolute -left-[31px] top-0 flex h-6 w-6 items-center justify-center rounded-full bg-slate-900 text-[10px] font-bold text-white">
                1
              </span>
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">PM Marks Project "Completed"</h4>
              <p className="text-[11px] text-slate-600 mt-0.5">
                Delivery milestone validation completed, final source code delivered to client MinIO bucket.
              </p>
            </div>

            <div className="relative">
              <span className="absolute -left-[31px] top-0 flex h-6 w-6 items-center justify-center rounded-full bg-slate-700 text-[10px] font-bold text-white">
                2
              </span>
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Automated Ledger Balance Check</h4>
              <p className="text-[11px] text-slate-600 mt-0.5">
                System evaluates <code className="text-slate-900 font-mono bg-slate-100 px-1 py-0.5 rounded">project.budget - project.paidAmount</code>.
              </p>
            </div>

            <div className="relative">
              <span className="absolute -left-[31px] top-0 flex h-6 w-6 items-center justify-center rounded-full bg-amber-600 text-[10px] font-bold text-white">
                3
              </span>
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">If Balance &gt; 0: Auto-Generate Final Tax Invoice</h4>
              <p className="text-[11px] text-slate-600 mt-0.5">
                Generates idempotent final tax invoice with CGST/SGST, enqueues BullMQ worker to email PDF to client, and arms 3-day WhatsApp reminder interval.
              </p>
            </div>

            <div className="relative">
              <span className="absolute -left-[31px] top-0 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-600 text-[10px] font-bold text-white">
                4
              </span>
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Once Settled (Balance == 0): Formal Closure & Certificate</h4>
              <p className="text-[11px] text-slate-600 mt-0.5">
                Clears all reminder queues, marks project fully archived, and issues official digital Project Completion Certificate.
              </p>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
