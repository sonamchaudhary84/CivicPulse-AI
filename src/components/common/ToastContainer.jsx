import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useToast } from '../../hooks/useToast';

const TOAST_STYLES = {
  success: {
    border: 'border-[#27845B]/40',
    iconColor: 'text-[#27845B]',
    Icon: CheckCircle2,
  },
  error: {
    border: 'border-[#D94848]/40',
    iconColor: 'text-[#D94848]',
    Icon: AlertCircle,
  },
  info: {
    border: 'border-[#168C85]/40',
    iconColor: 'text-[#168C85]',
    Icon: Info,
  },
};

export default function ToastContainer() {
  const { toasts, removeToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-[9999] flex flex-col gap-2.5 max-w-sm w-[calc(100%-2rem)] sm:w-full pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const style = TOAST_STYLES[toast.type] || TOAST_STYLES.info;
        const Icon = style.Icon;
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 bg-white border ${style.border} rounded-lg p-3.5 shadow-sm transition-all duration-150`}
          >
            <Icon className={`w-5 h-5 mt-0.5 shrink-0 ${style.iconColor}`} aria-hidden="true" />
            <div className="flex-1 min-w-0">
              {toast.title && (
                <p className="text-sm font-semibold text-[#263445] leading-snug">{toast.title}</p>
              )}
              {toast.description && (
                <p className="text-xs text-[#718096] mt-0.5 leading-relaxed">{toast.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              className="text-[#718096] hover:text-[#263445] p-1 rounded focus-visible:outline-2 focus-visible:outline-[#168C85]"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
