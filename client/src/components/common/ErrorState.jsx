const ErrorState = ({
  title = "Сталася помилка",
  message = "Не вдалося виконати запит. Спробуйте ще раз.",
  actionText,
  onAction,
}) => {
  return (
    <div className="state-card state-card-error">
      <div className="state-error-icon">!</div>

      <div>
        <strong>{title}</strong>
        <p>{message}</p>

        {actionText && onAction && (
          <button
            type="button"
            className="btn btn-ghost state-action"
            onClick={onAction}
          >
            {actionText}
          </button>
        )}
      </div>
    </div>
  )
}

export default ErrorState