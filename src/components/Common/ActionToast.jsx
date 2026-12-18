import React from 'react';
import { RotateCcw, X, CheckCircle2, Info, AlertTriangle } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const ActionToast = () => {
  const { toast, dismissToast } = useApp();

  if (!toast) return null;

  const styles = {
    success: 'bg-emerald-900 border-emerald-500 text-white',
    warning: 'bg-amber-900 border-amber-400 text-amber-50',
    info: 'bg-[#1E3A5F] border-sky-400 text-white'
  };

  const Icon =
    toast.variant === 'success'
      ? CheckCircle2
      : toast.variant === 'warning'
      ? AlertTriangle
      : Info;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-md pointer-events-auto"
    >
      <div
        className={`flex items-center justify-between gap-3 px-4 py-3 rounded-squircle-md border-2 shadow-2xl ${
          styles[toast.variant] || styles.info
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <Icon size={17} className="shrink-0" />
          <span className="text-xs font-bold truncate">{toast.message}</span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {toast.onUndo && (
            <button
              type="button"
              onClick={() => {
                toast.onUndo();
                dismissToast();
              }}
              className="px-2.5 py-1 rounded-squircle-sm bg-white/95 text-[#1E3A5F] hover:bg-white text-[11px] font-extrabold flex items-center gap-1 shadow-sm transition"
            >
              <RotateCcw size={12} />
              <span>Deshacer</span>
            </button>
          )}
          <button
            type="button"
            onClick={dismissToast}
            aria-label="Cerrar notificación"
            className="p-1 rounded-full text-white/70 hover:text-white hover:bg-white/10 transition"
          >
            <X size={15} />
          </button>
        </div>
      </div>
    </div>
  );
};
