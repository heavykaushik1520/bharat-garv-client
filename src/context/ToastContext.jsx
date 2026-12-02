import { createContext, useCallback, useContext, useMemo, useState } from 'react'

const ToastContext = createContext(null)

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const removeToast = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const showToast = useCallback(
    ({ type = 'success', title, message, duration = 4200 }) => {
      const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`
      setToasts((current) => [...current, { id, type, title, message }])
      window.setTimeout(() => removeToast(id), duration)
    },
    [removeToast]
  )

  const value = useMemo(
    () => ({
      showToast,
      showSuccess: (title, message) => showToast({ type: 'success', title, message }),
      showError: (title, message) => showToast({ type: 'error', title, message }),
    }),
    [showToast]
  )

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 top-4 z-[100] flex flex-col items-center gap-3 px-4 sm:items-end sm:px-6">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={[
              'pointer-events-auto w-full max-w-sm overflow-hidden rounded-2xl border px-4 py-3 shadow-[0_16px_40px_rgba(17,24,39,0.16)] backdrop-blur-md animate-panel',
              toast.type === 'success'
                ? 'border-emerald-200 bg-white/95 text-ink'
                : 'border-rose-200 bg-white/95 text-ink',
            ].join(' ')}
            role="status"
            aria-live="polite"
          >
            <div className="flex items-start gap-3">
              <span
                className={[
                  'mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white',
                  toast.type === 'success' ? 'bg-emerald-500' : 'bg-rose-500',
                ].join(' ')}
              >
                {toast.type === 'success' ? '✓' : '!'}
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-display text-sm font-semibold">{toast.title}</p>
                {toast.message && (
                  <p className="mt-1 text-sm leading-relaxed text-muted">{toast.message}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                className="rounded-full px-2 py-1 text-sm text-muted hover:bg-neutral-100 hover:text-ink"
                aria-label="Dismiss notification"
              >
                ×
              </button>
            </div>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error('useToast must be used within ToastProvider')
  }
  return context
}
