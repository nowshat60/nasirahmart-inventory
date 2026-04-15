import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Package, Users, DollarSign, ShoppingCart, 
  TrendingUp, TrendingDown, AlertTriangle, 
  ArrowUpRight, ArrowDownRight, Calendar,
  Activity, PieChart as PieChartIcon
} from 'lucide-react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, AreaChart, Area,
  BarChart, Bar, Legend, Cell
} from 'recharts';
import AxiosInstance from '../axios/AxiosInstance';
import { cn } from '../lib/utils';

export const DashboardHome = () => {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const response = await AxiosInstance.get('get_summery.php');
        setSummary(response.data);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching dashboard summary:', error);
        setLoading(false);
      }
    };
    fetchSummary();
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div>
    </div>
  );

  const stats = [
    { label: 'Total Revenue', value: `TK ${summary?.total_sales?.toLocaleString()}`, icon: DollarSign, color: 'text-emerald-500', bg: 'bg-emerald-50', trend: '+12.5%', isUp: true },
    { label: 'Total Orders', value: summary?.total_orders, icon: ShoppingCart, color: 'text-blue-500', bg: 'bg-blue-50', trend: '+5.2%', isUp: true },
    { label: 'Active Users', value: summary?.total_customers, icon: Users, color: 'text-purple-500', bg: 'bg-purple-50', trend: '+8.1%', isUp: true },
    { label: 'Inventory Value', value: `TK ${summary?.inventory_value?.toLocaleString()}`, icon: Package, color: 'text-amber-500', bg: 'bg-amber-50', trend: '-2.4%', isUp: false },
  ];

  return (
    <div className="p-4 md:p-8 space-y-6 md:space-y-8 bg-slate-50/50 min-h-screen">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Nasirah Mart Dashboard</h1>
          <p className="text-sm text-slate-500">Real-time overview of your e-commerce & accounting operations.</p>
        </div>
        <div className="flex items-center gap-3 bg-white p-2 rounded-2xl shadow-sm border border-slate-100 self-start sm:self-auto">
          <Calendar className="w-5 h-5 text-slate-400" />
          <span className="text-sm font-bold text-slate-700">{new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span>
        </div>
      </div>

      {/* Bento Grid Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass p-6 rounded-[2rem] border-white/50 shadow-sm hover:shadow-xl transition-all group"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={cn("p-4 rounded-2xl transition-transform group-hover:scale-110", stat.bg)}>
                <stat.icon className={cn("w-6 h-6", stat.color)} />
              </div>
              <div className={cn(
                "flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-lg",
                stat.isUp ? "bg-emerald-100 text-emerald-600" : "bg-rose-100 text-rose-600"
              )}>
                {stat.isUp ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                {stat.trend}
              </div>
            </div>
            <div>
              <p className="text-sm text-slate-500 font-medium mb-1">{stat.label}</p>
              <p className="text-3xl font-bold text-slate-900 tracking-tight">{stat.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Main Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Sales Trend Chart */}
        <div className="lg:col-span-2 glass p-8 rounded-[2.5rem] border-white/50 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-emerald-500 rounded-2xl text-white shadow-lg shadow-emerald-500/20">
                <TrendingUp className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-bold text-slate-900">Sales & Profit Trends</h2>
            </div>
            <select className="bg-slate-50 border-none rounded-xl py-2 px-4 text-sm font-bold text-slate-600 focus:ring-2 focus:ring-emerald-500">
              <option>Last 6 Months</option>
              <option>Last Year</option>
            </select>
          </div>
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={summary?.sales_trend}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12, fontWeight: 600}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12, fontWeight: 600}} />
                <Tooltip 
                  contentStyle={{borderRadius: '1rem', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
                  itemStyle={{fontWeight: 700}}
                />
                <Area type="monotone" dataKey="sales" stroke="#10b981" strokeWidth={4} fillOpacity={1} fill="url(#colorSales)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Inventory & Low Stock Alerts */}
        <div className="glass p-8 rounded-[2.5rem] border-white/50 shadow-sm flex flex-col">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-3 bg-rose-500 rounded-2xl text-white shadow-lg shadow-rose-500/20">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">Stock Alerts</h2>
          </div>
          
          <div className="flex-1 space-y-6">
            <div className="p-6 bg-rose-50 rounded-3xl border border-rose-100 flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-rose-900">Low Stock Items</p>
                <p className="text-3xl font-black text-rose-600">{summary?.low_stock_count}</p>
              </div>
              <button 
                onClick={() => navigate('/admin/inventory')}
                className="p-3 bg-white rounded-2xl text-rose-500 shadow-sm hover:scale-110 transition-transform"
              >
                <ArrowUpRight className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-4">
              <p className="text-sm font-bold text-slate-500 uppercase tracking-wider">Inventory Health</p>
              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-600 font-medium">In Stock</span>
                  <span className="font-bold text-emerald-600">85%</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full w-[85%] rounded-full" />
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-600 font-medium">Out of Stock</span>
                  <span className="font-bold text-rose-600">15%</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div className="bg-rose-500 h-full w-[15%] rounded-full" />
                </div>
              </div>
            </div>
          </div>

          <button 
            onClick={() => navigate('/admin/inventory')}
            className="mt-8 w-full bg-slate-900 text-white py-4 rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-lg"
          >
            Manage Inventory
          </button>
        </div>
      </div>

      {/* Finance Snapshot Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="glass p-8 rounded-[2.5rem] border-white/50 shadow-sm">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-3 bg-blue-500 rounded-2xl text-white shadow-lg shadow-blue-500/20">
              <Activity className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">Financial Health</h2>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-6 bg-slate-50 rounded-3xl">
              <p className="text-xs text-slate-400 font-bold uppercase mb-1">Gross Profit</p>
              <p className="text-2xl font-bold text-slate-900">TK 45,200</p>
            </div>
            <div className="p-6 bg-slate-50 rounded-3xl">
              <p className="text-xs text-slate-400 font-bold uppercase mb-1">Net Profit</p>
              <p className="text-2xl font-bold text-emerald-600">TK 32,800</p>
            </div>
            <div className="p-6 bg-slate-50 rounded-3xl">
              <p className="text-xs text-slate-400 font-bold uppercase mb-1">Accounts Receivable</p>
              <p className="text-2xl font-bold text-blue-600">TK 12,400</p>
            </div>
            <div className="p-6 bg-slate-50 rounded-3xl">
              <p className="text-xs text-slate-400 font-bold uppercase mb-1">Operational Expenses</p>
              <p className="text-2xl font-bold text-rose-600">TK 8,500</p>
            </div>
          </div>
        </div>

        <div className="glass p-8 rounded-[2.5rem] border-white/50 shadow-sm">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-3 bg-purple-500 rounded-2xl text-white shadow-lg shadow-purple-500/20">
              <PieChartIcon className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">Expense Breakdown</h2>
          </div>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={[
                {name: 'Rent', value: 2500},
                {name: 'Salaries', value: 4500},
                {name: 'Marketing', value: 1200},
                {name: 'Utilities', value: 300},
              ]}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12, fontWeight: 600}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12, fontWeight: 600}} />
                <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{borderRadius: '1rem', border: 'none'}} />
                <Bar dataKey="value" fill="#8b5cf6" radius={[10, 10, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
