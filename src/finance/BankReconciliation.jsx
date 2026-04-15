import React, { useState, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Landmark, Search, CheckCircle2, XCircle,
  AlertCircle, Plus, Pencil, Trash2, X,
  FileText, Printer, Download, RefreshCw
} from 'lucide-react';
import { cn } from '../lib/utils';
import { useToast } from '../context/ToastContext';
import { usePDFExport } from '../hooks/usePDFExport';
import { ConfirmDialog } from '../components/ConfirmDialog';

const TX_TYPES = ['Deposit', 'Withdrawal', 'Transfer', 'Fee', 'Interest'];

const MOCK_BANK = [
  { id: 'B1', date: '2026-04-01', description: 'Customer Payment — Order #1042', amount:  85000, type: 'Deposit',    matched: true  },
  { id: 'B2', date: '2026-04-02', description: 'Staff Salary Transfer',           amount: -45000, type: 'Withdrawal', matched: true  },
  { id: 'B3', date: '2026-04-03', description: 'Office Rent Payment',             amount:  -8000, type: 'Withdrawal', matched: true  },
  { id: 'B4', date: '2026-04-06', description: 'Bank Service Charge',             amount:   -350, type: 'Fee',        matched: false },
  { id: 'B5', date: '2026-04-07', description: 'Interest Earned',                 amount:    420, type: 'Interest',   matched: false },
  { id: 'B6', date: '2026-04-09', description: 'Customer Payment — Order #1051', amount:  62000, type: 'Deposit',    matched: false },
];

const MOCK_LEDGER = [
  { id: 'L1', date: '2026-04-01', description: 'Sales Revenue — Order #1042',   amount:  85000, matched: true  },
  { id: 'L2', date: '2026-04-02', description: 'Salary Expense — April',         amount: -45000, matched: true  },
  { id: 'L3', date: '2026-04-03', description: 'Rent Expense — April',           amount:  -8000, matched: true  },
  { id: 'L4', date: '2026-04-08', description: 'Unposted Invoice #1051',         amount:  62000, matched: false },
];

export const BankReconciliation = () => {
  const [bankTx, setBankTx]         = useState(MOCK_BANK);
  const [ledgerTx, setLedgerTx]     = useState(MOCK_LEDGER);
  const [searchBank, setSearchBank] = useState('');
  const [searchLedger, setSearchLedger] = useState('');
  const [selectedBank, setSelectedBank]     = useState(null);
  const [selectedLedger, setSelectedLedger] = useState(null);
  const [confirm, setConfirm]       = useState({ open: false, message: '', onConfirm: null });
  const reportRef = useRef(null);
  const { showToast } = useToast();
  const { exporting, exportPDF } = usePDFExport(reportRef, 'bank_reconciliation');

  const bankBalance    = bankTx.reduce((s, t) => s + t.amount, 0);
  const ledgerBalance  = ledgerTx.reduce((s, t) => s + t.amount, 0);
  const difference     = bankBalance - ledgerBalance;
  const unmatchedBank  = bankTx.filter((t) => !t.matched).length;
  const unmatchedLedger = ledgerTx.filter((t) => !t.matched).length;
  const isReconciled   = Math.abs(difference) < 0.01;

  const matchPair = () => {
    if (!selectedBank || !selectedLedger) { showToast('Select one transaction from each side', 'error'); return; }
    setBankTx((prev)   => prev.map((t) => t.id === selectedBank   ? { ...t, matched: true } : t));
    setLedgerTx((prev) => prev.map((t) => t.id === selectedLedger ? { ...t, matched: true } : t));
    setSelectedBank(null);
    setSelectedLedger(null);
    showToast('Transactions matched', 'success');
  };

  const unmatch = (side, id) => {
    if (side === 'bank')   setBankTx((prev)   => prev.map((t) => t.id === id ? { ...t, matched: false } : t));
    if (side === 'ledger') setLedgerTx((prev) => prev.map((t) => t.id === id ? { ...t, matched: false } : t));
    showToast('Match removed', 'success');
  };

  const filteredBank   = bankTx.filter((t)   => t.description.toLowerCase().includes(searchBank.toLowerCase()));
  const filteredLedger = ledgerTx.filter((t) => t.description.toLowerCase().includes(searchLedger.toLowerCase()));

  return (
    <div className="p-4 md:p-8 space-y-6 md:space-y-8 bg-slate-50/50 min-h-screen pt-24 print:pt-0 print:bg-white">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Bank Reconciliation</h1>
          <p className="text-sm text-slate-500">Match bank statement transactions with your ledger entries.</p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => exportPDF(showToast)} disabled={exporting} className="flex items-center gap-2 bg-white border border-slate-200 text-slate-700 px-5 py-2.5 rounded-2xl font-bold text-sm hover:bg-slate-50 transition-all shadow-sm disabled:opacity-40">
            <FileText className="w-4 h-4" /> {exporting ? 'Exporting…' : 'Export PDF'}
          </button>
          <button onClick={matchPair} disabled={!selectedBank || !selectedLedger} className="flex items-center gap-2 bg-emerald-500 text-white px-5 py-2.5 rounded-2xl font-bold text-sm hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-500/20 disabled:opacity-40">
            <RefreshCw className="w-4 h-4" /> Match Selected
          </button>
        </div>
      </div>

      {/* Status Bar */}
      <div className={cn('flex flex-col md:flex-row items-center gap-4 p-5 rounded-3xl border', isReconciled ? 'bg-emerald-50 border-emerald-200' : 'bg-amber-50 border-amber-200')}>
        <div className={cn('w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0', isReconciled ? 'bg-emerald-100' : 'bg-amber-100')}>
          {isReconciled ? <CheckCircle2 className="w-5 h-5 text-emerald-600" /> : <AlertCircle className="w-5 h-5 text-amber-600" />}
        </div>
        <div className="flex-1 text-center md:text-left">
          <p className={cn('font-black', isReconciled ? 'text-emerald-700' : 'text-amber-700')}>
            {isReconciled ? 'Reconciliation complete — all transactions match!' : `Unreconciled difference of TK ${Math.abs(difference).toLocaleString()}`}
          </p>
          <p className={cn('text-sm font-bold', isReconciled ? 'text-emerald-600' : 'text-amber-600')}>
            {unmatchedBank} bank + {unmatchedLedger} ledger transactions unmatched
          </p>
        </div>
        <div className="flex gap-6">
          <div className="text-center">
            <p className="text-xs font-bold text-slate-400 uppercase">Bank Balance</p>
            <p className="font-black text-slate-900">TK {bankBalance.toLocaleString()}</p>
          </div>
          <div className="text-center">
            <p className="text-xs font-bold text-slate-400 uppercase">Ledger Balance</p>
            <p className="font-black text-slate-900">TK {ledgerBalance.toLocaleString()}</p>
          </div>
          <div className="text-center">
            <p className="text-xs font-bold text-slate-400 uppercase">Difference</p>
            <p className={cn('font-black', isReconciled ? 'text-emerald-600' : 'text-rose-600')}>TK {difference.toLocaleString()}</p>
          </div>
        </div>
      </div>

      {(selectedBank || selectedLedger) && (
        <div className="flex items-center gap-3 bg-blue-50 border border-blue-200 text-blue-700 rounded-2xl p-4 text-sm font-bold">
          <RefreshCw className="w-4 h-4 flex-shrink-0" />
          {selectedBank && !selectedLedger && 'Bank transaction selected — now select a ledger entry to match.'}
          {!selectedBank && selectedLedger && 'Ledger entry selected — now select a bank transaction to match.'}
          {selectedBank && selectedLedger && 'Both selected — click "Match Selected" to confirm.'}
        </div>
      )}

      {/* Two-Column Matching UI */}
      <div ref={reportRef} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bank Statement */}
        <TxPanel
          title="Bank Statement"
          color="blue"
          transactions={filteredBank}
          search={searchBank}
          onSearch={setSearchBank}
          selected={selectedBank}
          onSelect={(id) => setSelectedBank((prev) => (prev === id ? null : id))}
          onUnmatch={(id) => unmatch('bank', id)}
        />

        {/* Ledger */}
        <TxPanel
          title="General Ledger"
          color="emerald"
          transactions={filteredLedger}
          search={searchLedger}
          onSearch={setSearchLedger}
          selected={selectedLedger}
          onSelect={(id) => setSelectedLedger((prev) => (prev === id ? null : id))}
          onUnmatch={(id) => unmatch('ledger', id)}
        />
      </div>

      <ConfirmDialog open={confirm.open} message={confirm.message} onConfirm={confirm.onConfirm} onCancel={() => setConfirm({ open: false })} />
    </div>
  );
};

const TxPanel = ({ title, color, transactions, search, onSearch, selected, onSelect, onUnmatch }) => {
  const ringColor = color === 'blue' ? 'focus:ring-blue-500' : 'focus:ring-emerald-500';
  const headerColor = color === 'blue' ? 'bg-blue-500' : 'bg-emerald-500';

  return (
    <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
      <div className={cn('p-5 text-white flex items-center justify-between', headerColor)}>
        <div className="flex items-center gap-3">
          <Landmark className="w-5 h-5" />
          <h3 className="font-black text-sm uppercase tracking-widest">{title}</h3>
        </div>
        <div className="relative">
          <input
            type="text"
            placeholder="Search…"
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            className="bg-white/20 placeholder-white/70 text-white border-none rounded-xl py-2 pl-3 pr-4 text-sm focus:ring-2 focus:ring-white/40 w-40"
          />
        </div>
      </div>
      <div className="divide-y divide-slate-100 max-h-[480px] overflow-y-auto">
        {transactions.map((tx) => {
          const isSelected = selected === tx.id;
          const unmatched  = !tx.matched;
          return (
            <div
              key={tx.id}
              onClick={() => unmatched && onSelect(tx.id)}
              className={cn(
                'px-5 py-4 transition-all',
                unmatched && 'cursor-pointer hover:bg-slate-50',
                isSelected && (color === 'blue' ? 'bg-blue-50 border-l-4 border-blue-500' : 'bg-emerald-50 border-l-4 border-emerald-500'),
                tx.matched && 'opacity-60',
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-slate-900 truncate">{tx.description}</p>
                  <p className="text-xs text-slate-400 font-bold mt-0.5">{new Date(tx.date).toLocaleDateString()} {tx.type && `· ${tx.type}`}</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className={cn('text-sm font-black', tx.amount >= 0 ? 'text-emerald-600' : 'text-rose-600')}>
                    {tx.amount >= 0 ? '+' : ''}TK {tx.amount.toLocaleString()}
                  </span>
                  {tx.matched ? (
                    <button
                      onClick={(e) => { e.stopPropagation(); onUnmatch(tx.id); }}
                      title="Unmatch"
                      className="p-1 text-emerald-500 hover:text-rose-500 transition-colors"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                    </button>
                  ) : (
                    <div className="w-4 h-4 rounded-full border-2 border-slate-300" />
                  )}
                </div>
              </div>
            </div>
          );
        })}
        {transactions.length === 0 && (
          <p className="px-5 py-10 text-center text-slate-400 font-bold text-sm">No transactions found.</p>
        )}
      </div>
      <div className="p-4 border-t border-slate-100 flex justify-between text-xs font-black text-slate-500">
        <span>{transactions.filter((t) => t.matched).length} matched</span>
        <span>{transactions.filter((t) => !t.matched).length} unmatched</span>
      </div>
    </div>
  );
};