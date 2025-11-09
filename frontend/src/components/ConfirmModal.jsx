import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { XCircle } from 'lucide-react';

/**
 * ConfirmModal
 * Props:
 *  - open: boolean
 *  - title: string
 *  - message: string or JSX
 *  - confirmLabel: string
 *  - cancelLabel: string
 *  - onConfirm: function (async allowed)
 *  - onCancel: function
 *  - loading: boolean (disables buttons)
 */
export default function ConfirmModal({
  open,
  title = 'Confirm Action',
  message = '',
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
  loading = false
}) {
  const confirmRef = useRef(null);

  useEffect(() => {
    if (open && confirmRef.current) {
      confirmRef.current.focus();
    }
  }, [open]);

  useEffect(() => {
    const handleKey = (e) => {
      if (!open) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        onCancel?.();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onCancel]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={() => !loading && onCancel?.()}
      />
      {/* Dialog */}
      <div className="relative w-full max-w-md mx-auto bg-white rounded-xl shadow-lg border border-gray-200 p-6 animate-slide-in">
        <div className="flex items-start justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
          <button
            onClick={() => !loading && onCancel?.()}
            className="text-gray-400 hover:text-gray-600"
            aria-label="Close dialog"
            disabled={loading}
          >
            <XCircle size={20} />
          </button>
        </div>
        <div className="text-gray-700 mb-6">
          {typeof message === 'string' ? <p>{message}</p> : message}
        </div>
        <div className="flex justify-end gap-3">
          <button
            onClick={() => onCancel?.()}
            disabled={loading}
            className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {cancelLabel}
          </button>
          <button
            ref={confirmRef}
            onClick={() => onConfirm?.()}
            disabled={loading}
            className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Processing...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
