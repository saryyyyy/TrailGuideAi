const LoadingState = ({
  title = "Завантаження...",
  message = "Будь ласка, зачекайте. Дані отримуються з сервера.",
}) => {
  return (
    <div className="state-card">
      <div className="state-loader" />

      <div>
        <strong>{title}</strong>
        <p>{message}</p>
      </div>
    </div>
  )
}

export default LoadingState