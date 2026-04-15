import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Tag, Plus, Search, Filter, 
  Calendar, Trash2,  Pencil, CheckCircle, X
} from 'lucide-react';
import AxiosInstance from '../axios/AxiosInstance';
import { cn } from '../lib/utils';
import { useToast } from '../context/ToastContext';

export const CouponManagement = () => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newCoupon, setNewCoupon] = useState({ code: '', discount: '', type: 'percentage', expiry: '' });
  const { showToast } = useToast();

  useEffect(() => {
    const fetchCoupons = async () => {
      try {
        const response = await AxiosInstance.get('coupons/get_coupons.php');
        setCoupons(response.data);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching coupons:', error);
        setLoading(false);
      }
    };
    fetchCoupons();
  }, []);

  const handleAddCoupon = async (e) => {
    e.preventDefault();
    try {
      const response = await AxiosInstance.post('coupons/add_coupon.php', newCoupon);
      setCoupons([...coupons, response.data.coupon]);
      setIsAddModalOpen(false);
      setNewCoupon({ code: '', discount: '', type: 'percentage', expiry: '' });
      showToast('Coupon created successfully', 'success');
    } catch (error) {
      showToast('Failed to create coupon', 'error');
    }
  };

  const handleEdit = (coupon) => {
    setNewCoupon(coupon);
    setIsAddModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this coupon?')) {
      try {
        await new Promise(resolve => setTimeout(resolve, 500));
        setCoupons(coupons.filter(c => c.id !== id));
        showToast('Coupon deleted successfully', 'success');
      } catch (error) {
        showToast('Failed to delete coupon', 'error');
      }
    }
  };

  return (
    <div className="p-4 md:p-8 space-y-6 md:space-y-8 bg-slate-50/50 min-h-screen pt-24">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Coupon Management</h1>
          <p className="text-sm text-slate-500">Create and manage discount codes for your customers.</p>
        </div>
        <button 
          onClick={() => setIsAddModalOpen(true)}
          className="flex-1 sm:flex-none bg-emerald-500 text-white px-4 md:px-6 py-2.5 md:py-3 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-500/30 text-sm"
        >
          <Plus className="w-4 h-4 md:w-5 h-5" /> Create Coupon
        </button>
      </div>

      <div className="glass rounded-[2rem] md:rounded-[2.5rem] shadow-xl border-white/50 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50">
                <th className="px-6 md:px-8 py-4 text-sm font-bold text-slate-500 uppercase tracking-wider">Code</th>
                <th className="px-6 md:px-8 py-4 text-sm font-bold text-slate-500 uppercase tracking-wider">Discount</th>
                <th className="px-6 md:px-8 py-4 text-sm font-bold text-slate-500 uppercase tracking-wider">Type</th>
                <th className="px-6 md:px-8 py-4 text-sm font-bold text-slate-500 uppercase tracking-wider hidden md:table-cell">Expiry</th>
                <th className="px-6 md:px-8 py-4 text-sm font-bold text-slate-500 uppercase tracking-wider">Status</th>
                <th className="px-6 md:px-8 py-4 text-sm font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                [...Array(3)].map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={6} className="px-6 md:px-8 py-6 h-16 bg-slate-50/20"></td>
                  </tr>
                ))
              ) : (
                coupons.map((coupon) => (
                  <tr key={coupon.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-6 md:px-8 py-6">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 md:w-10 md:h-10 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center">
                          <Tag className="w-4 h-4 md:w-5 h-5" />
                        </div>
                        <span className="font-bold text-slate-900 text-sm md:text-base">{coupon.code}</span>
                      </div>
                    </td>
                    <td className="px-6 md:px-8 py-6 font-bold text-slate-700 text-sm md:text-base">
                      {coupon.type === 'percentage' ? `${coupon.discount}%` : `TK ${coupon.discount}`}
                    </td>
                    <td className="px-6 md:px-8 py-6 text-slate-500 text-xs md:text-sm font-medium capitalize">{coupon.type}</td>
                    <td className="px-6 md:px-8 py-6 text-slate-500 text-xs md:text-sm font-medium hidden md:table-cell">{coupon.expiry}</td>
                    <td className="px-6 md:px-8 py-6">
                      <span className={cn(
                        "px-2 md:px-3 py-1 rounded-full text-[9px] md:text-[10px] font-bold uppercase",
                        coupon.status === 'active' ? "bg-emerald-100 text-emerald-600" : "bg-slate-100 text-slate-500"
                      )}>
                        {coupon.status}
                      </span>
                    </td>
                    <td className="px-6 md:px-8 py-6 text-right">
                      <div className="flex items-center justify-end gap-1 md:gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => handleEdit(coupon)}
                          className="p-2 text-slate-400 hover:text-blue-500 transition-colors"
                        >
                          <Pencil className="w-4 h-4 md:w-5 h-5" />
                        </button>
                        <button 
                          onClick={() => handleDelete(coupon.id)}
                          className="p-2 text-slate-400 hover:text-rose-500 transition-colors"
                        >
                          <Trash2 className="w-4 h-4 md:w-5 h-5" />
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

      {/* Add Coupon Modal */}
      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden"
            >
              <div className="bg-emerald-500 p-8 text-white flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
                    <Tag className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold">Create New Coupon</h3>
                </div>
                <button onClick={() => setIsAddModalOpen(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleAddCoupon} className="p-8 space-y-6">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Coupon Code</label>
                  <input
                    type="text"
                    value={newCoupon.code}
                    onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })}
                    placeholder="E.G. SAVE20"
                    className="w-full bg-slate-50 border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-emerald-500"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Discount Value</label>
                    <input
                      type="number"
                      value={newCoupon.discount}
                      onChange={(e) => setNewCoupon({ ...newCoupon, discount: e.target.value })}
                      placeholder="20"
                      className="w-full bg-slate-50 border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-emerald-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Type</label>
                    <select
                      value={newCoupon.type}
                      onChange={(e) => setNewCoupon({ ...newCoupon, type: e.target.value })}
                      className="w-full bg-slate-50 border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="percentage">Percentage (%)</option>
                      <option value="fixed">Fixed Amount (TK)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Expiry Date</label>
                  <input
                    type="date"
                    value={newCoupon.expiry}
                    onChange={(e) => setNewCoupon({ ...newCoupon, expiry: e.target.value })}
                    className="w-full bg-slate-50 border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-emerald-500"
                    required
                  />
                </div>

                <div className="flex gap-4 pt-4">
                  <button
                    type="button"
                    onClick={() => setIsAddModalOpen(false)}
                    className="flex-1 py-4 text-slate-500 font-bold hover:bg-slate-50 rounded-2xl transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-[2] bg-emerald-500 text-white py-4 rounded-2xl font-bold hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-500/30"
                  >
                    Create Coupon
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
