import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  createChecklistItem,
  deleteChecklistItem,
  getChecklistByHikeId,
  updateChecklistItem,
} from "../../api/checklistApi"
import {
  categoryBadgeClasses,
  categoryLabels,
  sortChecklistItems,
  translateChecklistReason,
  translateChecklistTitle,
} from "../../utils/checklistFormat"

import { useToast } from "../../context/ToastContext"
import { useConfirm } from "../../context/ConfirmContext"

const initialNewItem = {
  title: "",
  reason: "",
  category: "custom",
  isRequired: true,
}

const ChecklistSection = ({ hikeId }) => {
  const queryClient = useQueryClient()

  const toast = useToast()
  const confirm = useConfirm()

  const [newItem, setNewItem] = useState(initialNewItem)
  const [editingItemId, setEditingItemId] = useState(null)
  const [editItem, setEditItem] = useState(initialNewItem)

  const {
    data,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["checklist", hikeId],
    queryFn: () => getChecklistByHikeId(hikeId),
    enabled: Boolean(hikeId),
  })

  const checklist = data?.checklist || data?.items || data?.checklistItems || []
  const sortedChecklist = sortChecklistItems(checklist)

  const completedCount = checklist.filter((item) => item.isCompleted).length
  const totalCount = checklist.length
  const progress =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0

  const invalidateChecklist = () => {
    queryClient.invalidateQueries({
      queryKey: ["checklist", hikeId],
    })
  }

  const createMutation = useMutation({
  mutationFn: (payload) => createChecklistItem(hikeId, payload),
  onSuccess: () => {
    setNewItem(initialNewItem)
    invalidateChecklist()
    toast.success("Пункт додано до чек-листа")
  },
  onError: (error) => {
    toast.error(
      error?.response?.data?.message || "Не вдалося додати пункт"
    )
  },
})

const updateMutation = useMutation({
  mutationFn: ({ itemId, payload, action }) =>
    updateChecklistItem(itemId, payload),
  onSuccess: (_, variables) => {
    setEditingItemId(null)
    setEditItem(initialNewItem)
    invalidateChecklist()

    if (variables?.action === "edit") {
      toast.success("Пункт чек-листа оновлено")
    }
  },
  onError: (error) => {
    toast.error(
      error?.response?.data?.message || "Не вдалося оновити пункт"
    )
  },
})

const deleteMutation = useMutation({
  mutationFn: deleteChecklistItem,
  onSuccess: () => {
    invalidateChecklist()
    toast.success("Пункт видалено з чек-листа")
  },
  onError: (error) => {
    toast.error(
      error?.response?.data?.message || "Не вдалося видалити пункт"
    )
  },
})

  const handleNewItemChange = (event) => {
    const { name, value, type, checked } = event.target

    setNewItem((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }))
  }

  const handleEditItemChange = (event) => {
    const { name, value, type, checked } = event.target

    setEditItem((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }))
  }

  const handleCreate = (event) => {
    event.preventDefault()

    const title = newItem.title.trim()

    if (!title) return

    createMutation.mutate({
      title,
      reason: newItem.reason.trim() || null,
      category: newItem.category,
      isRequired: newItem.isRequired,
    })
  }

const handleToggleCompleted = (item) => {
  updateMutation.mutate({
    itemId: item.id,
    action: "toggle",
    payload: {
      isCompleted: !item.isCompleted,
    },
  })
}

  const handleStartEdit = (item) => {
    setEditingItemId(item.id)
    setEditItem({
      title: item.title,
      reason: item.reason || "",
      category: item.category || "custom",
      isRequired: Boolean(item.isRequired),
    })
  }

  const handleCancelEdit = () => {
    setEditingItemId(null)
    setEditItem(initialNewItem)
  }

const handleSaveEdit = (item) => {
  const title = editItem.title.trim()

  if (!title) return

  updateMutation.mutate({
    itemId: item.id,
    action: "edit",
    payload: {
      title,
      reason: editItem.reason.trim() || null,
      category: editItem.category,
      isRequired: editItem.isRequired,
    },
  })
}

const handleDelete = async (itemId) => {
  const confirmed = await confirm({
    title: "Видалити пункт?",
    message:
      "Цей пункт буде видалено з чек-листа. Дію потрібно підтвердити.",
    confirmText: "Видалити",
    cancelText: "Скасувати",
    variant: "danger",
  })

  if (!confirmed) return

  deleteMutation.mutate(itemId)
}

  const hasMutationError =
    createMutation.isError || updateMutation.isError || deleteMutation.isError

  return (
    <section className="screen" id="checklist">
      <div className="screen-header">
        <div className="screen-title">
          <h2>Чек-лист підготовки</h2>
          <p>
            Відмічайте виконані пункти, додавайте власні задачі та контролюйте
            готовність до походу.
          </p>
        </div>

        <span className="badge badge-soft">
          {completedCount} з {totalCount} виконано
        </span>
      </div>

      <div className="checklist-layout">
        <div className="card">
          <h3>Підготовка до старту</h3>

          <div className="checklist-progress-block">
            <div className="checklist-progress-head">
              <span className="helper">Прогрес підготовки</span>
              <strong>{progress}%</strong>
            </div>

            <div className="progress">
              <span style={{ width: `${progress}%` }} />
            </div>
          </div>

          {isLoading && (
            <div className="card soft">
              <strong>Завантаження чек-листа...</strong>
              <p style={{ marginTop: 6 }}>
                Отримуємо список системних і власних пунктів підготовки.
              </p>
            </div>
          )}

          {isError && (
            <div className="alert alert-error">
              {error?.response?.data?.message ||
                "Не вдалося завантажити чек-лист"}
            </div>
          )}

          {!isLoading && !isError && checklist.length === 0 && (
            <div className="card soft">
              <strong>Чек-лист поки що порожній</strong>
              <p style={{ marginTop: 6 }}>
                Додайте власний пункт або оновіть похід, щоб система сформувала
                рекомендований список підготовки.
              </p>
            </div>
          )}

          {!isLoading && !isError && checklist.length > 0 && (
            <ul className="checklist-list">
              {sortedChecklist.map((item) => {
                const categoryClass =
                  categoryBadgeClasses[item.category] || "category-custom"

                const isEditing = editingItemId === item.id

                return (
                  <li
                    className={`checklist-item ${
                      item.isCompleted ? "checklist-item-completed" : ""
                    }`}
                    key={item.id}
                  >
                    <button
                      type="button"
                      className={`check ${item.isCompleted ? "active" : ""}`}
                      onClick={() => handleToggleCompleted(item)}
                      disabled={updateMutation.isPending}
                      aria-label={
                        item.isCompleted
                          ? "Позначити як невиконаний"
                          : "Позначити як виконаний"
                      }
                    />

                    <div className="checklist-content">
                      {!isEditing && (
                        <>
                          <div className="checklist-title-row">
                            <div>
                              <strong
                                className={
                                  item.isCompleted ? "completed-text" : ""
                                }
                              >
                                {translateChecklistTitle(item.title)}
                              </strong>

                              {item.reason && (
                                <p>{translateChecklistReason(item.reason)}</p>
                              )}
                            </div>

                            <span className={`category-badge ${categoryClass}`}>
                              {categoryLabels[item.category] || item.category}
                            </span>
                          </div>

                          <div className="meta" style={{ marginTop: 10 }}>
                            <span>
                              {item.source === "system"
                                ? "Системний"
                                : "Власний"}
                            </span>

                            <span>
                              {item.isRequired ? "Обов’язковий" : "Опційний"}
                            </span>

                            {item.isCompleted && <span>Виконано</span>}
                          </div>
                        </>
                      )}

                      {isEditing && (
                        <div className="checklist-edit-form">
                          <label className="form-group">
                            <span className="label">Назва пункту</span>
                            <input
                              className="field"
                              name="title"
                              value={editItem.title}
                              onChange={handleEditItemChange}
                            />
                          </label>

                          <label className="form-group">
                            <span className="label">Категорія</span>
                            <select
                              className="select"
                              name="category"
                              value={editItem.category}
                              onChange={handleEditItemChange}
                            >
                              <option value="custom">Власне</option>
                              <option value="basic">Базове</option>
                              <option value="weather">Погода</option>
                              <option value="safety">Безпека</option>
                              <option value="navigation">Навігація</option>
                              <option value="food">Їжа</option>
                              <option value="clothing">Одяг</option>
                            </select>
                          </label>

                          <label className="form-group">
                            <span className="label">Причина / коментар</span>
                            <textarea
                              className="textarea"
                              name="reason"
                              value={editItem.reason}
                              onChange={handleEditItemChange}
                            />
                          </label>

                          <label className="checkbox-row">
                            <input
                              type="checkbox"
                              name="isRequired"
                              checked={editItem.isRequired}
                              onChange={handleEditItemChange}
                            />
                            <span>Обов’язковий пункт</span>
                          </label>

                          <div className="checklist-edit-actions">
                            <button
                              type="button"
                              className="btn btn-primary"
                              onClick={() => handleSaveEdit(item)}
                              disabled={
                                updateMutation.isPending ||
                                !editItem.title.trim()
                              }
                            >
                              {updateMutation.isPending
                                ? "Збереження..."
                                : "Зберегти"}
                            </button>

                            <button
                              type="button"
                              className="btn btn-ghost"
                              onClick={handleCancelEdit}
                            >
                              Скасувати
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {item.source === "user" && !isEditing && (
                      <div className="checklist-actions">
                        <button
                          type="button"
                          className="btn btn-ghost checklist-delete-btn"
                          onClick={() => handleStartEdit(item)}
                        >
                          Редагувати
                        </button>

                        <button
                          type="button"
                          className="btn btn-ghost checklist-delete-btn"
                          onClick={() => handleDelete(item.id)}
                          disabled={deleteMutation.isPending}
                        >
                          Видалити
                        </button>
                      </div>
                    )}
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        <div className="card soft checklist-add-card">
          <div className="checklist-add-header">
            <div>
              <h3>Додати власний пункт</h3>
              <p>
                Створіть додаткову задачу для підготовки до конкретного походу.
              </p>
            </div>

            <span className="badge badge-soft">Власний пункт</span>
          </div>

          <form onSubmit={handleCreate} className="checklist-add-form">
            <label className="form-group">
              <span className="label">Назва пункту</span>
              <input
                className="field"
                name="title"
                value={newItem.title}
                onChange={handleNewItemChange}
                placeholder="Наприклад: взяти рукавички"
              />
            </label>

            <label className="form-group">
              <span className="label">Категорія</span>
              <select
                className="select"
                name="category"
                value={newItem.category}
                onChange={handleNewItemChange}
              >
                <option value="custom">Власне</option>
                <option value="basic">Базове</option>
                <option value="weather">Погода</option>
                <option value="safety">Безпека</option>
                <option value="navigation">Навігація</option>
                <option value="food">Їжа</option>
                <option value="clothing">Одяг</option>
              </select>
            </label>

            <label className="form-group checklist-comment-field">
              <span className="label">Причина / коментар</span>
              <textarea
                className="textarea"
                name="reason"
                value={newItem.reason}
                onChange={handleNewItemChange}
                placeholder="Коротка нотатка для себе"
              />
            </label>

            <label className="checkbox-row checklist-required-field">
              <input
                type="checkbox"
                name="isRequired"
                checked={newItem.isRequired}
                onChange={handleNewItemChange}
              />

              <span>Позначити як обов’язковий пункт</span>
            </label>

            <button
              className="btn btn-primary checklist-add-button"
              type="submit"
              disabled={createMutation.isPending || !newItem.title.trim()}
            >
              {createMutation.isPending
                ? "Додавання..."
                : "Додати до чек-листа"}
            </button>
          </form>
        </div>
      </div>
    </section>
  )
}

export default ChecklistSection