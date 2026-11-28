import React from 'react';
import { X, Printer, Download, ShieldCheck } from 'lucide-react';
import { useCrm } from '../../context/CrmContext';

export const InvoicePrintModal: React.FC = () => {
  const { previewDoc, setPreviewDoc } = useCrm();

  if (!previewDoc) return null;

  const isInvoice = previewDoc.type === 'invoice';
  const data = previewDoc.data;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 overflow-y-auto animate-in fade-in">
      <div className="relative w-full max-w-3xl rounded-2xl bg-white text-slate-900 shadow-2xl p-8 sm:p-10 my-8 overflow-hidden font-sans border border-slate-200">
        
        {/* Modal Controls Bar (Hidden on actual print) */}
        <div className="flex items-center justify-between pb-6 mb-6 border-b border-slate-200 print:hidden">
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-700 border border-indigo-200">
              {isInvoice ? 'Official Tax Invoice Preview' : 'Commercial Quotation Document'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 px-4 py-2 text-xs font-bold text-white shadow-md transition-all active:scale-[0.98]"
            >
              <Printer className="h-4 w-4" />
              <span>Print / Save PDF</span>
            </button>
            <button
              onClick={() => setPreviewDoc(null)}
              className="rounded-xl p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Official Letterhead Header */}
        <div className="flex items-start justify-between border-b border-slate-300 pb-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-black tracking-tight text-slate-900">SMARTINDIA</span>
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                Technologies
              </span>
            </div>
            <p className="text-xs text-slate-600 mt-1 max-w-xs">
              SMARTINDIA TECHNOLOGIES PRIVATE LIMITED<br />
              Tower 4, Mindspace SEZ, Airoli West, Navi Mumbai, Maharashtra 400708<br />
              <strong>GSTIN:</strong> 27AAACS1429B1Z8 • <strong>PAN:</strong> AAACS1429B
            </p>
          </div>

          <div className="text-right">
            <h1 className="text-xl font-black uppercase tracking-wider text-slate-900">
              {isInvoice ? 'TAX INVOICE' : 'FORMAL QUOTATION'}
            </h1>
            <p className="text-sm font-mono font-bold text-indigo-600 mt-1">
              {isInvoice ? data.invoiceNumber : data.quotationNumber}
            </p>
            <p className="text-xs text-slate-500 font-mono mt-0.5">Date: {data.date}</p>
            <p className="text-xs text-slate-500 font-mono">
              Due Date: {isInvoice ? data.dueDate : data.validUntil}
            </p>
          </div>
        </div>

        {/* Bill To / Consignee */}
        <div className="grid grid-cols-2 gap-6 my-6 text-xs">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
              Billed To (Client / Consignee):
            </span>
            <p className="font-bold text-sm text-slate-900">{data.clientCompany}</p>
            <p className="text-slate-600 mt-0.5">Attn: {data.clientName}</p>
            {data.clientAddress && <p className="text-slate-500 mt-0.5">{data.clientAddress}</p>}
            {data.clientGst && (
              <p className="font-mono text-slate-700 mt-1">
                <strong>Client GSTIN:</strong> {data.clientGst}
              </p>
            )}
          </div>

          <div className="text-right">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
              Supply & Payment Mode:
            </span>
            <p className="text-slate-700 font-medium">Place of Supply: Maharashtra (27)</p>
            <p className="text-slate-700 font-medium">SAC Code: 998314 (IT Design & Dev)</p>
            {isInvoice && (
              <p className="text-slate-700 font-medium">
                Billing Model: <strong>{data.billingType}</strong>
              </p>
            )}
          </div>
        </div>

        {/* Line Items Table */}
        <div className="overflow-x-auto my-6">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100 text-slate-700 text-[10px] font-bold uppercase tracking-wider border-y border-slate-300">
              <tr>
                <th className="py-2.5 px-3">#</th>
                <th className="py-2.5 px-3">Description of Software Services</th>
                <th className="py-2.5 px-3">HSN / SAC</th>
                <th className="py-2.5 px-3 text-center">Qty</th>
                <th className="py-2.5 px-3 text-right">Unit Rate (₹)</th>
                <th className="py-2.5 px-3 text-right">Amount (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-800">
              {data.items?.map((item: any, idx: number) => (
                <tr key={idx}>
                  <td className="py-3 px-3 font-mono text-slate-500">{idx + 1}</td>
                  <td className="py-3 px-3 font-medium text-slate-900">{item.description}</td>
                  <td className="py-3 px-3 font-mono text-slate-600">{item.hsnSac || '998314'}</td>
                  <td className="py-3 px-3 font-mono text-center">{item.quantity}</td>
                  <td className="py-3 px-3 font-mono text-right">
                    {Number(item.unitPrice).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="py-3 px-3 font-mono font-bold text-right">
                    {Number(item.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals & Tax Calculation Breakdown */}
        <div className="flex flex-col sm:flex-row items-start justify-between gap-6 my-6 pt-2">
          
          {/* Bank Account Details */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs space-y-1 w-full sm:max-w-xs">
            <p className="font-bold text-slate-900 text-[11px] uppercase tracking-wider">
              Bank Remittance Instructions
            </p>
            <p className="text-slate-600 font-mono">Bank: HDFC Bank Ltd</p>
            <p className="text-slate-600 font-mono">A/C: 50200098129031 (Current)</p>
            <p className="text-slate-600 font-mono">IFSC: HDFC0000240</p>
            <p className="text-slate-600 font-mono">Branch: Airoli Mindspace, Navi Mumbai</p>
          </div>

          {/* Subtotal, GST, Total */}
          <div className="w-full sm:max-w-xs space-y-2 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal:</span>
              <span className="font-mono font-semibold">
                ₹{Number(data.subtotal).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
            </div>

            {data.gstType === 'CGST_SGST' ? (
              <>
                <div className="flex justify-between text-slate-600">
                  <span>CGST (9.0%):</span>
                  <span className="font-mono font-semibold">
                    ₹{(Number(data.gstAmount) / 2).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>SGST (9.0%):</span>
                  <span className="font-mono font-semibold">
                    ₹{(Number(data.gstAmount) / 2).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
              </>
            ) : (
              <div className="flex justify-between text-slate-600">
                <span>IGST (18.0%):</span>
                <span className="font-mono font-semibold">
                  ₹{Number(data.gstAmount).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
            )}

            <div className="flex justify-between text-sm font-bold text-slate-900 pt-2 border-t-2 border-slate-900">
              <span>Grand Total:</span>
              <span className="font-mono text-base text-indigo-700">
                ₹{Number(data.total).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
            </div>

            {isInvoice && (
              <>
                <div className="flex justify-between text-xs text-emerald-700 pt-1">
                  <span>Amount Realized:</span>
                  <span className="font-mono font-bold">
                    ₹{Number(data.amountPaid).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between text-xs font-bold text-rose-700 pt-1 border-t border-slate-200">
                  <span>Balance Due:</span>
                  <span className="font-mono">
                    ₹{Number(data.balanceDue).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </>
            )}
          </div>

        </div>

        {/* Footer & Signature */}
        <div className="pt-8 mt-6 border-t border-slate-200 flex items-end justify-between text-xs text-slate-500">
          <div>
            <p>This is a computer-generated document requiring no physical signature.</p>
            <p className="mt-0.5">SMARTINDIA Operations OS • Verification ID: {data.id}</p>
          </div>

          <div className="text-center">
            <div className="h-10 border-b border-slate-400 w-36 mb-1"></div>
            <p className="font-bold text-slate-800">Authorized Signatory</p>
            <p className="text-[10px]">For SMARTINDIA Tech Pvt Ltd</p>
          </div>
        </div>

      </div>
    </div>
  );
};
