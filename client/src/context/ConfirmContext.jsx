import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react"

const ConfirmContext = createContext(null)

const defaultConfirmOptions = {
  title: "Підтвердити дію?",
  message: "Цю дію потрібно підтвердити.",
  confirmText: "Підтвердити",
  cancelText: "Скасувати",
  variant: "default",
}

export const ConfirmProvider = ({ children }) => {
  const [options, setOptions] = useState(null)
  const resolverRef = useRef(null)

  const confirm = useCallback((nextOptions = {}) => {
    setOptions({
      ...defaultConfirmOptions,
      ...nextOptions,
    })

    return new Promise((resolve) => {
      resolverRef.current = resolve
    })
  }, [])

  const closeConfirm = (result) => {
    if (resolverRef.current) {
      resolverRef.current(result)
    }

    resolverRef.current = null
    setOptions(null)
  }

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape" && options) {
        closeConfirm(false)
      }
    }

    document.addEventListener("keydown", handleKeyDown)

    return () => {
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [options])

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}

      {options && (
        <div className="confirm-backdrop" role="presentation">
          <div className="confirm-dialog" role="dialog" aria-modal="true">
            <div
              className={`confirm-icon ${
                options.variant === "danger" ? "confirm-icon-danger" : ""
              }`}
            >
              !
            </div>

            <div className="confirm-content">
              <h3>{options.title}</h3>
              <p>{options.message}</p>
            </div>

            <div className="confirm-actions">
              <button
                className="btn btn-ghost"
                type="button"
                onClick={() => closeConfirm(false)}
              >
                {options.cancelText}
              </button>

              <button
                className={`btn ${
                  options.variant === "danger" ? "btn-danger" : "btn-primary"
                }`}
                type="button"
                onClick={() => closeConfirm(true)}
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