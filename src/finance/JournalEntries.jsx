import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, Search, Filter, Receipt, 
  Calendar, Download, ArrowRight, 
  CheckCircle2, Clock, AlertCircle, X,
  Printer, FileText, Pencil
} from 'lucide-react';
import AxiosInstance from '../axios/AxiosInstance';
import { cn } from '../lib/utils';
import { useToast } from '../context/ToastContext';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export const JournalEntries = () => {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [editingEntry, setEditingEntry] = useState(null);
  const [accounts, setAccounts] = useState([]);
  const tableRef = useRef(null);
  const [newEntry, setNewEntry] = useState({ 
    date: new Date().toISOString().split('T')[0], 
    reference: `JV-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`, 
    description: '', 
    status: 'Pending',
    items: [
      { account_id: '', debit: 0, credit: 0 },
      { account_id: '', debit: 0, credit: 0 }
    ]
  });
  const { showToast } = useToast();

  const fetchData = async () => {
    setLoading(true);
    try {
      const [entriesRes, accountsRes] = await Promise.all([
        AxiosInstance.get('finance/get_journal_entries.php'),
        AxiosInstance.get('finance/get_accounts.php')
      ]);
      
      if (Array.isArray(entriesRes.data)) setEntries(entriesRes.data);
      if (Array.isArray(accountsRes.data)) setAccounts(accountsRes.data);
      
      setLoading(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      // Fallback mock data
      setEntries([
        { id: 1, date: '2026-04-01', reference: 'JV-001', description: 'Initial Capital Injection', amount: 500000, status: 'Posted' },
        { id: 2, date: '2026-04-02', reference: 'JV-002', description: 'Office Rent Payment', amount: 15000, status: 'Posted' },
        { id: 3, date: '2026-04-05', reference: 'JV-003', description: 'Inventory Purchase', amount: 120000, status: 'Pending' },
        { id: 4, date: '2026-04-07', reference: 'JV-004', description: 'Utility Bill Payment', amount: 3500, status: 'Posted' },
      ]);
      setAccounts([
        { id: 1, name: 'Cash in Hand', code: '1000' },
        { id: 2, name: 'Bank Account', code: '1010' },
        { id: 3, name: 'Sales Revenue', code: '4000' },
        { id: 4, name: 'Rent Expense', code: '5000' },
      ]);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddEntry = async (e) => {
    e.preventDefault();
    
    const totalDebit = newEntry.items.reduce((sum, item) => sum + Number(item.debit), 0);
    const totalCredit = newEntry.items.reduce((sum, item) => sum + Number(item.credit), 0);
    
    if (totalDebit !== totalCredit) {
      showToast('Debits and Credits must be equal', 'error');
      return;
    }

    if (totalDebit === 0) {
      showToast('Amount cannot be zero', 'error');
      return;
    }

    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      const entryToSave = { 
        ...newEntry, 
        id: editingEntry ? editingEntry.id : Date.now() + Math.random(),
        amount: totalDebit 
      };

      if (editingEntry) {
        setEntries(entries.map(e => e.id === editingEntry.id ? entryToSave : e));
        showToast('Journal entry updated', 'success');
      } else {
        setEntries([entryToSave, ...entries]);
        showToast('Journal entry created', 'success');
      }
      
      setIsModalOpen(false);
      setEditingEntry(null);
      resetForm();
    } catch (error) {
      showToast('Failed to save entry', 'error');
    }
  };

  const resetForm = () => {
    setNewEntry({ 
      date: new Date().toISOString().split('T')[0], 
      reference: `JV-${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`, 
      description: '', 
      status: 'Pending',
      items: [
        { account_id: '', debit: 0, credit: 0 },
        { account_id: '', debit: 0, credit: 0 }
      ]
    });
  };

  const handleEdit = (entry) => {
    setEditingEntry(entry);
    // In a real app, we'd fetch the items for this entry
    setNewEntry({
      ...entry,
      items: entry.items || [
        { account_id: '1', debit: entry.amount, credit: 0 },
        { account_id: '2', debit: 0, credit: entry.amount }
      ]
    });
    setIsModalOpen(true);
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this entry?')) {
      setEntries(entries.filter(e => e.id !== id));
      showToast('Entry deleted', 'success');
    }
  };

  const handlePost = (id) => {
    setEntries(entries.map(e => e.id === id ? { ...e, status: 'Posted' } : e));
    showToast('Entry posted to ledger', 'success');
  };

  const addItem = () => {
    setNewEntry({
      ...newEntry,
      items: [...newEntry.items, { account_id: '', debit: 0, credit: 0 }]
    });
  };

  const removeItem = (index) => {
    if (newEntry.items.length <= 2) return;
    const items = [...newEntry.items];
    items.splice(index, 1);
    setNewEntry({ ...newEntry, items });
  };

  const updateItem = (index, field, value) => {
    const items = [...newEntry.items];
    items[index][field] = value;
    
    // If debit is entered, clear credit and vice versa
    if (field === 'debit' && value > 0) items[index].credit = 0;
    if (field === 'credit' && value > 0) items[index].debit = 0;
    
    setNewEntry({ ...newEntry, items });
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportPDF = async () => {
    if (!tableRef.current) return;
    
    setExporting(true);
    try {
      const canvas = await html2canvas(tableRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        onclone: (clonedDoc) => {
          const elements = clonedDoc.getElementsByTagName('*');
          for (let i = 0; i < elements.length; i++) {
            const el = elements[i];
            const style = window.getComputedStyle(el);
            
            // Helper to check for unsupported color functions
            const isUnsupported = (val) => val && (val.includes('oklch') || val.includes('oklab'));
            
            if (isUnsupported(style.color)) el.style.color = 'inherit';
            if (isUnsupported(style.backgroundColor)) el.style.backgroundColor = 'transparent';
            if (isUnsupported(style.borderColor)) el.style.borderColor = 'transparent';
          }
        }
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`journal_entries_${new Date().getTime()}.pdf`);
      showToast('PDF exported successfully', 'success');
    } catch (error) {
      console.error('Error generating PDF:', error);
      showToast('Failed to export PDF', 'error');
    } finally {
      setExporting(false);
    }
  };

  const filteredEntries = entries.filter(entry => 
    entry.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    entry.reference.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-4 md:p-8 space-y-6 md:space-y-8 bg-slate-50/50 min-h-screen pt-24 print:pt-0 print:bg-white print:p-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Journal Entries</h1>
          <p className="text-sm text-slate-500">Record and manage all manual accounting transactions.</p>
        </div>
        <button 
          onClick={() => {
            setEditingEntry(null);
            resetForm();
            setIsModalOpen(true);
          }}
          className="flex-1 sm:flex-none bg-emerald-500 text-white px-4 md:px-6 py-2.5 md:py-3 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-500/20 text-sm"
        >
          <Plus className="w-4 h-4 md:w-5 h-5" /> New Entry
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 print:hidden">
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
          <p className="text-slate-500 font-bold text-[10px] md:text-xs uppercase tracking-wider mb-2">Total Entries</p>
          <p className="text-2xl md:text-3xl font-black text-slate-900">{entries.length}</p>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
          <p className="text-slate-500 font-bold text-[10px] md:text-xs uppercase tracking-wider mb-2">Posted</p>
          <p className="text-2xl md:text-3xl font-black text-emerald-600">{entries.filter(e => e.status === 'Posted').length}</p>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm sm:col-span-2 lg:col-span-1">
          <p className="text-slate-500 font-bold text-[10px] md:text-xs uppercase tracking-wider mb-2">Pending</p>
          <p className="text-2xl md:text-3xl font-black text-amber-500">{entries.filter(e => e.status === 'Pending').length}</p>
        </div>
      </div>

      <div className="glass rounded-[2rem] md:rounded-[2.5rem] shadow-xl border-white/50 overflow-hidden print:shadow-none print:border-none print:glass-none">
        <div className="p-4 md:p-8 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:flex-none">
              <input
                type="text"
                placeholder="Search entries..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-slate-50 border-none rounded-xl py-2.5 pl-10 pr-4 text-sm focus:ring-2 focus:ring-emerald-500 w-full md:w-64"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={handlePrint}
              className="flex items-center gap-2 text-xs md:text-sm font-bold text-slate-600 hover:text-emerald-600 transition-colors"
            >
              <Printer className="w-4 h-4 md:w-5 h-5" /> Print
            </button>
            <button 
              onClick={handleExportPDF}
              disabled={exporting}
              className="flex items-center gap-2 text-xs md:text-sm font-bold text-slate-600 hover:text-emerald-600 transition-colors disabled:opacity-50"
            >
              <FileText className="w-4 h-4 md:w-5 h-5" /> {exporting ? 'Exporting...' : 'PDF'}
            </button>
          </div>
        </div>

        <div ref={tableRef} className="overflow-x-auto print:overflow-visible">
          <div className="hidden print:block p-8 border-b border-slate-100 mb-8">
            <h2 className="text-2xl font-bold text-slate-900">Journal Entries Report</h2>
            <p className="text-slate-500">Report generated on {new Date().toLocaleDateString()}</p>
          </div>
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50">
                <th className="px-8 py-4 text-sm font-bold text-slate-500 uppercase tracking-wider">Date</th>
                <th className="px-8 py-4 text-sm font-bold text-slate-500 uppercase tracking-wider">Reference</th>
                <th className="px-8 py-4 text-sm font-bold text-slate-500 uppercase tracking-wider">Description</th>
                <th className="px-8 py-4 text-sm font-bold text-slate-500 uppercase tracking-wider text-right">Amount</th>
                <th className="px-8 py-4 text-sm font-bold text-slate-500 uppercase tracking-wider text-center">Status</th>
                <th className="px-8 py-4 text-sm font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={6} className="px-8 py-6 h-16 bg-slate-50/20"></td>
                  </tr>
                ))
              ) : (
                filteredEntries.map((entry) => (
                  <tr key={entry.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-2 text-slate-500 text-sm font-medium">
                        <Calendar className="w-4 h-4" />
                        {new Date(entry.date).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="px-8 py-6 font-black text-slate-900">{entry.reference}</td>
                    <td className="px-8 py-6 font-bold text-slate-700">{entry.description}</td>
                    <td className="px-8 py-6 font-black text-slate-900 text-right">TK {entry.amount.toLocaleString()}</td>
                    <td className="px-8 py-6 text-center">
                      <span className={cn(
                        "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
                        entry.status === 'Posted' ? "bg-emerald-100 text-emerald-600" : "bg-amber-100 text-amber-600"
                      )}>
                        {entry.status}
                      </span>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        {entry.status === 'Pending' && (
                          <button 
                            onClick={() => handlePost(entry.id)}
                            className="p-2 text-slate-400 hover:text-emerald-500 transition-colors"
                            title="Post Entry"
                          >
                            <CheckCircle2 className="w-5 h-5" />
                          </button>
                        )}
                        <button 
                          onClick={() => handleEdit(entry)}
                          className="p-2 text-slate-400 hover:text-blue-500 transition-colors"
                          title="Edit Entry"
                        >
                          <Pencil className="w-5 h-5" />
                        </button>
                        <button 
                          onClick={() => handleDelete(entry.id)}
                          className="p-2 text-slate-400 hover:text-rose-500 transition-colors"
                          title="Delete Entry"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* New Journal Entry Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white w-full max-w-4xl rounded-[2.5rem] shadow-2xl overflow-hidden"
            >
              <div className="bg-emerald-500 p-8 text-white flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
                    <Receipt className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold">{editingEntry ? 'Edit Journal Entry' : 'New Journal Entry'}</h3>
                </div>
                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleAddEntry} className="p-8 space-y-6">
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Date</label>
                    <input
                      type="date"
                      value={newEntry.date}
                      onChange={(e) => setNewEntry({ ...newEntry, date: e.target.value })}
                      className="w-full bg-slate-50 border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-emerald-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Reference</label>
                    <input
                      type="text"
                      value={newEntry.reference}
                      onChange={(e) => setNewEntry({ ...newEntry, reference: e.target.value })}
                      className="w-full bg-slate-50 border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-emerald-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Status</label>
                    <select
                      value={newEntry.status}
                      onChange={(e) => setNewEntry({ ...newEntry, status: e.target.value })}
                      className="w-full bg-slate-50 border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Posted">Posted</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Description</label>
                  <input
                    type="text"
                    value={newEntry.description}
                    onChange={(e) => setNewEntry({ ...newEntry, description: e.target.value })}
                    placeholder="e.g. Initial Capital Injection"
                    className="w-full bg-slate-50 border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-emerald-500"
                    required
                  />
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-black text-slate-900 uppercase tracking-widest text-xs">Entry Details</h4>
                    <button 
                      type="button"
                      onClick={addItem}
                      className="text-emerald-600 font-bold text-xs flex items-center gap-1 hover:text-emerald-700"
                    >
                      <Plus className="w-4 h-4" /> Add Line
                    </button>
                  </div>
                  
                  <div className="space-y-3">
                    {newEntry.items.map((item, index) => (
                      <div key={index} className="grid grid-cols-12 gap-3 items-center">
                        <div className="col-span-5">
                          <select
                            value={item.account_id}
                            onChange={(e) => updateItem(index, 'account_id', e.target.value)}
                            className="w-full bg-slate-50 border-none rounded-xl py-2 px-3 text-sm focus:ring-2 focus:ring-emerald-500"
                            required
                          >
                            <option value="">Select Account</option>
                            {accounts.map(acc => (
                              <option key={acc.id} value={acc.id}>{acc.code} - {acc.name}</option>
                            ))}
                          </select>
                        </div>
                        <div className="col-span-3">
                          <input
                            type="number"
                            placeholder="Debit"
                            value={item.debit || ''}
                            onChange={(e) => updateItem(index, 'debit', Number(e.target.value))}
                            className="w-full bg-slate-50 border-none rounded-xl py-2 px-3 text-sm text-right focus:ring-2 focus:ring-emerald-500"
                          />
                        </div>
                        <div className="col-span-3">
                          <input
                            type="number"
                            placeholder="Credit"
                            value={item.credit || ''}
                            onChange={(e) => updateItem(index, 'credit', Number(e.target.value))}
                            className="w-full bg-slate-50 border-none rounded-xl py-2 px-3 text-sm text-right focus:ring-2 focus:ring-emerald-500"
                          />
                        </div>
                        <div className="col-span-1 flex justify-center">
                          <button 
                            type="button"
                            onClick={() => removeItem(index)}
                            className="text-slate-300 hover:text-rose-500 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-12 gap-3 pt-4 border-t border-slate-100">
                    <div className="col-span-5 text-right font-bold text-slate-500 text-sm">Totals:</div>
                    <div className="col-span-3 text-right font-black text-slate-900 text-sm">
                      TK {newEntry.items.reduce((sum, i) => sum + Number(i.debit), 0).toLocaleString()}
                    </div>
                    <div className="col-span-3 text-right font-black text-slate-900 text-sm">
                      TK {newEntry.items.reduce((sum, i) => sum + Number(i.credit), 0).toLocaleString()}
                    </div>
                    <div className="col-span-1"></div>
                  </div>
                </div>

                <div className="flex gap-4 pt-4">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 py-4 text-slate-500 font-bold hover:bg-slate-50 rounded-2xl transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-[2] bg-emerald-500 text-white py-4 rounded-2xl font-bold hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-500/30"
                  >
                    {editingEntry ? 'Update Entry' : 'Create Entry'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
