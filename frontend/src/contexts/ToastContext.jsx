import React, { createContext, useContext, useState, useCallback, useEffect } from 'react'
import { createPortal } from 'react-dom'

const ToastContext = createContext()

export function useToast() {
    return useContext(ToastContext)
}

function Toast({ message, type, onClose }) {
    useEffect(() => {
        const timer = setTimeout(onClose, 5000)
        return () => clearTimeout(timer)
    }, [onClose])

    const typeConfig = {
        success: { icon: '✅', class: 'toast-success' },
        error: { icon: '❌', class: 'toast-error' },
        info: { icon: 'ℹ️', class: 'bg-[var(--surface-2)] text-[var(--text)] border border-[var(--border)]' },
    }

    const config = typeConfig[type] || typeConfig.info

    return (
        <div className={`toast ${config.class}`} role="alert" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span style={{ fontSize: '1.25rem' }}>{config.icon}</span>
            <span style={{ fontSize: '0.925rem', lineHeight: 1.4 }}>{message}</span>
            <button
                onClick={onClose}
                style={{ marginLeft: 'auto', background: 'none', border: 'none', color: 'inherit', opacity: 0.7, cursor: 'pointer', fontSize: '1.25rem', padding: '0 0.25rem' }}
                aria-label="Close"
            >
                ×
            </button>
        </div>
    )
}

export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([])

    const showToast = useCallback((message, type = 'info') => {
        const id = Date.now() + Math.random()
        setToasts((prev) => [...prev, { id, message, type }])
    }, [])

    const removeToast = useCallback((id) => {
        setToasts((prev) => prev.filter((t) => t.id !== id))
    }, [])

    return (
        <ToastContext.Provider value={{ showToast }}>
            {children}
            {createPortal(
                <div className="toast-container">
                    {toasts.map((toast) => (
                        <Toast
                            key={toast.id}
                            message={toast.message}
                            type={toast.type}
                            onClose={() => removeToast(toast.id)}
                        />
                    ))}
                </div>,
                document.body
            )}
        </ToastContext.Provider>
    )
}
