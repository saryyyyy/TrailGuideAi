import { Toaster } from "react-hot-toast"

const AppToastProvider = () => {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 3200,
        style: {
          borderRadius: "16px",
          background: "#ffffff",
          color: "#091413",
          border: "1px solid rgba(9, 20, 19, 0.1)",
          boxShadow: "0 20px 60px rgba(9, 20, 19, 0.12)",
          fontWeight: 600,
        },
        success: {
          iconTheme: {
            primary: "#408a71",
            secondary: "#ffffff",
          },
        },
        error: {
          iconTheme: {
            primary: "#c0392b",
            secondary: "#ffffff",
          },
        },
      }}
    />
  )
}

export default AppToastProvider