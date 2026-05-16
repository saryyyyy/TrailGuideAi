import { Link, useNavigate, useParams } from "react-router-dom"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useState } from "react"
import { getHikeById, updateHike } from "../api/hikeApi"
import HikeForm from "../components/hikes/HikeForm"

import { useToast } from "../context/ToastContext"

const EditHikePage = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const toast = useToast()

  const [serverError, setServerError] = useState("")
  const [loading, setLoading] = useState(false)

  const {
    data,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["hike", id],
    queryFn: () => getHikeById(id),
    enabled: Boolean(id),
  })

  const hike = data?.hike

  const handleUpdateHike = async (payload) => {
    setServerError("")
    setLoading(true)

    try {
      const data = await updateHike(id, payload)
      const updatedHike = data.hike

      queryClient.invalidateQueries({ queryKey: ["hikes"] })
      queryClient.invalidateQueries({ queryKey: ["hike", id] })
      queryClient.invalidateQueries({ queryKey: ["checklist", id] })
      queryClient.invalidateQueries({ queryKey: ["ai-recommendation", id] })

      toast.success("Похід оновлено")

      navigate(`/hikes/${updatedHike.id}`)

    } catch (error) {
        const message =
        error.response?.data?.message || "Не вдалося оновити похід"

        setServerError(message)
        toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  if (isLoading) {
    return (
      <div className="screen">
        <div className="card soft">
          <strong>Завантаження походу...</strong>
          <p style={{ marginTop: 6 }}>
            Отримуємо дані маршруту для редагування.
          </p>
        </div>
      </div>
    )
  }

  if (isError || !hike) {
    return (
      <div className="screen">
        <div className="alert alert-error">
          {error?.response?.data?.message || "Не вдалося завантажити похід"}
        </div>

        <Link to="/hikes" className="btn btn-ghost" style={{ marginTop: 18 }}>
          ← До походів
        </Link>
      </div>
    )
  }

  return (
    <div className="screen">
      <div className="screen-header">
        <div className="screen-title">
          <h1>Редагувати похід</h1>
          <p>
            Змініть параметри маршруту. Після оновлення система перерахує
            погодні дані, складність, ризики та системний чек-лист.
          </p>
        </div>

        <Link to={`/hikes/${id}`} className="btn btn-ghost">
          ← До деталей
        </Link>
      </div>

      {serverError && (
        <div className="alert alert-error" style={{ marginBottom: 18 }}>
          {serverError}
        </div>
      )}

      {loading && (
        <div className="card soft" style={{ marginBottom: 18 }}>
          <strong>Оновлення походу...</strong>
          <p style={{ marginTop: 6 }}>
            Система оновлює маршрут і пов’язані результати аналізу.
          </p>
        </div>
      )}

      <HikeForm
        initialValues={hike}
        onSubmit={handleUpdateHike}
        submitText={loading ? "Оновлення..." : "Оновити похід"}
        showStatus
      />
    </div>
  )
}

export default EditHikePage