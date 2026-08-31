/**
 * ScamShield AI — Modern Floating Toast Alert System
 */

import React from 'react';
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warn';
  message: string;
}

interface ToastProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2.5 max-w-md w-full px-4 pointer-events-none">
      {toasts.map(t => {
        let borderCls = 'border-[#C5A059]/40 bg-[#12100C]/95 text-[#E5C378]';
        let icon = <Info className="w-5 h-5 text-[#C5A059] shrink-0" />;

        if (t.type === 'success') {
          borderCls = 'border-emerald-500/40 bg-[#091512]/95 text-emerald-200';
          icon = <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />;
        } else if (t.type === 'error') {
          borderCls = 'border-red-500/40 bg-[#190b0d]/95 text-red-200';
          icon = <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />;
        } else if (t.type === 'warn') {
          borderCls = 'border-amber-500/40 bg-[#17120a]/95 text-amber-200';
          icon = <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />;
        }

        return (
          <div
            key={t.id}
            id={`toast-${t.id}`}
            role="alert"
            className={`pointer-events-auto flex items-center justify-between gap-3 p-3.5 rounded-xl border backdrop-blur-xl shadow-2xl shadow-black/80 transition-all duration-300 animate-in fade-in slide-in-from-bottom-2 ${borderCls}`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {icon}
              <p className="text-xs sm:text-sm font-medium leading-relaxed truncate">{t.message}</p>
            </div>
            <button
              onClick={() => onDismiss(t.id)}
              className="p-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
              aria-label="Close notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
