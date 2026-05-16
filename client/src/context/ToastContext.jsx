import { createContext, useContext, useMemo, useState } from "react"

const ToastContext = createContext(null)

const createToastId = () => {
  if (crypto?.randomUUID) return crypto.randomUUID()
  return `${Date.now()}-${Math.random()}`
}

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([])

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id))
  }

  const showToast = ({
    type = "info",
    title,
    message,
    duration = 3500,
  }) => {
    const id = createToastId()

    const toast = {
      id,
      type,
      title,
      message,
    }

    setToasts((prev) => [toast, ...prev])

    if (duration > 0) {
      setTimeout(() => {
        removeToast(id)
      }, duration)
    }

    return id
  }

  const value = useMemo(
    () => ({
      showToast,
      success: (message, title = "Успішно") =>
        showToast({ type: "success", title, message }),
      error: (message, title = "Помилка") =>
        showToast({ type: "error", title, message, duration: 5000 }),
      info: (message, title = "Інформація") =>
        showToast({ type: "info", title, message }),
      warning: (message, title = "Увага") =>
        showToast({ type: "warning", title, message, duration: 4500 }),
    }),
    []
  )

  return (
    <ToastContext.Provider value={value}>
      {children}

      <div className="toast-viewport" aria-live="polite">
        {toasts.map((toast) => (
          <div
            className={`toast toast-${toast.type}`}
            key={toast.id}
          >
            <div className="toast-icon">
              {toast.type === "success" && "✓"}
              {toast.type === "error" && "!"}
              {toast.type === "warning" && "!"}
              {toast.type === "info" && "i"}
            </div>

            <div className="toast-content">
              <strong>{toast.title}</strong>
              {toast.message && <p>{toast.message}</p>}
            </div>

            <button
              className="toast-close"
              type="button"
              onClick={() => removeToast(toast.id)}
              aria-label="Закрити повідомлення"
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export const useToast = () => {
  const context = useContext(ToastContext)

  if (!context) {
    throw new Error("useToast must be used inside ToastProvider")
  }

  return context
}