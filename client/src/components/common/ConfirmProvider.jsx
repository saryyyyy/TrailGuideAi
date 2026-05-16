import { createContext, useCallback, useContext, useState } from "react"

const ConfirmContext = createContext(null)

const defaultOptions = {
  title: "Підтвердити дію",
  message: "Ви впевнені, що хочете виконати цю дію?",
  confirmText: "Підтвердити",
  cancelText: "Скасувати",
  variant: "danger",
}

export const ConfirmProvider = ({ children }) => {
  const [options, setOptions] = useState(null)
  const [resolver, setResolver] = useState(null)

  const confirm = useCallback((customOptions = {}) => {
    return new Promise((resolve) => {
      setOptions({
        ...defaultOptions,
        ...customOptions,
      })

      setResolver(() => resolve)
    })
  }, [])

  const handleCancel = () => {
    if (resolver) resolver(false)

    setOptions(null)
    setResolver(null)
  }

  const handleConfirm = () => {
    if (resolver) resolver(true)

    setOptions(null)
    setResolver(null)
  }

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}

      {options && (
        <div className="confirm-backdrop" role="presentation">
          <div className="confirm-dialog" role="dialog" aria-modal="true">
            <div className="confirm-icon">
              {options.variant === "danger" ? "!" : "?"}
            </div>

            <div>
              <h3>{options.title}</h3>

              <p>{options.message}</p>
            </div>

            <div className="confirm-actions">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={handleCancel}
              >
                {options.cancelText}
              </button>

              <button
                type="button"
                className={
                  options.variant === "danger"
                    ? "btn btn-danger"
                    : "btn btn-primary"
                }
                onClick={handleConfirm}
              >
                {options.confirmText}
              </button>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  )
}

export const useConfirm = () => {
  const context = useContext(ConfirmContext)

  if (!context) {
    throw new Error("useConfirm must be used inside ConfirmProvider")
  }

  return context
}