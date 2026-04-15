import React, { useState, useEffect } from 'react';
import {
  DollarSign, BookOpen, FileText, Receipt,
  TrendingUp, TrendingDown, Landmark,
  ArrowUpRight, ArrowDownRight, Calendar,
  ChevronRight, Wallet, CreditCard, Plus, Download
} from 'lucide-react';
// quick-action path helpers used in MODULE_GROUPS defined below component
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';
import AxiosInstance from '../axios/AxiosInstance';
import { cn } from '../lib/utils';

const COLORS = ['#10B981', '#3B82F6', '#F59E0B', '#EF4444'];

const cashflowData = [
  { name: 'Jan', inflow: 320000, outflow: 210000 },
  { name: 'Feb', inflow: 380000, outflow: 240000 },
  { name: 'Mar', inflow: 450000, outflow: 280000 },
  { name: 'Apr', inflow: 462650, outflow: 350900 },
];

const expenseBreakdown = [
  { name: 'COGS', value: 285400 },
  { name: 'Salaries', value: 45000 },
  { name: 'Marketing', value: 12000 },
  { name: 'Utilities', value: 8500 },
];

const MODULE_GROUPS = [
  {
    group: 'Core Accounting',
    items: [
      { title: 'Chart of Accounts',    desc: 'Manage ledger accounts and structures.',       icon: BookOpen,    path: '/admin/finance/coa',                color: 'bg-blue-500'   },
      { title: 'Financial Statements', desc: 'P&L, Balance Sheet, and Trial Balance.',        icon: FileText,    path: '/admin/finance/statements',          color: 'bg-emerald-500'},
      { title: 'Journal Entries',      desc: 'Record manual double-entry transactions.',      icon: Receipt,     path: '/admin/finance/journal',             color: 'bg-amber-500'  },
      { title: 'Expense Management',   desc: 'Track and categorize business expenses.',       icon: Receipt,     path: '/admin/finance/expenses',            color: 'bg-rose-500'   },
    ],
  },
  {
    group: 'Sales & Revenue',
    items: [
      { title: 'Sales Dashboard',      desc: 'Revenue KPIs, charts and order overview.',     icon: TrendingUp,  path: '/admin/finance/sales',               color: 'bg-green-500'  },
      { title: 'Order Accounting',     desc: 'Order-level accounting with tax & discounts.',  icon: DollarSign,  path: '/admin/finance/sales/orders',         color: 'bg-cyan-500'   },
      { title: 'Invoice Management',   desc: 'Generate, view and download invoices.',         icon: FileText,    path: '/admin/finance/sales/invoices',       color: 'bg-sky-500'    },
      { title: 'Refund & Returns',     desc: 'Return requests, refunds and stock reversal.',  icon: TrendingDown,path: '/admin/finance/refunds',              color: 'bg-pink-500'   },
    ],
  },
  {
    group: 'Payments & Transactions',
    items: [
      { title: 'Payment Management',   desc: 'bKash, card, COD and gateway status.',          icon: CreditCard,  path: '/admin/finance/payments',            color: 'bg-violet-500' },
      { title: 'Transaction History',  desc: 'Full transaction log with audit trail.',         icon: Landmark,    path: '/admin/finance/payments/history',    color: 'bg-slate-600'  },
      { title: 'Bank Reconciliation',  desc: 'Match bank statement with ledger.',              icon: Landmark,    path: '/admin/finance/reconciliation',       color: 'bg-slate-500'  },
    ],
  },
  {
    group: 'Inventory & COGS',
    items: [
      { title: 'Inventory Accounting', desc: 'Stock levels, purchase cost and valuation.',    icon: BookOpen,    path: '/admin/finance/inventory',           color: 'bg-orange-500' },
      { title: 'COGS Report',          desc: 'Cost of goods sold per product/period.',         icon: TrendingDown,path: '/admin/finance/inventory/cogs',       color: 'bg-red-500'    },
    ],
  },
  {
    group: 'Payroll & Tax',
    items: [
      { title: 'Payroll',              desc: 'Manage staff salaries and payslips.',            icon: Wallet,      path: '/admin/finance/payroll',             color: 'bg-violet-500' },
      { title: 'Tax Management',       desc: 'Track VAT, income tax and compliance.',          icon: FileText,    path: '/admin/finance/tax',                 color: 'bg-indigo-500' },
      { title: 'Budget Planner',       desc: 'Set and track monthly/annual budgets.',          icon: TrendingUp,  path: '/admin/finance/budget',              color: 'bg-teal-500'   },
    ],
  },
  {
    group: 'Reports & Audit',
    items: [
      { title: 'Profit & Loss Report', desc: 'Dynamic P&L with charts and export.',            icon: TrendingUp,  path: '/admin/finance/reports/pl',          color: 'bg-emerald-600'},
      { title: 'Audit Log',            desc: 'Role-based access and change history.',           icon: FileText,    path: '/admin/finance/reports/audit',       color: 'bg-gray-600'   },
    ],
  },
];

const quickActions = [
  { label: 'Record Expense', icon: Receipt, path: '/admin/finance/expenses', color: 'text-rose-600 bg-rose-50' },
  { label: 'New Journal Entry', icon: Plus, path: '/admin/finance/journal', color: 'text-amber-600 bg-amber-50' },
  { label: 'View P&L', icon: TrendingUp, path: '/admin/finance/statements', color: 'text-emerald-600 bg-emerald-50' },
  { label: 'Run Payroll', icon: Wallet, path: '/admin/finance/payroll', color: 'text-violet-600 bg-violet-50' },
];

const currencyFmt = (v) => `TK ${Number(v).toLocaleString()}`;

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white rounded-2xl shadow-xl p-4 border border-slate-100 text-sm">
      <p className="font-black text-slate-900 mb-2">{label}</p>
      {payload.map((p) => (
        <div key={p.name} className="flex justify-between gap-6">
          <span className="text-slate-500 font-bold capitalize">{p.name}</span>
          <span className="font-black" style={{ color: p.stroke }}>{currencyFmt(p.value)}</span>
        </div>
      ))}
    </div>
  );
};

export const AccountingDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      try {
        const res = await AxiosInstance.get('finance/get_dashboard_stats.php');
        setStats(res.data);
      } catch {
        setStats({
          totalAssets: 520600,
          totalLiabilities: 12500,
          totalEquity: 508100,
          netProfit: 111750,
          revenueGrowth: 12.5,
          expenseGrowth: -4.2,
        });
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const now = new Date();
  const monthLabel = now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  return (
    <div className="p-4 md:p-8 space-y-8 bg-slate-50/50 min-h-screen pt-24">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Accounting Dashboard</h1>
          <p className="text-sm text-slate-500">Real-time overview of your business financial health.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-2xl border border-slate-200 shadow-sm">
            <Calendar className="w-4 h-4 text-slate-400" />
            <span className="text-sm font-bold text-slate-600">{monthLabel}</span>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {quickActions.map((qa, i) => (
          <Link
            key={i}
            to={qa.path}
            className="flex items-center gap-3 bg-white px-4 py-3 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all"
          >
            <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0', qa.color)}>
              <qa.icon className="w-4 h-4" />
            </div>
            <span className="text-sm font-bold text-slate-700">{qa.label}</span>
          </Link>
        ))}
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {loading ? (
          [...Array(4)].map((_, i) => (
            <div key={i} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm animate-pulse h-40" />
          ))
        ) : (
          <>
            <StatCard title="Total Assets" value={stats.totalAssets} icon={Landmark} trend="+5.2%" trendUp color="emerald" />
            <StatCard title="Net Profit" value={stats.netProfit} icon={TrendingUp} trend={`+${stats.revenueGrowth}%`} trendUp color="blue" />
            <StatCard title="Total Liabilities" value={stats.totalLiabilities} icon={CreditCard} trend="-2.1%" trendUp color="rose" />
            <StatCard title="Total Equity" value={stats.totalEquity} icon={Wallet} trend="+8.4%" trendUp color="amber" />
          </>
        )}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest">Cashflow Overview</h3>
            <div className="flex items-center gap-4">
              {[{ label: 'Inflow', color: 'bg-emerald-500' }, { label: 'Outflow', color: 'bg-rose-500' }].map((l) => (
                <div key={l.label} className="flex items-center gap-2">
                  <div className={cn('w-3 h-3 rounded-full', l.color)} />
                  <span className="text-xs font-bold text-slate-500">{l.label}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={cashflowData}>
                <defs>
                  <linearGradient id="colorInflow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.12} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorOutflow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F43F5E" stopOpacity={0.12} />
                    <stop offset="95%" stopColor="#F43F5E" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} tickFormatter={(v) => `${(v / 1000).toFixed(0)}K`} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="inflow" stroke="#10B981" strokeWidth={2.5} fillOpacity={1} fill="url(#colorInflow)" dot={{ r: 4, fill: '#10B981', strokeWidth: 0 }} activeDot={{ r: 6 }} />
                <Area type="monotone" dataKey="outflow" stroke="#F43F5E" strokeWidth={2.5} fillOpacity={1} fill="url(#colorOutflow)" dot={{ r: 4, fill: '#F43F5E', strokeWidth: 0 }} activeDot={{ r: 6 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
          <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest mb-6">Expense Breakdown</h3>
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={expenseBreakdown} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={4} dataKey="value">
                  {expenseBreakdown.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => currencyFmt(v)} contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0/0.1)' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-6 space-y-3">
            {expenseBreakdown.map((item, i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                  <span className="text-sm font-bold text-slate-500">{item.name}</span>
                </div>
                <span className="text-sm font-black text-slate-900">{currencyFmt(item.value)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Module Navigation — grouped */}
      <div className="space-y-8">
        {MODULE_GROUPS.map((grp) => (
          <div key={grp.group}>
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">{grp.group}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {grp.items.map((mod, i) => (
                <Link
                  key={i}
                  to={mod.path}
                  className="group bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all"
                >
                  <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center text-white mb-4 transition-transform group-hover:scale-110', mod.color)}>
                    <mod.icon className="w-5 h-5" />
                  </div>
                  <h4 className="text-sm font-black text-slate-900 mb-1">{mod.title}</h4>
                  <p className="text-slate-400 text-xs leading-relaxed mb-3">{mod.desc}</p>
                  <div className="flex items-center gap-1 text-emerald-600 font-bold text-xs">
                    Explore <ChevronRight className="w-3 h-3" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon: Icon, trend, trendUp, color }) => {
  const iconColors = {
    emerald: 'bg-emerald-50 text-emerald-600',
    blue: 'bg-blue-50 text-blue-600',
    rose: 'bg-rose-50 text-rose-600',
    amber: 'bg-amber-50 text-amber-600',
  };
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm"
    >
      <div className="flex items-center justify-between mb-6">
        <div className={cn('w-12 h-12 rounded-2xl flex items-center justify-center', iconColors[color] ?? iconColors.emerald)}>
          <Icon className="w-6 h-6" />
        </div>
        <div className={cn('flex items-center gap-1 px-3 py-1 rounded-full text-xs font-black', trendUp ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600')}>
          {trendUp ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
          {trend}
        </div>
      </div>
      <p className="text-slate-500 font-bold text-xs uppercase tracking-wider mb-1">{title}</p>
      <h4 className="text-2xl font-black text-slate-900">TK {Number(value).toLocaleString()}</h4>
    </motion.div>
  );
};