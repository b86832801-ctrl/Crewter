import React from 'react';
import { Bell, CheckCircle2, X } from 'lucide-react';
import { ToastMessage } from '../types/crew';

interface ShareToastProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const ShareToast: React.FC<ShareToastProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-[120] flex flex-col gap-2 w-[calc(100%-2rem)] max-w-sm pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto flex items-start gap-3 rounded-2xl bg-[#141416] text-white dark:bg-[#F4F4F1] dark:text-[#111110] px-4 py-3 shadow-2xl border border-white/10 dark:border-black/10 animate-slide-up"
        >
          <div
            className={`mt-0.5 shrink-0 ${
              toast.tone === 'accent'
                ? 'text-[#FF4D2D]'
                : toast.tone === 'success'
                ? 'text-emerald-400 dark:text-emerald-600'
                : 'text-white/80 dark:text-[#111110]/70'
            }`}
          >
            {toast.tone === 'accent' ? (
              <Bell className="w-4 h-4" />
            ) : (
              <CheckCircle2 className="w-4 h-4" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold leading-snug">{toast.title}</p>
            {toast.subtitle && (
              <p className="text-xs opacity-75 truncate mt-0.5">{toast.subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
            aria-label="Dismiss notification"
            className="shrink-0 opacity-60 hover:opacity-100 transition-opacity p-0.5 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};
