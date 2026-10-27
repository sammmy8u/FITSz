import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const ToastContainer: React.FC = () => {
  const { notifications, dismissNotification } = useStore();

  if (!notifications || notifications.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col space-y-2.5 max-w-sm w-full pointer-events-none">
      {notifications.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto p-4 rounded-2xl shadow-2xl border flex items-start gap-3 transition-all animate-in slide-in-from-bottom-5 duration-200 glass-surface ${
            toast.type === 'success'
              ? 'border-[#D4AF37]/50 text-[#F4EBDD]'
              : toast.type === 'error'
              ? 'border-red-400/60 text-[#F4EBDD]'
              : 'border-[#5E1226]/50 text-[#F4EBDD]'
          }`}
        >
          {toast.type === 'error' ? (
            <AlertCircle className="w-5 h-5 text-[#E7A3A3] shrink-0 mt-0.5" />
          ) : (
            <CheckCircle2 className="w-5 h-5 text-[#D4AF37] shrink-0 mt-0.5" />
          )}

          <div className="flex-1 text-xs">
            <h4 className="font-serif font-bold text-[#F4EBDD]">{toast.title}</h4>
            <p className="text-[#CDBBA8] mt-0.5 leading-snug">{toast.message}</p>
          </div>

          <button
            onClick={() => dismissNotification(toast.id)}
            className="p-1 rounded-md text-[#CDBBA8] hover:text-[#F4EBDD]"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
};
