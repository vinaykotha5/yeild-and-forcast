import React, { createContext, useContext, useState, useCallback } from 'react';
import './Toast.css';

const ToastContext = createContext();

export function useToast() {
    return useContext(ToastContext);
}

let toastId = 0;

export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);

    const addToast = useCallback((message, type = 'info', duration = 4000) => {
        const id = ++toastId;
        setToasts(prev => [...prev, { id, message, type }]);
        setTimeout(() => {
            setToasts(prev => prev.filter(t => t.id !== id));
        }, duration);
    }, []);

    const success = useCallback((msg) => addToast(msg, 'success'), [addToast]);
    const error = useCallback((msg) => addToast(msg, 'error'), [addToast]);
    const info = useCallback((msg) => addToast(msg, 'info'), [addToast]);
    const warning = useCallback((msg) => addToast(msg, 'warning'), [addToast]);

    const confirm = useCallback((message) => {
        return new Promise((resolve) => {
            const id = ++toastId;
            setToasts(prev => [...prev, { id, message, type: 'confirm', resolve }]);
        });
    }, []);

    const handleConfirm = (id, result) => {
        const toast = toasts.find(t => t.id === id);
        if (toast?.resolve) toast.resolve(result);
        setToasts(prev => prev.filter(t => t.id !== id));
    };

    return (
        <ToastContext.Provider value={{ success, error, info, warning, confirm }}>
            {children}
            <div className="toast-container">
                {toasts.map(toast => (
                    <div key={toast.id} className={`toast toast-${toast.type}`}>
                        <div className="toast-icon">
                            {toast.type === 'success' && '✓'}
                            {toast.type === 'error' && '✕'}
                            {toast.type === 'info' && 'ℹ'}
                            {toast.type === 'warning' && '⚠'}
                            {toast.type === 'confirm' && '?'}
                        </div>
                        <div className="toast-message">{toast.message}</div>
                        {toast.type === 'confirm' ? (
                            <div className="toast-actions">
                                <button className="toast-btn toast-btn-yes" onClick={() => handleConfirm(toast.id, true)}>Yes</button>
                                <button className="toast-btn toast-btn-no" onClick={() => handleConfirm(toast.id, false)}>No</button>
                            </div>
                        ) : (
                            <button className="toast-close" onClick={() => setToasts(prev => prev.filter(t => t.id !== toast.id))}>×</button>
                        )}
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
}
