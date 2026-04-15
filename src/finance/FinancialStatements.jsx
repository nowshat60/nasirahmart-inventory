import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { 
  FileText, Download, Calendar, 
  TrendingUp, TrendingDown, Landmark,
  PieChart as PieChartIcon, ArrowRight,
  Printer, BarChart as BarChartIcon,
  Filter
} from 'lucide-react';
import AxiosInstance from '../axios/AxiosInstance';
import { cn } from '../lib/utils';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';

export const FinancialStatements = () => {
  const [activeTab, setActiveTab] = useState('pnl'); // pnl, balance, trial
  const [loading, setLoading] = useState(false);
  const [dateRange, setDateRange] = useState({ start: '2026-01-01', end: '2026-04-11' });
  const reportRef = useRef(null);

  const tabs = [
    { id: 'pnl', label: 'Profit & Loss', icon: TrendingUp },
    { id: 'balance', label: 'Balance Sheet', icon: Landmark },
    { id: 'trial', label: 'Trial Balance', icon: FileText },
  ];

  const pnlData = [
    { name: 'Jan', revenue: 320000, expenses: 210000 },
    { name: 'Feb', revenue: 380000, expenses: 240000 },
    { name: 'Mar', revenue: 450000, expenses: 280000 },
    { name: 'Apr', revenue: 462650, expenses: 350900 },
  ];

  const balanceData = [
    { name: 'Assets', value: 520600 },
    { name: 'Liabilities', value: 12500 },
    { name: 'Equity', value: 508100 },
  ];

  const COLORS = ['#10B981', '#F43F5E', '#3B82F6'];

  const handlePrint = () => {
    window.print();
  };

  const handleExportPDF = async () => {
    if (!reportRef.current) return;
    
    setLoading(true);
    try {
      const canvas = await html2canvas(reportRef.current, {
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
      pdf.save(`financial_statement_${activeTab}_${new Date().getTime()}.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 space-y-8 bg-slate-50/50 min-h-screen pt-24 print:pt-0 print:bg-white print:p-0">
      <div className="flex items-center justify-between print:hidden">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Financial Statements</h1>
          <p className="text-slate-500">Generate professional reports for accounting and tax compliance.</p>
        </div>
        <div className="flex gap-4">
          <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-2xl border border-slate-200">
            <Calendar className="w-4 h-4 text-slate-400" />
            <input 
              type="date" 
              value={dateRange.start} 
              onChange={(e) => setDateRange({...dateRange, start: e.target.value})}
              className="border-none bg-transparent text-sm font-bold focus:ring-0 p-0"
            />
            <span className="text-slate-300">to</span>
            <input 
              type="date" 
              value={dateRange.end} 
              onChange={(e) => setDateRange({...dateRange, end: e.target.value})}
              className="border-none bg-transparent text-sm font-bold focus:ring-0 p-0"
            />
          </div>
          <button 
            onClick={handlePrint}
            className="bg-white text-slate-900 border border-slate-200 px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-slate-50 transition-all"
          >
            <Printer className="w-5 h-5" /> Print
          </button>
          <button 
            onClick={handleExportPDF}
            disabled={loading}
            className="bg-emerald-500 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-500/20 disabled:opacity-50"
          >
            <Download className="w-5 h-5" /> {loading ? 'Exporting...' : 'Export PDF'}
          </button>
        </div>
      </div>

      <div className="flex gap-4 bg-white p-2 rounded-3xl shadow-sm border border-slate-100 w-fit print:hidden">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "flex items-center gap-2 px-6 py-3 rounded-2xl font-bold transition-all",
              activeTab === tab.id ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/20" : "text-slate-500 hover:bg-slate-50"
            )}
          >
            <tab.icon className="w-5 h-5" />
            {tab.label}
          </button>
        ))}
      </div>

      <div ref={reportRef} className="glass rounded-[2.5rem] shadow-xl border-white/50 p-10 print:shadow-none print:border-none print:p-0 print:glass-none">
        <div className="flex items-center justify-between mb-12">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-slate-900 rounded-2xl flex items-center justify-center text-white font-black text-2xl">
              NM
            </div>
            <div>
              <h2 className="text-2xl font-black text-slate-900">Nasirah Mart E-commerce</h2>
              <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Financial Statement • {tabs.find(t => t.id === activeTab).label}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm font-bold text-slate-500">Period</p>
            <p className="text-xl font-black text-slate-900">
              {new Date(dateRange.start).toLocaleDateString()} - {new Date(dateRange.end).toLocaleDateString()}
            </p>
          </div>
        </div>

        {activeTab === 'pnl' && (
          <div className="space-y-12">
            {/* P&L Chart */}
            <div className="bg-slate-50/50 p-8 rounded-[2rem] border border-slate-100 print:hidden">
              <h4 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-6">Revenue vs Expenses Trend</h4>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={pnlData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                    <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                    <Tooltip contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}} />
                    <Legend iconType="circle" />
                    <Bar dataKey="revenue" fill="#10B981" radius={[4, 4, 0, 0]} name="Revenue" />
                    <Bar dataKey="expenses" fill="#F43F5E" radius={[4, 4, 0, 0]} name="Expenses" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              <section className="space-y-6">
                <h3 className="text-lg font-black text-slate-900 border-b-2 border-slate-900 pb-2 flex justify-between uppercase tracking-widest">
                  REVENUE <span>Amount (TK)</span>
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between text-slate-600 font-bold">
                    <span>Sales Revenue</span>
                    <span>450,200.00</span>
                  </div>
                  <div className="flex justify-between text-slate-600 font-bold">
                    <span>Shipping Revenue</span>
                    <span>12,450.00</span>
                  </div>
                  <div className="flex justify-between text-emerald-600 font-black pt-4 border-t border-slate-100">
                    <span>TOTAL REVENUE</span>
                    <span>462,650.00</span>
                  </div>
                </div>
              </section>

              <section className="space-y-6">
                <h3 className="text-lg font-black text-slate-900 border-b-2 border-slate-900 pb-2 flex justify-between uppercase tracking-widest">
                  EXPENSES <span>Amount (TK)</span>
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between text-slate-600 font-bold">
                    <span>Cost of Goods Sold</span>
                    <span>285,400.00</span>
                  </div>
                  <div className="flex justify-between text-slate-600 font-bold">
                    <span>Salaries & Wages</span>
                    <span>45,000.00</span>
                  </div>
                  <div className="flex justify-between text-slate-600 font-bold">
                    <span>Marketing & Ads</span>
                    <span>12,000.00</span>
                  </div>
                  <div className="flex justify-between text-slate-600 font-bold">
                    <span>Utilities</span>
                    <span>8,500.00</span>
                  </div>
                  <div className="flex justify-between text-rose-600 font-black pt-4 border-t border-slate-100">
                    <span>TOTAL EXPENSES</span>
                    <span>350,900.00</span>
                  </div>
                </div>
              </section>
            </div>

            {/* Net Profit */}
            <div className="p-10 bg-slate-900 rounded-[2.5rem] text-white flex justify-between items-center shadow-2xl">
              <div>
                <p className="text-slate-400 font-bold uppercase tracking-widest text-xs mb-2">Net Income / Profit</p>
                <h4 className="text-5xl font-black">TK 111,750.00</h4>
                <p className="text-emerald-400 font-bold text-sm mt-2 flex items-center gap-1">
                  <TrendingUp className="w-4 h-4" /> 24.15% Margin
                </p>
              </div>
              <div className="w-24 h-24 bg-emerald-500 rounded-full flex items-center justify-center shadow-lg shadow-emerald-500/20">
                <TrendingUp className="w-12 h-12 text-white" />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'balance' && (
          <div className="space-y-12">
            {/* Balance Sheet Chart */}
            <div className="bg-slate-50/50 p-8 rounded-[2rem] border border-slate-100 print:hidden flex flex-col md:flex-row items-center gap-8">
              <div className="flex-1 h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={balanceData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {balanceData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{borderRadius: '16px', border: 'none'}} />
                    <Legend verticalAlign="middle" align="right" layout="vertical" />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex-1 space-y-4">
                <h4 className="text-xl font-black text-slate-900">Financial Health</h4>
                <p className="text-slate-500 font-medium">Your assets are well-balanced against liabilities. The current ratio is <span className="text-emerald-600 font-black">41.6</span>, indicating strong liquidity.</p>
                <div className="grid grid-cols-2 gap-4 pt-4">
                  <div className="p-4 bg-white rounded-2xl border border-slate-100">
                    <p className="text-xs font-bold text-slate-400 uppercase">Solvency</p>
                    <p className="text-lg font-black text-slate-900">97.6%</p>
                  </div>
                  <div className="p-4 bg-white rounded-2xl border border-slate-100">
                    <p className="text-xs font-bold text-slate-400 uppercase">Debt Ratio</p>
                    <p className="text-lg font-black text-slate-900">2.4%</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              <section className="space-y-6">
                <h3 className="text-xl font-black text-slate-900 border-b-4 border-emerald-500 pb-2 uppercase tracking-widest">ASSETS</h3>
                <div className="space-y-4">
                  <div className="flex justify-between font-bold text-slate-600">
                    <span>Cash & Bank</span>
                    <span>125,400.00</span>
                  </div>
                  <div className="flex justify-between font-bold text-slate-600">
                    <span>Accounts Receivable</span>
                    <span>45,200.00</span>
                  </div>
                  <div className="flex justify-between font-bold text-slate-600">
                    <span>Inventory Asset</span>
                    <span>350,000.00</span>
                  </div>
                  <div className="flex justify-between font-black text-emerald-600 pt-4 border-t-2 border-slate-100">
                    <span>TOTAL ASSETS</span>
                    <span>520,600.00</span>
                  </div>
                </div>
              </section>
              <section className="space-y-6">
                <h3 className="text-xl font-black text-slate-900 border-b-4 border-rose-500 pb-2 uppercase tracking-widest">LIABILITIES & EQUITY</h3>
                <div className="space-y-4">
                  <div className="flex justify-between font-bold text-slate-600">
                    <span>Accounts Payable</span>
                    <span>12,500.00</span>
                  </div>
                  <div className="flex justify-between font-bold text-slate-600">
                    <span>Retained Earnings</span>
                    <span>111,750.00</span>
                  </div>
                  <div className="flex justify-between font-bold text-slate-600">
                    <span>Owner's Equity</span>
                    <span>396,350.00</span>
                  </div>
                  <div className="flex justify-between font-black text-rose-600 pt-4 border-t-2 border-slate-100">
                    <span>TOTAL LIABILITIES & EQUITY</span>
                    <span>520,600.00</span>
                  </div>
                </div>
              </section>
            </div>
          </div>
        )}

        {activeTab === 'trial' && (
          <div className="space-y-8">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-900 text-white">
                  <th className="px-8 py-4 text-xs font-black uppercase tracking-widest">Account Code</th>
                  <th className="px-8 py-4 text-xs font-black uppercase tracking-widest">Account Name</th>
                  <th className="px-8 py-4 text-xs font-black uppercase tracking-widest text-right">Debit (TK)</th>
                  <th className="px-8 py-4 text-xs font-black uppercase tracking-widest text-right">Credit (TK)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {[
                  { code: '1000', name: 'Cash in Hand', dr: 25000, cr: 0 },
                  { code: '1010', name: 'Bank Account', dr: 150000, cr: 0 },
                  { code: '1200', name: 'Accounts Receivable', dr: 45200, cr: 0 },
                  { code: '1300', name: 'Inventory Asset', dr: 350000, cr: 0 },
                  { code: '2000', name: 'Accounts Payable', dr: 0, cr: 12500 },
                  { code: '3000', name: "Owner's Equity", dr: 0, cr: 396350 },
                  { code: '4000', name: 'Sales Revenue', dr: 0, cr: 450200 },
                  { code: '4100', name: 'Shipping Revenue', dr: 0, cr: 12450 },
                  { code: '5000', name: 'Cost of Goods Sold', dr: 285400, cr: 0 },
                  { code: '5100', name: 'Salaries Expense', dr: 45000, cr: 0 },
                  { code: '5200', name: 'Marketing Expense', dr: 12000, cr: 0 },
                  { code: '5300', name: 'Utility Expense', dr: 8500, cr: 0 },
                ].map((row, i) => (
                  <tr key={i} className="hover:bg-slate-50 transition-colors">
                    <td className="px-8 py-4 font-bold text-slate-500">{row.code}</td>
                    <td className="px-8 py-4 font-black text-slate-900">{row.name}</td>
                    <td className="px-8 py-4 text-right font-bold text-emerald-600">{row.dr > 0 ? row.dr.toLocaleString() : '-'}</td>
                    <td className="px-8 py-4 text-right font-bold text-rose-600">{row.cr > 0 ? row.cr.toLocaleString() : '-'}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-slate-50 border-t-4 border-slate-900">
                  <td colSpan={2} className="px-8 py-6 font-black text-slate-900 uppercase tracking-widest">Total Trial Balance</td>
                  <td className="px-8 py-6 text-right font-black text-slate-900 text-xl">TK 921,100.00</td>
                  <td className="px-8 py-6 text-right font-black text-slate-900 text-xl">TK 921,100.00</td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
