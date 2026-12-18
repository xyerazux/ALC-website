import { CheckCircle2, AlertCircle, X } from 'lucide-react';

export interface ToastMessage {
  type: 'success' | 'error';
  text: string;
}

interface StatusToastProps {
  message: ToastMessage | null;
  onDismiss: () => void;
}

export function StatusToast({ message, onDismiss }: StatusToastProps) {
  if (!message) return null;

  const isSuccess = message.type === 'success';

  return (
    <div
      role="status"
      aria-live="polite"
      className={`mb-5 flex items-start justify-between gap-3 rounded-[var(--radius-sm)] border px-4 py-3 text-sm ${
        isSuccess
          ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
          : 'border-red-300 bg-red-50 text-red-900'
      }`}
    >
      <div className="flex items-start gap-2.5">
        {isSuccess ? (
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
        ) : (
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
        )}
        <span>{message.text}</span>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Tutup pesan"
        className="rounded p-0.5 opacity-70 hover:opacity-100"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
