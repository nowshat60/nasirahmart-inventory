import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertTriangle } from 'lucide-react';

/**
 * Usage:
 * const [confirm, setConfirm] = useState({ open: false, message: '', onConfirm: null });
 *
 * // trigger:
 * setConfirm({ open: true, message: 'Delete this account?', onConfirm: () => handleDelete(id) });
 *
 * // in JSX:
 * <ConfirmDialog
 *   open={confirm.open}
 *   message={confirm.message}
 *   onConfirm={() => { confirm.onConfirm?.(); setConfirm({ open: false }) }}
 *   onCancel={() => setConfirm({ open: false })}
 * />
 */
export const ConfirmDialog = ({ open, message = 'Are you sure?', onConfirm, onCancel, variant = 'danger' }) => {
  const colors = {
    danger: { bg: 'bg-rose-500', hover: 'hover:bg-rose-600', shadow: 'shadow-rose-500/20', label: 'Delete' },
    warning: { bg: 'bg-amber-500', hover: 'hover:bg-amber-600', shadow: 'shadow-amber-500/20', label: 'Confirm' },
  };
  const c = colors[variant] ?? colors.danger;

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 16 }}
            transition={{ duration: 0.18 }}
            className="bg-white w-full max-w-sm rounded-[2rem] shadow-2xl overflow-hidden"
          >
            <div className="p-8 flex flex-col items-center text-center gap-4">
              <div className="w-16 h-16 rounded-full bg-rose-50 flex items-center justify-center">
                <AlertTriangle className="w-8 h-8 text-rose-500" />
              </div>
              <h3 className="text-lg font-black text-slate-900">Are you sure?</h3>
              <p className="text-slate-500 text-sm leading-relaxed">{message}</p>
            </div>
            <div className="flex gap-3 px-8 pb-8">
              <button
                onClick={onCancel}
                className="flex-1 py-3 rounded-2xl font-bold text-slate-500 hover:bg-slate-50 border border-slate-200 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={onConfirm}
                className={`flex-[2] py-3 rounded-2xl font-bold text-white transition-all shadow-lg ${c.bg} ${c.hover} ${c.shadow}`}
              >
                {c.label}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};