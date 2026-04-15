import React, { useState, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Plus, Search, FileText, Calendar,
  Download, Trash2, Pencil, X,
  Printer, AlertCircle, CheckCircle2, Clock
} from 'lucide-react';
import { cn } from '../lib/utils';
import { useToast } from '../context/ToastContext';
import { usePDFExport } from '../hooks/usePDFExport';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const TAX_TYPES   = ['VAT', 'Income Tax', 'Corporate Tax', 'Withholding Tax', 'Customs Duty'];
const TAX_PERIODS = ['Monthly', 'Quarterly', 'Annually'];
const STATUSES    = ['Pending', 'Filed', 'Paid', 'Overdue'];

const STATUS_STYLES = {
  Pending:  { badge: 'bg-amber-100 text-amber-700',   icon: Clock },
  Filed:    { badge: 'bg-blue-100 text-blue-700',     icon: FileText },
  Paid:     { badge: 'bg-emerald-100 text-emerald-700', icon: CheckCircle2 },
  Overdue:  { badge: 'bg-rose-100 text-rose-700',     icon: AlertCircle },
};

const MOCK_TAXES = [
  { id: 1, type: 'VAT',           period: 'Monthly',  dueDate: '2026-04-15', taxableAmount: 462650, rate: 15, taxAmount: 69397.5,  status: 'Pending' },
  { id: 2, type: 'Income Tax',    period: 'Quarterly', dueDate: '2026-03-31', taxableAmount: 111750, rate: 30, taxAmount: 33525,    status: 'Paid'    },
  { id: 3, type: 'Corporate Tax', period: 'Annually',  dueDate: '2026-06-30', taxableAmount: 111750, rate: 25, taxAmount: 27937.5,  status: 'Filed'   },
  { id: 4, type: 'VAT',           period: 'Monthly',  dueDate: '2026-03-15', taxableAmount: 450000, rate: 15, taxAmount: 67500,    status: 'Overdue' },
];

const BLANK_TAX = { type: 'VAT', period: 'Monthly', dueDate: '', taxableAmount: 0, rate: 15, status: 'Pending' };

const CHART_COLORS = { VAT: '#10B981', 'Income Tax': '#3B82F6', 'Corporate Tax': '#F59E0B', 'Withholding Tax': '#8B5CF6', 'Customs Duty': '#EF4444' };

export const TaxManagement = () => {
  const [taxes, setTaxes]             = useState(MOCK_TAXES);
  const [searchTerm, setSearchTerm]   = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTax, setEditingTax]   = useState(null);
  const [form, setForm]               = useState(BLANK_TAX);
  const [saving, setSaving]           = useState(false);
  const [confirm, setConfirm]         = useState({ open: false, message: '', onConfirm: null });
  const tableRef = useRef(null);
  const { showToast } = useToast();
  const { exporting, exportPDF } = usePDFExport(tableRef, 'tax_report');

  // Auto-calculate tax amount from rate
  const computedTaxAmount = useMemo(() => +(form.taxableAmount * (form.rate / 100)).toFixed(2), [form.taxableAmount, form.rate]);

  const chartData = useMemo(() =>
    TAX_TYPES.map((type) => ({
      name: type,
      value: taxes.filter((t) => t.type === type).reduce((s, t) => s + t.taxAmount, 0),
    })).filter((d) => d.value > 0),
  [taxes]);

  const openAdd  = () => { setEditingTax(null); setForm(BLANK_TAX); setIsModalOpen(true); };
  const openEdit = (tax) => { setEditingTax(tax); setForm({ ...tax }); setIsModalOpen(true); };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    await new Promise((r) => setTimeout(r, 400));
    const record = { ...form, taxAmount: computedTaxAmount };
    if (editingTax) {
      setTaxes((prev) => prev.map((t) => (t.id === editingTax.id ? { ...record, id: t.id } : t)));
      showToast('Tax record updated', 'success');
    } else {
      setTaxes((prev) => [...prev, { ...record, id: Date.now() }]);
      showToast('Tax record added', 'success');
    }
    setIsModalOpen(false);
    setSaving(false);
  };

  const askDelete = (id) =>
    setConfirm({ open: true, message: 'This tax record will be permanently deleted.', onConfirm: () => { setTaxes((p) => p.filter((t) => t.id !== id)); showToast('Record deleted', 'success'); setConfirm({ open: false }); } });

  const markPaid = (id) => {
    setTaxes((prev) => prev.map((t) => (t.id === id ? { ...t, status: 'Paid' } : t)));
    showToast('Marked as paid', 'success');
  };

  const filtered = taxes.filter((t) => {
    const q = searchTerm.toLowerCase();
    return t.type.toLowerCase().includes(q) && (statusFilter === 'All' || t.status === statusFilter);
  });

  const totalLiability = taxes.filter((t) => t.status !== 'Paid').reduce((s, t) => s + t.taxAmount, 0);
  const totalPaid      = taxes.filter((t) => t.status === 'Paid').reduce((s, t) => s + t.taxAmount, 0);
  const overdue        = taxes.filter((t) => t.status === 'Overdue').length;

  return (
    <div className="p-4 md:p-8 space-y-6 md:space-y-8 bg-slate-50/50 min-h-screen pt-24 print:pt-0 print:bg-white">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Tax Management</h1>
          <p className="text-sm text-slate-500">Track VAT, income tax, corporate tax, and compliance deadlines.</p>
        </div>
        <button onClick={openAdd} className="flex-1 sm:flex-none bg-indigo-500 text-white px-6 py-3 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-indigo-600 transition-all shadow-lg shadow-indigo-500/20 text-sm">
          <Plus className="w-4 h-4" /> Add Tax Record
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 print:hidden">
        {[
          { label: 'Total Tax Liability', value: `TK ${totalLiability.toLocaleString()}`, color: 'text-rose-600' },
          { label: 'Total Paid',          value: `TK ${totalPaid.toLocaleString()}`,      color: 'text-emerald-600' },
          { label: 'Overdue',             value: overdue,                                  color: 'text-rose-500' },
          { label: 'Tax Records',         value: taxes.length,                             color: 'text-slate-900' },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm">
            <p className="text-slate-400 font-bold text-xs uppercase tracking-wider mb-2">{label}</p>
            <p className={cn('text-xl font-black', color)}>{value}</p>
          </div>
        ))}
      </div>

      {overdue > 0 && (
        <div className="flex items-center gap-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl p-4 text-sm font-bold print:hidden">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          You have {overdue} overdue tax filing{overdue > 1 ? 's' : ''}. Please file immediately to avoid penalties.
        </div>
      )}

      {/* Chart */}
      <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm print:hidden">
        <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest mb-4">Tax Amount by Type</h3>
        <div className="h-[220px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} tickFormatter={(v) => `${(v / 1000).toFixed(0)}K`} />
              <Tooltip formatter={(v) => `TK ${v.toLocaleString()}`} contentStyle={{ borderRadius: '16px', border: 'none' }} />
              <Bar dataKey="value" radius={[6, 6, 0, 0]} barSize={36}>
                {chartData.map((d) => <Cell key={d.name} fill={CHART_COLORS[d.name] ?? '#64748b'} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-4 md:p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
          <div className="flex flex-col sm:flex-row items-stretch gap-3">
            <div className="relative">
              <input type="text" placeholder="Search tax type…" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="bg-slate-50 border-none rounded-xl py-2.5 pl-10 pr-4 text-sm focus:ring-2 focus:ring-indigo-500 w-full md:w-56" />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            </div>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="bg-slate-50 border-none rounded-xl py-2.5 px-4 text-sm font-bold text-slate-600 focus:ring-2 focus:ring-indigo-500">
              <option value="All">All Statuses</option>
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-4">
            <button onClick={() => window.print()} className="flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-slate-900 transition-colors"><Printer className="w-4 h-4" /> Print</button>
            <button onClick={() => exportPDF(showToast)} disabled={exporting} className="flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-slate-900 disabled:opacity-40 transition-colors"><FileText className="w-4 h-4" /> {exporting ? 'Exporting…' : 'PDF'}</button>
          </div>
        </div>

        <div ref={tableRef} className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50">
                {['Tax Type', 'Period', 'Due Date', 'Taxable Amount', 'Rate', 'Tax Amount', 'Status', 'Actions'].map((h) => (
                  <th key={h} className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((tax) => {
                const { badge, icon: Icon } = STATUS_STYLES[tax.status] ?? STATUS_STYLES.Pending;
                const isOverdue = tax.status === 'Overdue';
                return (
                  <tr key={tax.id} className={cn('hover:bg-slate-50/50 transition-colors group', isOverdue && 'bg-rose-50/30')}>
                    <td className="px-6 py-5 font-bold text-slate-900">{tax.type}</td>
                    <td className="px-6 py-5 text-sm font-bold text-slate-500">{tax.period}</td>
                    <td className="px-6 py-5">
                      <div className={cn('flex items-center gap-2 text-sm font-bold', isOverdue ? 'text-rose-600' : 'text-slate-500')}>
                        <Calendar className="w-4 h-4" />
                        {new Date(tax.dueDate).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="px-6 py-5 font-bold text-slate-700 text-sm">TK {tax.taxableAmount.toLocaleString()}</td>
                    <td className="px-6 py-5 font-bold text-slate-500 text-sm">{tax.rate}%</td>
                    <td className="px-6 py-5 font-black text-slate-900">TK {tax.taxAmount.toLocaleString()}</td>
                    <td className="px-6 py-5">
                      <span className={cn('px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 w-fit', badge)}>
                        <Icon className="w-3 h-3" /> {tax.status}
                      </span>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        {tax.status !== 'Paid' && (
                          <button onClick={() => markPaid(tax.id)} title="Mark as Paid" className="p-2 text-slate-400 hover:text-emerald-600 rounded-lg hover:bg-emerald-50 transition-colors"><CheckCircle2 className="w-4 h-4" /></button>
                        )}
                        <button onClick={() => openEdit(tax)} title="Edit" className="p-2 text-slate-400 hover:text-blue-600 rounded-lg hover:bg-blue-50 transition-colors"><Pencil className="w-4 h-4" /></button>
                        <button onClick={() => askDelete(tax.id)} title="Delete" className="p-2 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr><td colSpan={8} className="px-6 py-12 text-center text-slate-400 font-bold">No tax records found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div initial={{ opacity: 0, scale: 0.92, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.92, y: 16 }} className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden">
              <div className="bg-indigo-500 p-8 text-white flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center"><FileText className="w-6 h-6" /></div>
                  <h3 className="text-xl font-bold">{editingTax ? 'Edit Tax Record' : 'Add Tax Record'}</h3>
                </div>
                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-white/10 rounded-full"><X className="w-5 h-5" /></button>
              </div>
              <form onSubmit={handleSave} className="p-8 space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Tax Type</label>
                    <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="w-full bg-slate-50 border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-indigo-500">
                      {TAX_TYPES.map((t) => <option key={t}>{t}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Period</label>
                    <select value={form.period} onChange={(e) => setForm({ ...form, period: e.target.value })} className="w-full bg-slate-50 border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-indigo-500">
                      {TAX_PERIODS.map((p) => <option key={p}>{p}</option>)}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Due Date</label>
                    <input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} className="w-full bg-slate-50 border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-indigo-500" required />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Status</label>
                    <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full bg-slate-50 border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-indigo-500">
                      {STATUSES.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Taxable Amount (TK)</label>
                    <input type="number" min="0" value={form.taxableAmount} onChange={(e) => setForm({ ...form, taxableAmount: Number(e.target.value) })} className="w-full bg-slate-50 border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-indigo-500" required />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Tax Rate (%)</label>
                    <input type="number" min="0" max="100" step="0.5" value={form.rate} onChange={(e) => setForm({ ...form, rate: Number(e.target.value) })} className="w-full bg-slate-50 border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-indigo-500" required />
                  </div>
                </div>
                {/* Auto-calculated */}
                <div className="flex items-center justify-between bg-indigo-50 rounded-2xl px-5 py-3">
                  <span className="text-sm font-bold text-indigo-600">Calculated Tax Amount</span>
                  <span className="font-black text-indigo-700">TK {computedTaxAmount.toLocaleString()}</span>
                </div>
                <div className="flex gap-4 pt-2">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-4 text-slate-500 font-bold hover:bg-slate-50 rounded-2xl border border-slate-200">Cancel</button>
                  <button type="submit" disabled={saving} className="flex-[2] bg-indigo-500 text-white py-4 rounded-2xl font-bold hover:bg-indigo-600 shadow-lg shadow-indigo-500/30 disabled:opacity-60">
                    {saving ? 'Saving…' : editingTax ? 'Update Record' : 'Save Record'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <ConfirmDialog open={confirm.open} message={confirm.message} onConfirm={confirm.onConfirm} onCancel={() => setConfirm({ open: false })} />
    </div>
  );
};