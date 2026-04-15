import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, Filter, Eye, FileText, 
  Truck, CheckCircle, Clock, AlertCircle,
  Download, MoreVertical, MapPin, Phone, Mail, X
} from 'lucide-react';
import AxiosInstance from '../axios/AxiosInstance';
import { cn } from '../lib/utils';
import { io } from 'socket.io-client';
import { useToast } from '../context/ToastContext';

export const OrderManagement = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [updateData, setUpdateData] = useState({ status: '', courier: '', tracking_number: '' });
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const { showToast } = useToast();

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await AxiosInstance.get('orders/get_orders.php');
        setOrders(response.data);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching orders:', error);
        setLoading(false);
      }
    };
    fetchOrders();

    const socket = io();
    socket.on('order_update', (updatedOrder) => {
      setOrders(prev => {
        const index = prev.findIndex(o => o.id === updatedOrder.id);
        if (index !== -1) {
          const newOrders = [...prev];
          newOrders[index] = updatedOrder;
          return newOrders;
        }
        return [updatedOrder, ...prev];
      });
      showToast(`Order #${updatedOrder.id} updated to ${updatedOrder.status}`, 'info');
    });

    return () => socket.disconnect();
  }, []);

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    try {
      await AxiosInstance.post('orders/update_status.php', {
        id: selectedOrder.id,
        ...updateData
      });
      showToast('Order status updated successfully', 'success');
      setIsUpdateModalOpen(false);
    } catch (error) {
      showToast('Failed to update order status', 'error');
    }
  };

  const handleExport = () => {
    const csvContent = "data:text/csv;charset=utf-8," 
      + ["Order ID,Customer,Email,Date,Amount,Status,Payment"].join(",") + "\n"
      + orders.map(o => `${o.id},${o.user_name},${o.email},${o.created_at},${o.total_amount},${o.status},${o.payment_status}`).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "orders_report.csv");
    document.body.appendChild(link);
    link.click();
  };

  const filteredOrders = orders.filter(o => {
    const matchesSearch = o.id.toString().includes(searchTerm) || 
                         o.user_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         o.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || o.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const getStatusIcon = (status) => {
    switch(status) {
      case 'pending': return Clock;
      case 'processing': return AlertCircle;
      case 'shipped': return Truck;
      case 'delivered': return CheckCircle;
      default: return Clock;
    }
  };

  return (
    <div className="p-4 md:p-8 space-y-6 md:space-y-8 bg-slate-50/50 min-h-screen pt-24">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Order Management</h1>
          <p className="text-sm text-slate-500">Track and manage customer orders, fulfillment, and invoices.</p>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={handleExport}
            className="flex-1 sm:flex-none bg-white text-slate-900 border border-slate-200 px-4 md:px-6 py-2.5 md:py-3 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-slate-50 transition-all text-sm"
          >
            <Download className="w-4 h-4 md:w-5 h-5" /> Export Orders
          </button>
        </div>
      </div>

      <div className="glass rounded-[2rem] md:rounded-[2.5rem] shadow-xl border-white/50 overflow-hidden">
        <div className="p-4 md:p-8 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative flex-1 sm:flex-none">
              <input
                type="text"
                placeholder="Search orders..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-slate-50 border-none rounded-xl py-2.5 pl-10 pr-4 text-sm focus:ring-2 focus:ring-emerald-500 w-full sm:w-64"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            </div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="bg-slate-50 border-none rounded-xl py-2.5 px-4 text-sm focus:ring-2 focus:ring-emerald-500"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="processing">Processing</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50">
                <th className="px-8 py-4 text-sm font-bold text-slate-500 uppercase tracking-wider">Order ID</th>
                <th className="px-8 py-4 text-sm font-bold text-slate-500 uppercase tracking-wider">Customer</th>
                <th className="px-8 py-4 text-sm font-bold text-slate-500 uppercase tracking-wider">Date</th>
                <th className="px-8 py-4 text-sm font-bold text-slate-500 uppercase tracking-wider">Amount</th>
                <th className="px-8 py-4 text-sm font-bold text-slate-500 uppercase tracking-wider">Status</th>
                <th className="px-8 py-4 text-sm font-bold text-slate-500 uppercase tracking-wider">Payment</th>
                <th className="px-8 py-4 text-sm font-bold text-slate-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={7} className="px-8 py-6 h-16 bg-slate-50/20"></td>
                  </tr>
                ))
              ) : (
                Array.isArray(filteredOrders) && filteredOrders.map((order) => {
                  const StatusIcon = getStatusIcon(order.status);
                  return (
                    <tr key={order.id} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="px-8 py-6 font-bold text-slate-900">#{order.id}</td>
                      <td className="px-8 py-6">
                        <div className="flex flex-col">
                          <span className="font-bold text-slate-700">{order.user_name}</span>
                          <span className="text-xs text-slate-400 font-medium">{order.email}</span>
                        </div>
                      </td>
                      <td className="px-8 py-6 text-slate-500 text-sm font-medium">{new Date(order.created_at).toLocaleDateString()}</td>
                      <td className="px-8 py-6 font-black text-slate-900">TK {order.total_amount.toLocaleString()}</td>
                      <td className="px-8 py-6">
                        <div className={cn(
                          "flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold w-fit",
                          order.status === 'delivered' ? "bg-emerald-100 text-emerald-600" :
                          order.status === 'pending' ? "bg-amber-100 text-amber-600" :
                          order.status === 'shipped' ? "bg-blue-100 text-blue-600" :
                          "bg-slate-100 text-slate-600"
                        )}>
                          <StatusIcon className="w-3 h-3" />
                          {order.status.toUpperCase()}
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex flex-col gap-1">
                          <span className="text-xs font-bold text-slate-500">{order.payment_method}</span>
                          <span className={cn(
                            "text-[10px] px-2 py-0.5 rounded-full font-bold w-fit",
                            order.payment_status === 'paid' ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"
                          )}>
                            {order.payment_status.toUpperCase()}
                          </span>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button 
                            onClick={() => {
                              setSelectedOrder(order);
                              setUpdateData({ status: order.status, courier: order.courier || '', tracking_number: order.tracking_number || '' });
                              setIsUpdateModalOpen(true);
                            }}
                            className="p-2 text-slate-400 hover:text-emerald-500 transition-colors" 
                            title="Update Status"
                          >
                            <Truck className="w-5 h-5" />
                          </button>
                          <a 
                            href={`/api/orders/invoice/${order.id}`}
                            target="_blank"
                            rel="noreferrer"
                            className="p-2 text-slate-400 hover:text-blue-500 transition-colors" 
                            title="View Invoice"
                          >
                            <FileText className="w-5 h-5" />
                          </a>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Update Status Modal */}
      <AnimatePresence>
        {isUpdateModalOpen && (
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
                    <Truck className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold">Update Order Status</h3>
                    <p className="text-white/80 text-sm">Order #{selectedOrder?.id}</p>
                  </div>
                </div>
                <button onClick={() => setIsUpdateModalOpen(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleUpdateStatus} className="p-8 space-y-6">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Status</label>
                  <select
                    value={updateData.status}
                    onChange={(e) => setUpdateData({ ...updateData, status: e.target.value })}
                    className="w-full bg-slate-50 border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="pending">Pending</option>
                    <option value="processing">Processing</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Courier Partner</label>
                  <input
                    type="text"
                    value={updateData.courier}
                    onChange={(e) => setUpdateData({ ...updateData, courier: e.target.value })}
                    placeholder="e.g. Pathao, RedX"
                    className="w-full bg-slate-50 border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Tracking Number</label>
                  <input
                    type="text"
                    value={updateData.tracking_number}
                    onChange={(e) => setUpdateData({ ...updateData, tracking_number: e.target.value })}
                    placeholder="NM-TRK-XXXXXX"
                    className="w-full bg-slate-50 border-none rounded-xl py-3 px-4 focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div className="flex gap-4 pt-4">
                  <button
                    type="button"
                    onClick={() => setIsUpdateModalOpen(false)}
                    className="flex-1 py-4 text-slate-500 font-bold hover:bg-slate-50 rounded-2xl transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-[2] bg-emerald-500 text-white py-4 rounded-2xl font-bold hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-500/30"
                  >
                    Update Order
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
