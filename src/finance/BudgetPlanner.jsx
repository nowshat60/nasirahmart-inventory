import React, { useState, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Plus, Search, TrendingUp, TrendingDown,
  Target, AlertCircle, CheckCircle2,
  Pencil, Trash2, X, Download, Printer, FileText
} from 'lucide-react';
import { cn } from '../lib/utils';
import { useToast } from '../context/ToastContext';
import { usePDFExport } from '../hooks/usePDFExport';
import { ConfirmDialog } from '../components/ConfirmDialog';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell, ReferenceLine
} from 'recharts';

const CATEGORIES  = ['Revenue', 'COGS', 'Salaries', 'Marketing', 'Utilities', 'Rent', 'Others'];
const PERIODS     = ['Monthly', 'Quarterly', 'Annually'];

const MOCK_BUDGETS = [
  { id: 1, category: 'Revenue',   period: 'Monthly', budgeted: 500000, actual: 462650, type: 'income' },
  { id: 2, category: 'COGS',      period: 'Monthly', budgeted: 280000, actual: 285400, type: 'expense' },
  { id: 3, category: 'Salaries',  period: 'Monthly', budgeted: 50000,  actual: 45000,  type: 'expense' },
  { id: 4, category: 'Marketing', period: 'Monthly', budgeted: 15000,  actual: 12000,  type: 'expense' },
  { id: 5, category: 'Utilities', period: 'Monthly', budgeted: 10000,  actual: 8500,   type: 'expense' },
  { id: 6, category: 'Rent',      period: 'Monthly', budgeted: 10000,  actual: 8000,   type: 'expense' },
];

const BLANK_BUDGET = { category: 'Revenue', period: 'Monthly', budgeted: 0, actual: 0, type: 'income' };

const variance     = (b) => b.actual - b.budgeted;
const variancePct  = (b) => b.budgeted > 0 ? ((variance(b) / b.budgeted) * 100).toFixed(1) : '0.0';
const isOverBudget = (b) => b.type === 'expense' ? b.actual > b.budgeted : b.actual < b.budgeted;

export const BudgetPlanner = () => {
  const [budgets, setBudgets]         = useState(MOCK_BUDGETS);
  const [searchTerm, setSearchTerm]   = useState('');
  const [periodFilter, setPeriodFilter] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState(null);
  const [form, setForm]               = useState(BLANK_BUDGET);
  const [saving, setSaving]           = useState(false);
  const [confirm, setConfirm]         = useState({ open: false, message: '', onConfirm: null });
  const tableRef = useRef(null);
  const { showToast } = useToast();
  const { exporting, exportPDF } = usePDFExport(tableRef, 'budget_report');

  const filtered = budgets.filter((b) => {
    const q = searchTerm.toLowerCase();
    return b.category.toLowerCase().includes(q) && (periodFilter === 'All' || b.period === periodFilter);
  });

  const chartData = useMemo(() =>
    filtered.map((b) => ({
      name:     b.category,
      Budgeted: b.budgeted,
      Actual:   b.actual,
      over:     isOverBudget(b),
    })),
  [filtered]);

  const totalBudgeted = budgets.reduce((s, b) => b.type === 'expense' ? s + b.budgeted : s, 0);
  const totalActual   = budgets.reduce((s, b) => b.type === 'expense' ? s + b.actual  : s, 0);
  const overBudgetCount = budgets.filter(isOverBudget).length;
  const revBudget  = budgets.find((b) => b.category === 'Revenue');
  const revVariance = revBudget ? variance(revBudget) : 0;

  const openAdd  = () => { setEditingBudget(null); setForm(BLANK_BUDGET); setIsModalOpen(true); };
  const openEdit = (b) => { setEditingBudget(b); setForm({ ...b }); setIsModalOpen(true); };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    await new Promise((r) => setTimeout(r, 400));
    if (editingBudget) {
      setBudgets((prev) => prev.map((b) => (b.id === editingBudget.id ? { ...form, id: b.id } : b)));
      showToast('Budget updated', 'success');
    } else {
      setBudgets((prev) => [...prev, { ...form, id: Date.now() }]);
      showToast('Budget added', 'success');
    }
    setIsModalOpen(false);
    setSaving(false);
  };

  const askDelete = (id) =>
    setConfirm({ open: true, message: 'This budget entry will be removed.', onConfirm: () => { setBudgets((p) => p.filter((b) => b.id !== id)); showToast('Budget deleted', 'success'); setConfirm({ open: false }); } });

  const progressWidth = (b) => Math.min((b.actual / b.budgeted) * 100, 100).toFixed(0);

  return (
    <div className="p-4 md:p-8 space-y-6 md:space-y-8 bg-slate-50/50 min-h-screen pt-24 print:pt-0 print:bg-white">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Budget Planner</h1>
          <p className="text-sm text-slate-500">Set budgets, track actuals, and monitor variances.</p>
        </div>
        <button onClick={openAdd} className="flex-1 sm:flex-none bg-teal-500 text-white px-6 py-3 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-teal-600 transition-all shadow-lg shadow-teal-500/20 text-sm">
          <Plus className="w-4 h-4" /> Add Budget
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 print:hidden">
        {[
          { label: 'Total Budgeted (Exp)', value: `TK ${totalBudgeted.toLocaleString()}`, color: 'text-slate-900' },
          { label: 'Total Actual (Exp)',   value: `TK ${totalActual.toLocaleString()}`,   color: totalActual > totalBudgeted ? 'text-rose-600' : 'text-emerald-600' },
          { label: 'Revenue Variance',     value: `${revVariance >= 0 ? '+' : ''}TK ${revVariance.toLocaleString()}`, color: revVariance >= 0 ? 'text-emerald-600' : 'text-rose-600' },
          { label: 'Over Budget Items',    value: overBudgetCount,                        color: overBudgetCount > 0 ? 'text-rose-500' : 'text-emerald-600' },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm">
            <p className="text-slate-400 font-bold text-xs uppercase tracking-wider mb-2">{label}</p>
            <p className={cn('text-xl font-black', color)}>{value}</p>
          </div>
        ))}
      </div>

      {/* Chart */}
      <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm print:hidden">
        <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest mb-4">Budgeted vs Actual</h3>
        <div className="h-[260px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} tickFormatter={(v) => `${(v / 1000).toFixed(0)}K`} />
              <Tooltip formatter={(v) => `TK ${v.toLocaleString()}`} contentStyle={{ borderRadius: '16px', border: 'none' }} />
              <Bar dataKey="Budgeted" fill="#94A3B8" radius={[4,4,0,0]} barSize={18} />
              <Bar dataKey="Actual" radius={[4,4,0,0]} barSize={18}>
                {chartData.map((d, i) => <Cell key={i} fill={d.over ? '#F43F5E' : '#10B981'} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="flex items-center gap-6 mt-2 justify-center">
          {[{ color: 'bg-slate-300', label: 'Budgeted' }, { color: 'bg-emerald-500', label: 'Actual (on track)' }, { color: 'bg-rose-500', label: 'Actual (over budget)' }].map((l) => (
            <div key={l.label} className="flex items-center gap-2 text-xs text-slate-500 font-bold">
              <div className={cn('w-3 h-3 rounded-full', l.color)} />{l.label}
            </div>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-4 md:p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
          <div className="flex flex-col sm:flex-row items-stretch gap-3">
            <div className="relative">
              <input type="text" placeholder="Search categories…" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="bg-slate-50 border-none rounded-xl py-2.5 pl-10 pr-4 text-sm focus:ring-2 focus:ring-teal-500 w-full md:w-56" />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            </div>
            <select value={periodFilter} onChange={(e) => setPeriodFilter(e.target.value)} className="bg-slate-50 border-none rounded-xl py-2.5 px-4 text-sm font-bold text-slate-600 focus:ring-2 focus:ring-teal-500">
              <option value="All">All Periods</option>
              {PERIODS.map((p) => <option key={p}>{p}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-4">
            <button onClick={() => window.print()} className="flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-slate-900"><Printer className="w-4 h-4" /> Print</button>
            <button onClick={() => exportPDF(showToast)} disabled={exporting} className="flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-slate-900 disabled:opacity-40"><FileText className="w-4 h-4" /> {exporting ? 'Exporting…' : 'PDF'}</button>
          </div>
        </div>

        <div ref={tableRef} className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50">
                {['Category', 'Period', 'Type', 'Budgeted', 'Actual', 'Progress', 'Variance', 'Actions'].map((h) => (
                  <th key={h} className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((b) => {
                const over    = isOverBudget(b);
                const vari    = variance(b);
                const variPct = variancePct(b);
                return (
                  <tr key={b.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-6 py-5 font-bold text-slate-900">{b.category}</td>
                    <td className="px-6 py-5 text-sm font-bold text-slate-400">{b.period}</td>
                    <td className="px-6 py-5">
                      <span className={cn('px-3 py-1 rounded-full text-xs font-bold', b.type === 'income' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700')}>
                        {b.type === 'income' ? 'Income' : 'Expense'}
                      </span>
                    </td>
                    <td className="px-6 py-5 font-bold text-slate-700 text-sm">TK {b.budgeted.toLocaleString()}</td>
                    <td className="px-6 py-5 font-bold text-slate-700 text-sm">TK {b.actual.toLocaleString()}</td>
                    <td className="px-6 py-5 w-40">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 bg-slate-100 rounded-full h-2 overflow-hidden">
                          <div className={cn('h-full rounded-full transition-all', over ? 'bg-rose-500' : 'bg-emerald-500')} style={{ width: `${progressWidth(b)}%` }} />
                        </div>
                        <span className="text-xs font-bold text-slate-500 w-8">{progressWidth(b)}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <div className={cn('flex items-center gap-1 text-sm font-black', over ? 'text-rose-600' : 'text-emerald-600')}>
                        {over ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                        {vari >= 0 ? '+' : ''}TK {vari.toLocaleString()} ({variPct}%)
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => openEdit(b)} className="p-2 text-slate-400 hover:text-blue-600 rounded-lg hover:bg-blue-50 transition-colors"><Pencil className="w-4 h-4" /></button>
                        <button onClick={() => askDelete(b.id)} className="p-2 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr><td colSpan={8} className="px-6 py-12 text-center text-slate-400 font-bold">No budget entries found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div initial={{ opacity: 0, scale: 0.92, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.92, y: 16 }} className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden">
              <div className="bg-teal-500 p-8 text-white flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center"><Target className="w-6 h-6" /></div>
                  <h3 className="text-xl font-bold">{editingBudget ? 'Edit Budget' : 'Add Budget'}</h3>
                </div>
                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-white/10 rounded-full"><X className="w-5 h-5" /></button>
              </div>
              <form onSubmit={handleSave} className="p-8 space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Category</label>
                    <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full bg-slate-50 border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-teal-500">
                      {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Period</label>
                    <select value={form.period} onChange={(e) => setForm({ ...form, period: e.target.value })} className="w-full bg-slate-50 border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-teal-500">
                      {PERIODS.map((p) => <option key={p}>{p}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Type</label>
                  <div className="flex gap-3">
                    {['income', 'expense'].map((t) => (
                      <button key={t} type="button" onClick={() => setForm({ ...form, type: t })} className={cn('flex-1 py-2.5 rounded-xl font-bold text-sm capitalize transition-all', form.type === t ? (t === 'income' ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white') : 'bg-slate-50 text-slate-500')}>
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Budgeted (TK)</label>
                    <input type="number" min="0" value={form.budgeted} onChange={(e) => setForm({ ...form, budgeted: Number(e.target.value) })} className="w-full bg-slate-50 border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-teal-500" required />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Actual (TK)</label>
                    <input type="number" min="0" value={form.actual} onChange={(e) => setForm({ ...form, actual: Number(e.target.value) })} className="w-full bg-slate-50 border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-teal-500" required />
                  </div>
                </div>
                {/* Variance preview */}
                {form.budgeted > 0 && (
                  <div className={cn('flex items-center justify-between rounded-2xl px-5 py-3', isOverBudget(form) ? 'bg-rose-50' : 'bg-emerald-50')}>
                    <span className={cn('text-sm font-bold', isOverBudget(form) ? 'text-rose-600' : 'text-emerald-600')}>Variance</span>
                    <span className={cn('font-black text-sm', isOverBudget(form) ? 'text-rose-700' : 'text-emerald-700')}>
                      {variance(form) >= 0 ? '+' : ''}TK {variance(form).toLocaleString()} ({variancePct(form)}%)
                    </span>
                  </div>
                )}
                <div className="flex gap-4 pt-2">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-4 text-slate-500 font-bold hover:bg-slate-50 rounded-2xl border border-slate-200">Cancel</button>
                  <button type="submit" disabled={saving} className="flex-[2] bg-teal-500 text-white py-4 rounded-2xl font-bold hover:bg-teal-600 shadow-lg shadow-teal-500/30 disabled:opacity-60">
                    {saving ? 'Saving…' : editingBudget ? 'Update Budget' : 'Save Budget'}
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