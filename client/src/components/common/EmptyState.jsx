const EmptyState = ({
  title = "Немає даних",
  message = "Тут поки що нічого немає.",
  actionText,
  onAction,
}) => {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">▲</div>

      <h3>{title}</h3>

      <p>{message}</p>

      {actionText && onAction && (
        <button type="button" className="btn btn-primary" onClick={onAction}>
          {actionText}
        </button>
      )}
    </div>
  )
}

export default EmptyState