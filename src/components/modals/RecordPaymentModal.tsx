import React, { useState } from 'react';
import { X, CreditCard, ReceiptIndianRupee, ShieldCheck } from 'lucide-react';
import { useCrm } from '../../context/CrmContext';

export const RecordPaymentModal: React.FC<{
  invoiceId: string | null;
  onClose: () => void;
}> = ({ invoiceId, onClose }) => {
  const { invoices, recordPayment } = useCrm();

  const invoice = invoices.find((i) => i.id === invoiceId);

  const [amount, setAmount] = useState<string>(invoice ? invoice.balanceDue.toString() : '100000');
  const [method, setMethod] = useState<'NEFT / RTGS' | 'UPI' | 'Credit Card' | 'Cheque'>('NEFT / RTGS');
  const [referenceNo, setReferenceNo] = useState(`UTR/${new Date().getFullYear()}/${Math.floor(100000 + Math.random() * 900000)}`);

  if (!invoiceId || !invoice) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = Number(amount);
    if (!numAmount || numAmount <= 0) return;

    recordPayment(invoice.id, numAmount, method, referenceNo);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 animate-in fade-in">
      <div className="relative w-full max-w-md rounded-2xl bg-white border border-slate-200 p-6 shadow-2xl space-y-5">
        
        <div className="flex items-center justify-between pb-3 border-b border-slate-200">
          <div>
            <h3 className="text-base font-bold text-slate-900">Record Payment Settlement</h3>
            <p className="text-xs text-slate-500">Invoice #{invoice.invoiceNumber} • {invoice.clientCompany}</p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
            <div className="flex justify-between text-slate-600 text-[11px]">
              <span>Total Invoice Amount:</span>
              <span className="font-mono text-slate-900 font-bold">₹{invoice.total.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-slate-600 text-[11px]">
              <span>Already Realized:</span>
              <span className="font-mono text-emerald-700 font-bold">₹{invoice.amountPaid.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-slate-600 text-[11px] pt-1 border-t border-slate-200">
              <span>Remaining Balance Due:</span>
              <span className="font-mono text-rose-600 font-extrabold text-sm">₹{invoice.balanceDue.toLocaleString('en-IN')}</span>
            </div>
          </div>

          <div>
            <label className="block text-slate-600 font-semibold mb-1">Settlement Amount to Record (₹ INR)</label>
            <input
              type="number"
              required
              max={invoice.balanceDue}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 font-mono text-sm font-bold focus:outline-none focus:border-emerald-600"
            />
          </div>

          <div>
            <label className="block text-slate-600 font-semibold mb-1">Payment Remittance Method</label>
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value as any)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:border-slate-400"
            >
              <option value="NEFT / RTGS">NEFT / RTGS Bank Transfer</option>
              <option value="UPI">UPI Instant Payment</option>
              <option value="Credit Card">Corporate Credit Card</option>
              <option value="Cheque">Account Payee Cheque</option>
            </select>
          </div>

          <div>
            <label className="block text-slate-600 font-semibold mb-1">Transaction Reference / UTR Number</label>
            <input
              type="text"
              required
              placeholder="e.g. HDFCN26102488912"
              value={referenceNo}
              onChange={(e) => setReferenceNo(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 font-mono focus:outline-none focus:border-slate-400"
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
              className="rounded-lg bg-emerald-600 hover:bg-emerald-500 px-5 py-2 font-bold text-white shadow-xs transition-colors"
            >
              Confirm Payment & Issue Receipt
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
