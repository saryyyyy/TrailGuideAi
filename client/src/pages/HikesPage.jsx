import { Link } from "react-router-dom"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { deleteHike, getMyHikes, updateHike } from "../api/hikeApi"
import HikeCard from "../components/hikes/HikeCard"
import { buildHikePayload } from "../utils/hikePayload"

import { useToast } from "../context/ToastContext"
import { useConfirm } from "../context/ConfirmContext"

const HikesPage = () => {
  const queryClient = useQueryClient()


  const toast = useToast()
  const confirm = useConfirm()

  const {
    data,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["hikes"],
    queryFn: getMyHikes,
  })

  const hikes = data?.hikes || []

const deleteMutation = useMutation({
  mutationFn: deleteHike,
  onSuccess: () => {
    queryClient.invalidateQueries({
      queryKey: ["hikes"],
    })

    toast.success("Похід видалено")
  },
  onError: (error) => {
    toast.error(
      error?.response?.data?.message || "Не вдалося видалити похід"
    )
  },
})

const statusMutation = useMutation({
  mutationFn: ({ hike, status }) => {
    return updateHike(
      hike.id,
      buildHikePayload(hike, {
        status,
      })
    )
  },
  onSuccess: (_, variables) => {
    queryClient.invalidateQueries({
      queryKey: ["hikes"],
    })

    queryClient.invalidateQueries({
      queryKey: ["hike", variables.hike.id],
    })

    queryClient.invalidateQueries({
      queryKey: ["checklist", variables.hike.id],
    })

    queryClient.invalidateQueries({
      queryKey: ["ai-recommendation", variables.hike.id],
    })

    toast.success("Стан походу оновлено")
  },
  onError: (error) => {
    toast.error(
      error?.response?.data?.message || "Не вдалося оновити стан походу"
    )
  },
})

const handleDelete = async (id) => {
  const confirmed = await confirm({
    title: "Видалити похід?",
    message:
      "Похід буде приховано зі списку. Цю дію потрібно підтвердити.",
    confirmText: "Видалити",
    cancelText: "Скасувати",
    variant: "danger",
  })

  if (!confirmed) return

  deleteMutation.mutate(id)
}

  const handleStatusChange = (hike, status) => {
    if (hike.status === status) return

    statusMutation.mutate({
      hike,
      status,
    })
  }

  const totalHikes = hikes.length

  const highRiskCount = hikes.filter((hike) => {
    const analysis = hike.HikeAnalysis || hike.analysis
    return analysis?.riskLevel === "high"
  }).length

  const activeHikesCount = hikes.filter((hike) => {
    return hike.status === "preparing" || hike.status === "started"
  }).length

  const finishedHikesCount = hikes.filter((hike) => {
    return hike.status === "finished"
  }).length

  return (
    <div className="screen">
      <div className="screen-header">
        <div className="screen-title">
          <h1>Мої походи</h1>
          <p>
            Створюйте маршрути, переглядайте оцінку складності, ризику, погоди
            та переходьте до чек-листа підготовки.
          </p>
        </div>

        <Link to="/hikes/new" className="btn btn-primary">
          Створити похід
        </Link>
      </div>

      {deleteMutation.isError && (
        <div className="alert alert-error" style={{ marginBottom: 18 }}>
          {deleteMutation.error?.response?.data?.message ||
            "Не вдалося видалити похід"}
        </div>
      )}

      {statusMutation.isError && (
        <div className="alert alert-error" style={{ marginBottom: 18 }}>
          {statusMutation.error?.response?.data?.message ||
            "Не вдалося оновити стан походу"}
        </div>
      )}

      <div className="grid-4" style={{ marginBottom: 18 }}>
        <div className="card kpi">
          <span className="helper">Усього маршрутів</span>
          <strong>{totalHikes}</strong>
          <span className="helper">Активні походи користувача</span>
        </div>

        <div className="card kpi">
          <span className="helper">У процесі</span>
          <strong>{activeHikesCount}</strong>
          <span className="helper">Підготовка або розпочаті походи</span>
        </div>

        <div className="card kpi">
          <span className="helper">Завершені</span>
          <strong>{finishedHikesCount}</strong>
          <span className="helper">Походи з фінальним статусом</span>
        </div>

        <div className="card kpi">
          <span className="helper">Високий ризик</span>
          <strong>{highRiskCount}</strong>
          <span className="helper">Потребують уважної підготовки</span>
        </div>
      </div>

      {isLoading && (
        <div className="card soft">
          <strong>Завантаження походів...</strong>
          <p style={{ marginTop: 6 }}>
            Отримуємо список маршрутів з backend.
          </p>
        </div>
      )}

      {isError && (
        <div className="alert alert-error">
          {error?.response?.data?.message || "Не вдалося завантажити походи"}
        </div>
      )}

      {!isLoading && !isError && hikes.length === 0 && (
        <div className="card empty-state">
          <h3>Поки що немає походів</h3>

          <p style={{ marginTop: 8, marginBottom: 18 }}>
            Створіть перший маршрут, щоб отримати аналіз складності, ризику,
            погодні дані та чек-лист підготовки.
          </p>

          <Link to="/hikes/new" className="btn btn-primary">
            Створити перший похід
          </Link>
        </div>
      )}

      {!isLoading && !isError && hikes.length > 0 && (
        <div className="grid-3">
          {hikes.map((hike) => (
            <HikeCard
              key={hike.id}
              hike={hike}
              onDelete={handleDelete}
              onStatusChange={handleStatusChange}
              isStatusUpdating={statusMutation.isPending}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default HikesPage