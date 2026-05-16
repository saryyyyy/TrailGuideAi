import { Link, useNavigate } from "react-router-dom"
import { useState } from "react"
import HikeForm from "../components/hikes/HikeForm"
import { createHike } from "../api/hikeApi"

import { useToast } from "../context/ToastContext"

const CreateHikePage = () => {
  const navigate = useNavigate()
  const [serverError, setServerError] = useState("")
  const [loading, setLoading] = useState(false)

  const toast = useToast()

  const handleCreateHike = async (payload) => {
    setServerError("")
    setLoading(true)

    try {
      const data = await createHike(payload)

      const createdHike = data.hike

      toast.success("Похід створено")

      navigate(`/hikes/${createdHike.id}`)
    } catch (error) {
      const message =
        error.response?.data?.message || "Не вдалося створити похід"

        setServerError(message)
        toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="screen">
      <div className="screen-header">
        <div className="screen-title">
          <h1>Новий похід</h1>
          <p>
            Заповніть основні параметри маршруту. Після створення система автоматично
            виконає пошук локації, отримає погоду, розрахує складність, ризик і сформує чек-лист.
          </p>
        </div>

        <Link to="/hikes" className="btn btn-ghost">
        ← До походів
        </Link>
      </div>

      {serverError && (
        <div className="alert alert-error" style={{ marginBottom: 18 }}>
          {serverError}
        </div>
      )}

      {loading && (
        <div className="card soft" style={{ marginBottom: 18 }}>
          <strong>Створення походу...</strong>
          <p style={{ marginTop: 6 }}>
            Система перевіряє локацію, отримує погодні дані та формує аналіз маршруту.
          </p>
        </div>
      )}

      <HikeForm
        onSubmit={handleCreateHike}
        submitText={loading ? "Створення..." : "Створити похід"}
      />
    </div>
  )
}

export default CreateHikePage