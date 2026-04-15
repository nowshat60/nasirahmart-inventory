import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Plus, Search, Wallet, User,
  Calendar, Download, Trash2, Pencil,
  X, FileText, Printer, CheckCircle2
} from 'lucide-react';
import { cn } from '../lib/utils';
import { useToast } from '../context/ToastContext';
import { usePDFExport } from '../hooks/usePDFExport';
import { ConfirmDialog } from '../components/ConfirmDialog';

const DEPARTMENTS = ['Engineering', 'Marketing', 'Sales', 'Operations', 'HR', 'Finance'];

const MOCK_EMPLOYEES = [
  { id: 1, name: 'Arif Hossain',    designation: 'Sr. Developer',    department: 'Engineering', basicSalary: 35000, allowance: 5000,  deduction: 2000, status: 'Active' },
  { id: 2, name: 'Sumaiya Akter',   designation: 'Marketing Manager', department: 'Marketing',   basicSalary: 28000, allowance: 4000,  deduction: 1500, status: 'Active' },
  { id: 3, name: 'Raihan Islam',    designation: 'Sales Executive',   department: 'Sales',       basicSalary: 20000, allowance: 3000,  deduction: 1000, status: 'Active' },
  { id: 4, name: 'Nusrat Jahan',    designation: 'HR Officer',        department: 'HR',          basicSalary: 22000, allowance: 3500,  deduction: 1200, status: 'Active' },
  { id: 5, name: 'Tanvir Ahmed',    designation: 'Accountant',        department: 'Finance',     basicSalary: 25000, allowance: 4000,  deduction: 1500, status: 'Inactive' },
];

const BLANK_EMP = { name: '', designation: '', department: 'Engineering', basicSalary: 0, allowance: 0, deduction: 0, status: 'Active' };

const net = (emp) => emp.basicSalary + emp.allowance - emp.deduction;

const initials = (name) => name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();

const AVATAR_COLORS = ['bg-blue-100 text-blue-700', 'bg-emerald-100 text-emerald-700', 'bg-violet-100 text-violet-700', 'bg-amber-100 text-amber-700', 'bg-rose-100 text-rose-700'];

export const PayrollManagement = () => {
  const [employees, setEmployees]     = useState(MOCK_EMPLOYEES);
  const [searchTerm, setSearchTerm]   = useState('');
  const [deptFilter, setDeptFilter]   = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEmp, setEditingEmp]   = useState(null);
  const [form, setForm]               = useState(BLANK_EMP);
  const [saving, setSaving]           = useState(false);
  const [payslipEmp, setPayslipEmp]   = useState(null);
  const [confirm, setConfirm]         = useState({ open: false, message: '', onConfirm: null });
  const tableRef  = useRef(null);
  const payslipRef = useRef(null);
  const { showToast } = useToast();
  const { exporting: expTable,   exportPDF: expTablePDF }   = usePDFExport(tableRef,   'payroll_report');
  const { exporting: expPayslip, exportPDF: expPayslipPDF } = usePDFExport(payslipRef, 'payslip');

  const openAdd  = () => { setEditingEmp(null); setForm(BLANK_EMP); setIsModalOpen(true); };
  const openEdit = (emp) => { setEditingEmp(emp); setForm({ ...emp }); setIsModalOpen(true); };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    await new Promise((r) => setTimeout(r, 400));
    if (editingEmp) {
      setEmployees((prev) => prev.map((em) => (em.id === editingEmp.id ? { ...form, id: em.id } : em)));
      showToast('Employee updated', 'success');
    } else {
      setEmployees((prev) => [...prev, { ...form, id: Date.now() }]);
      showToast('Employee added', 'success');
    }
    setIsModalOpen(false);
    setSaving(false);
  };

  const askDelete = (id) =>
    setConfirm({ open: true, message: 'This employee record will be removed from payroll.', onConfirm: () => { setEmployees((p) => p.filter((e) => e.id !== id)); showToast('Employee removed', 'success'); setConfirm({ open: false }); } });

  const filtered = employees.filter((em) => {
    const q = searchTerm.toLowerCase();
    return (em.name.toLowerCase().includes(q) || em.designation.toLowerCase().includes(q))
      && (deptFilter === 'All' || em.department === deptFilter);
  });

  const totalPayroll = employees.filter((e) => e.status === 'Active').reduce((s, e) => s + net(e), 0);
  const activeCount  = employees.filter((e) => e.status === 'Active').length;

  const month = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  return (
    <div className="p-4 md:p-8 space-y-6 md:space-y-8 bg-slate-50/50 min-h-screen pt-24 print:pt-0 print:bg-white">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Payroll Management</h1>
          <p className="text-sm text-slate-500">Manage staff salaries, allowances, and payslips.</p>
        </div>
        <button onClick={openAdd} className="flex-1 sm:flex-none bg-emerald-500 text-white px-6 py-3 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-500/20 text-sm">
          <Plus className="w-4 h-4" /> Add Employee
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 print:hidden">
        {[
          { label: 'Active Employees', value: activeCount,                       suffix: '',      color: 'text-slate-900' },
          { label: 'Monthly Payroll',  value: `TK ${totalPayroll.toLocaleString()}`, suffix: '',  color: 'text-emerald-600' },
          { label: 'Avg. Net Salary',  value: activeCount ? `TK ${Math.round(totalPayroll / activeCount).toLocaleString()}` : '—', suffix: '', color: 'text-blue-600' },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <p className="text-slate-500 font-bold text-xs uppercase tracking-wider mb-2">{label}</p>
            <p className={cn('text-2xl font-black', color)}>{value}</p>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-4 md:p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
          <div className="flex flex-col sm:flex-row items-stretch gap-3">
            <div className="relative">
              <input type="text" placeholder="Search employees…" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="bg-slate-50 border-none rounded-xl py-2.5 pl-10 pr-4 text-sm focus:ring-2 focus:ring-emerald-500 w-full md:w-56" />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            </div>
            <select value={deptFilter} onChange={(e) => setDeptFilter(e.target.value)} className="bg-slate-50 border-none rounded-xl py-2.5 px-4 text-sm font-bold text-slate-600 focus:ring-2 focus:ring-emerald-500">
              <option value="All">All Departments</option>
              {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-4">
            <button onClick={() => window.print()} className="flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-slate-900 transition-colors"><Printer className="w-4 h-4" /> Print</button>
            <button onClick={() => expTablePDF(showToast)} disabled={expTable} className="flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-slate-900 disabled:opacity-40 transition-colors"><FileText className="w-4 h-4" /> {expTable ? 'Exporting…' : 'PDF'}</button>
          </div>
        </div>

        <div ref={tableRef} className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50">
                {['Employee', 'Department', 'Basic Salary', 'Allowance', 'Deduction', 'Net Pay', 'Status', 'Actions'].map((h) => (
                  <th key={h} className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((emp, idx) => (
                <tr key={emp.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-3">
                      <div className={cn('w-9 h-9 rounded-full flex items-center justify-center text-xs font-black flex-shrink-0', AVATAR_COLORS[idx % AVATAR_COLORS.length])}>
                        {initials(emp.name)}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 text-sm">{emp.name}</p>
                        <p className="text-slate-400 text-xs">{emp.designation}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-5 text-sm font-bold text-slate-500">{emp.department}</td>
                  <td className="px-6 py-5 font-bold text-slate-900 text-sm">TK {emp.basicSalary.toLocaleString()}</td>
                  <td className="px-6 py-5 font-bold text-emerald-600 text-sm">+TK {emp.allowance.toLocaleString()}</td>
                  <td className="px-6 py-5 font-bold text-rose-500 text-sm">-TK {emp.deduction.toLocaleString()}</td>
                  <td className="px-6 py-5 font-black text-slate-900">TK {net(emp).toLocaleString()}</td>
                  <td className="px-6 py-5">
                    <span className={cn('px-3 py-1 rounded-full text-xs font-bold', emp.status === 'Active' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500')}>
                      {emp.status}
                    </span>
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => setPayslipEmp(emp)} title="View Payslip" className="p-2 text-slate-400 hover:text-emerald-600 rounded-lg hover:bg-emerald-50 transition-colors"><FileText className="w-4 h-4" /></button>
                      <button onClick={() => openEdit(emp)} title="Edit" className="p-2 text-slate-400 hover:text-blue-600 rounded-lg hover:bg-blue-50 transition-colors"><Pencil className="w-4 h-4" /></button>
                      <button onClick={() => askDelete(emp.id)} title="Remove" className="p-2 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={8} className="px-6 py-12 text-center text-slate-400 font-bold">No employees found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Payslip Modal */}
      <AnimatePresence>
        {payslipEmp && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div initial={{ opacity: 0, scale: 0.92, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.92, y: 16 }} className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden">
              <div className="bg-slate-900 p-8 text-white flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold">Payslip — {month}</h3>
                  <p className="text-slate-400 text-sm">Nasirah Mart E-commerce</p>
                </div>
                <button onClick={() => setPayslipEmp(null)} className="p-2 hover:bg-white/10 rounded-full transition-colors"><X className="w-5 h-5" /></button>
              </div>
              <div ref={payslipRef} className="p-8 space-y-6">
                {/* Employee Info */}
                <div className="flex items-center gap-4 pb-6 border-b border-slate-100">
                  <div className={cn('w-14 h-14 rounded-full flex items-center justify-center text-lg font-black', AVATAR_COLORS[0])}>
                    {initials(payslipEmp.name)}
                  </div>
                  <div>
                    <h4 className="text-lg font-black text-slate-900">{payslipEmp.name}</h4>
                    <p className="text-slate-500 text-sm font-bold">{payslipEmp.designation} · {payslipEmp.department}</p>
                  </div>
                </div>
                {/* Earnings */}
                <div className="space-y-3">
                  <h5 className="text-xs font-black text-slate-400 uppercase tracking-widest">Earnings</h5>
                  <Row label="Basic Salary" value={payslipEmp.basicSalary} color="text-slate-900" />
                  <Row label="Allowances"   value={payslipEmp.allowance}   color="text-emerald-600" prefix="+" />
                </div>
                {/* Deductions */}
                <div className="space-y-3">
                  <h5 className="text-xs font-black text-slate-400 uppercase tracking-widest">Deductions</h5>
                  <Row label="Tax / Provident" value={payslipEmp.deduction} color="text-rose-500" prefix="-" />
                </div>
                {/* Net */}
                <div className="p-6 bg-slate-900 rounded-2xl text-white flex justify-between items-center">
                  <span className="font-black uppercase tracking-widest text-xs text-slate-400">Net Pay</span>
                  <span className="text-2xl font-black">TK {net(payslipEmp).toLocaleString()}</span>
                </div>
              </div>
              <div className="px-8 pb-8">
                <button onClick={() => expPayslipPDF(showToast)} disabled={expPayslip} className="w-full bg-emerald-500 text-white py-4 rounded-2xl font-bold hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-500/20 disabled:opacity-50 flex items-center justify-center gap-2">
                  <Download className="w-4 h-4" /> {expPayslip ? 'Exporting…' : 'Download Payslip PDF'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div initial={{ opacity: 0, scale: 0.92, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.92, y: 16 }} className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden">
              <div className="bg-violet-500 p-8 text-white flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center"><User className="w-6 h-6" /></div>
                  <h3 className="text-xl font-bold">{editingEmp ? 'Edit Employee' : 'Add Employee'}</h3>
                </div>
                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-white/10 rounded-full"><X className="w-5 h-5" /></button>
              </div>
              <form onSubmit={handleSave} className="p-8 space-y-5">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Full Name</label>
                  <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Arif Hossain" className="w-full bg-slate-50 border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-violet-500" required />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Designation</label>
                    <input type="text" value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} placeholder="e.g. Sr. Developer" className="w-full bg-slate-50 border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-violet-500" required />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Department</label>
                    <select value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} className="w-full bg-slate-50 border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-violet-500">
                      {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { label: 'Basic Salary', key: 'basicSalary' },
                    { label: 'Allowance',    key: 'allowance'   },
                    { label: 'Deduction',    key: 'deduction'   },
                  ].map(({ label, key }) => (
                    <div key={key}>
                      <label className="block text-sm font-bold text-slate-700 mb-2">{label} (TK)</label>
                      <input type="number" min="0" value={form[key]} onChange={(e) => setForm({ ...form, [key]: Number(e.target.value) })} className="w-full bg-slate-50 border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-violet-500" required />
                    </div>
                  ))}
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Status</label>
                  <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full bg-slate-50 border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-violet-500">
                    <option>Active</option><option>Inactive</option>
                  </select>
                </div>
                {/* Net Preview */}
                <div className="flex items-center justify-between bg-slate-50 rounded-2xl px-5 py-3">
                  <span className="text-sm font-bold text-slate-500">Net Pay Preview</span>
                  <span className="font-black text-slate-900">TK {(form.basicSalary + form.allowance - form.deduction).toLocaleString()}</span>
                </div>
                <div className="flex gap-4 pt-2">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-4 text-slate-500 font-bold hover:bg-slate-50 rounded-2xl border border-slate-200 transition-all">Cancel</button>
                  <button type="submit" disabled={saving} className="flex-[2] bg-violet-500 text-white py-4 rounded-2xl font-bold hover:bg-violet-600 transition-all shadow-lg shadow-violet-500/30 disabled:opacity-60">
                    {saving ? 'Saving…' : editingEmp ? 'Update Employee' : 'Save Employee'}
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

const Row = ({ label, value, color, prefix = '' }) => (
  <div className="flex justify-between items-center">
    <span className="text-sm font-bold text-slate-500">{label}</span>
    <span className={cn('font-black text-sm', color)}>{prefix}TK {value.toLocaleString()}</span>
  </div>
);