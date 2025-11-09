import React, { createContext, useContext, useState, useCallback } from 'react';
import { X, CheckCircle, AlertCircle, Info, Loader2 } from 'lucide-react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  // Soft-remove with exit animation before unmounting
  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.map((t) => (t.id === id ? { ...t, leaving: true } : t)));
    // Allow toast-out animation (~200ms) to finish before actual removal
    setTimeout(() => {
      setToasts((t) => t.filter((toast) => toast.id !== id));
    }, 220);
  }, []);

  const showToast = useCallback((opts) => {
    const id = Date.now() + Math.random();
    const {
      message,
      type = 'info',
      duration = 3000,
      dismissible = true,
      icon,
      loading = false
    } = opts;

  const toast = { id, message, type, duration, dismissible, icon, loading, leaving: false };
    setToasts((prev) => [...prev, toast]);

    if (duration !== 0 && !loading) {
      setTimeout(() => removeToast(id), duration);
    }

    return id;
  }, [removeToast]);

  // Update loading toasts (e.g., upgrade to success)
  const updateToast = useCallback((id, updates) => {
    setToasts((prev) => prev.map((t) => (t.id === id ? { ...t, ...updates } : t)));
    if (updates.duration && updates.duration > 0 && !updates.loading) {
      setTimeout(() => removeToast(id), updates.duration);
    }
  }, [removeToast]);

  return (
    <ToastContext.Provider value={{ showToast, removeToast, updateToast }}>
      {children}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}

function ToastContainer({ toasts, onRemove }) {
  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-3 max-w-sm w-full pointer-events-none" aria-live="polite" aria-atomic="true" role="status">
      {toasts.map((t) => (
        <ToastItem key={t.id} toast={t} onRemove={() => onRemove(t.id)} />
      ))}
    </div>
  );
}

function variantClasses(type) {
  switch (type) {
    case 'success':
      return 'bg-gradient-to-r from-blue-500 to-blue-600 text-white ring-1 ring-blue-300/30 shadow-lg';
    case 'error':
      return 'bg-gradient-to-r from-red-500 to-red-600 text-white ring-1 ring-red-300/30 shadow-lg';
    case 'warning':
      return 'bg-gradient-to-r from-blue-400 to-blue-500 text-white ring-1 ring-blue-200/30 shadow-lg';
    case 'info':
    default:
      return 'bg-gradient-to-r from-blue-600 to-blue-700 text-white ring-1 ring-blue-300/30 shadow-lg';
  }
}

function resolveIcon(type, custom, loading) {
  if (loading) return <Loader2 className="animate-spin" size={20} />;
  if (custom) return custom;
  switch (type) {
    case 'success':
      return <CheckCircle size={20} />;
    case 'error':
      return <AlertCircle size={20} />;
    case 'warning':
      return <AlertCircle size={20} />;
    case 'info':
    default:
      return <Info size={20} />;
  }
}

function ToastItem({ toast, onRemove }) {
  const { message, type, dismissible, loading, duration, leaving } = toast;
  return (
    <div
      className={`pointer-events-auto group relative overflow-hidden rounded-xl px-4 py-3 flex items-center gap-3 ${variantClasses(
        type
      )} ${leaving ? 'animate-toast-out' : 'animate-toast-in'}`}
    >
      <div className="flex items-center gap-3 flex-1">
        <span className="opacity-90">
          {resolveIcon(type, toast.icon, loading)}
        </span>
        <div className="text-sm font-medium leading-snug select-none">
          {message}
        </div>
      </div>
      {dismissible && (
        <button
          onClick={onRemove}
          className="p-1 rounded hover:bg-white/20 transition-colors"
          aria-label="Dismiss notification"
        >
          <X size={16} />
        </button>
      )}
      {!loading && duration !== 0 && (
        <div
          className="absolute left-0 bottom-0 h-1 bg-white/40"
          style={{ animation: `toast-shrink linear forwards`, animationDuration: `${duration || 3000}ms` }}
        />
      )}
    </div>
  );
}

/* Optional keyframes for a progress bar (could be enhanced) */
// Keyframes are defined in index.css
