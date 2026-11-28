import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, ReceiptIndianRupee } from 'lucide-react';
import { useCrm } from '../../context/CrmContext';
import { InvoiceLineItem } from '../../types';

export interface NewQuotationModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: {
    clientName?: string;
    clientCompany?: string;
    dealValue?: number;
    scope?: string;
  };
}

export const NewQuotationModal: React.FC<NewQuotationModalProps> = ({
  isOpen,
  onClose,
  initialData
}) => {
  const { createQuotation } = useCrm();

  const [clientName, setClientName] = useState(initialData?.clientName || '');
  const [clientCompany, setClientCompany] = useState(initialData?.clientCompany || '');
  const [gstType, setGstType] = useState<'CGST_SGST' | 'IGST'>('CGST_SGST');
  const [items, setItems] = useState<Omit<InvoiceLineItem, 'id'>[]>([
    {
      description: initialData?.scope || 'Enterprise Cloud Architecture Blueprint & DB Schemas',
      hsnSac: '998314',
      quantity: 1,
      unitPrice: initialData?.dealValue ? Math.round(initialData.dealValue / 1.18) : 150000,
      amount: initialData?.dealValue ? Math.round(initialData.dealValue / 1.18) : 150000
    }
  ]);

  useEffect(() => {
    if (isOpen && initialData) {
      if (initialData.clientName) setClientName(initialData.clientName);
      if (initialData.clientCompany) setClientCompany(initialData.clientCompany);
      if (initialData.dealValue) {
        const itemAmount = Math.round(initialData.dealValue / 1.18);
        setItems([
          {
            description: initialData.scope || 'Custom Enterprise Software Delivery Phase',
            hsnSac: '998314',
            quantity: 1,
            unitPrice: itemAmount,
            amount: itemAmount
          }
        ]);
      }
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const handleAddItem = () => {
    setItems([
      ...items,
      {
        description: 'Frontend React/Next.js Responsive UI Module',
        hsnSac: '998314',
        quantity: 1,
        unitPrice: 100000,
        amount: 100000
      }
    ]);
  };

  const handleRemoveItem = (idx: number) => {
    setItems(items.filter((_, i) => i !== idx));
  };

  const handleItemChange = (idx: number, field: string, value: any) => {
    const updated = [...items];
    const item = { ...updated[idx], [field]: value };
    if (field === 'quantity' || field === 'unitPrice') {
      item.amount = (Number(item.quantity) || 1) * (Number(item.unitPrice) || 0);
    }
    updated[idx] = item;
    setItems(updated);
  };

  const subtotal = items.reduce((acc, it) => acc + (Number(it.amount) || 0), 0);
  const gstAmount = Math.round(subtotal * 0.18);
  const total = subtotal + gstAmount;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientCompany || items.length === 0) return;

    createQuotation({
      clientName: clientName || 'Purchasing Department',
      clientCompany,
      date: new Date().toISOString().split('T')[0],
      validUntil: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      items: items.map((it, idx) => ({ ...it, id: `item_${Date.now()}_${idx}` })),
      subtotal,
      discountPercent: 0,
      gstType,
      gstAmount,
      total,
      status: 'Sent'
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 animate-in fade-in">
      <div className="relative w-full max-w-2xl rounded-2xl bg-white border border-slate-200 p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
        
        <div className="flex items-center justify-between pb-3 border-b border-slate-200">
          <div>
            <h3 className="text-base font-bold text-slate-900">Generate Commercial Quotation</h3>
            <p className="text-xs text-slate-500">Dynamic GST software estimation engine</p>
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
              <label className="block text-slate-600 font-semibold mb-1">Client Company</label>
              <input
                type="text"
                required
                placeholder="e.g. Reliance Logistics Ltd"
                value={clientCompany}
                onChange={(e) => setClientCompany(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:border-slate-400"
              />
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Attn Contact Name</label>
              <input
                type="text"
                placeholder="e.g. Sandeep Mehta"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900 focus:outline-none focus:border-slate-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-600 font-semibold mb-1">GST Tax Architecture</label>
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 cursor-pointer text-slate-700">
                <input
                  type="radio"
                  name="gst"
                  checked={gstType === 'CGST_SGST'}
                  onChange={() => setGstType('CGST_SGST')}
                  className="accent-slate-900"
                />
                <span>Intra-state Maharashtra (CGST 9% + SGST 9%)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer text-slate-700">
                <input
                  type="radio"
                  name="gst"
                  checked={gstType === 'IGST'}
                  onChange={() => setGstType('IGST')}
                  className="accent-slate-900"
                />
                <span>Inter-state Out-of-State (IGST 18%)</span>
              </label>
            </div>
          </div>

          {/* Line items table */}
          <div className="space-y-2 pt-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-700 uppercase tracking-wider text-[11px]">
                Deliverable Line Items
              </span>
              <button
                type="button"
                onClick={handleAddItem}
                className="flex items-center gap-1 text-[11px] font-semibold text-slate-900 hover:underline"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Item</span>
              </button>
            </div>

            <div className="space-y-2">
              {items.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2 p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                  <input
                    type="text"
                    placeholder="Item description"
                    value={item.description}
                    onChange={(e) => handleItemChange(idx, 'description', e.target.value)}
                    className="flex-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900"
                  />
                  <input
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(e) => handleItemChange(idx, 'quantity', e.target.value)}
                    className="w-16 rounded-md border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-900 font-mono text-center"
                  />
                  <input
                    type="number"
                    value={item.unitPrice}
                    onChange={(e) => handleItemChange(idx, 'unitPrice', e.target.value)}
                    className="w-28 rounded-md border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-900 font-mono text-right"
                  />
                  <span className="w-28 text-right font-mono font-bold text-slate-900">
                    ₹{item.amount.toLocaleString('en-IN')}
                  </span>
                  {items.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(idx)}
                      className="p-1.5 text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Subtotal & Total Preview */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1 text-right">
            <div className="flex justify-between text-slate-600 text-xs">
              <span>Subtotal:</span>
              <span className="font-mono text-slate-900 font-semibold">₹{subtotal.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-slate-600 text-xs">
              <span>GST 18%:</span>
              <span className="font-mono text-slate-700">₹{gstAmount.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-sm font-bold text-slate-900 pt-1 border-t border-slate-200">
              <span>Total Estimation (INR):</span>
              <span className="font-mono text-slate-900 text-base">₹{total.toLocaleString('en-IN')}</span>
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
              Create Quotation
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
