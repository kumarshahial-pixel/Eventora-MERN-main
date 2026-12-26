import React, { createContext, useCallback, useContext, useState } from 'react';
import { FiAlertCircle, FiCheckCircle, FiInfo, FiX } from 'react-icons/fi';

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
    const [toasts, setToasts] = useState([]);

    const removeToast = useCallback((id) => {
        setToasts((current) => current.filter((toast) => toast.id !== id));
    }, []);

    const showToast = useCallback((message, type = 'info', duration = 4000) => {
        const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        setToasts((current) => [...current, { id, message, type }]);
        if (duration > 0) {
            window.setTimeout(() => {
                removeToast(id);
            }, duration);
        }
    }, [removeToast]);

    return (
        <ToastContext.Provider value={{ showToast, removeToast }}>
            {children}
            <div
                aria-live="polite"
                aria-atomic="true"
                className="pointer-events-none fixed right-4 top-20 z-[120] flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0"
            >
                {toasts.map((toast) => {
                    const styles =
                        toast.type === 'success'
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                            : toast.type === 'error'
                                ? 'border-red-200 bg-red-50 text-red-900'
                                : 'border-slate-200 bg-white text-slate-900';

                    const Icon =
                        toast.type === 'success'
                            ? FiCheckCircle
                            : toast.type === 'error'
                                ? FiAlertCircle
                                : FiInfo;

                    const iconColor =
                        toast.type === 'success'
                            ? 'text-emerald-600'
                            : toast.type === 'error'
                                ? 'text-red-600'
                                : 'text-teal-600';

                    return (
                        <div
                            key={toast.id}
                            role="status"
                            className={`pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3.5 shadow-lg backdrop-blur-sm transition-all duration-200 ${styles}`}
                        >
                            <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${iconColor}`} aria-hidden="true" />
                            <p className="flex-1 text-sm font-semibold leading-snug">{toast.message}</p>
                            <button
                                type="button"
                                onClick={() => removeToast(toast.id)}
                                aria-label="Dismiss notification"
                                className="rounded p-0.5 opacity-60 transition hover:opacity-100"
                            >
                                <FiX className="h-4 w-4" aria-hidden="true" />
                            </button>
                        </div>
                    );
                })}
            </div>
        </ToastContext.Provider>
    );
};

export const useToast = () => {
    const context = useContext(ToastContext);
    if (!context) {
        return { showToast: () => {}, removeToast: () => {} };
    }
    return context;
};
