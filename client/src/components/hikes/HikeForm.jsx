import { useEffect, useState } from "react"
import LocationSearchInput from "./LocationSearchInput"

const initialForm = {
  title: "",
  location: "",
  hikeStartDate: "",
  hikeEndDate: "",
  distanceKm: "",
  elevationGainM: "",
  durationHours: "",
  experienceLevel: "beginner",
  status: "preparing",
}

const HikeForm = ({
  initialValues = initialForm,
  onSubmit,
  submitText = "Зберегти",
  showStatus = false,
}) => {
  const [form, setForm] = useState({
    ...initialForm,
    ...initialValues,
  })

  const [selectedLocation, setSelectedLocation] = useState(null)
  const [error, setError] = useState("")

  useEffect(() => {
    setForm({
      ...initialForm,
      ...initialValues,
    })
  }, [initialValues])

  const isEditMode = Boolean(initialValues?.id)

  const handleChange = (event) => {
    const { name, value } = event.target

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const validate = () => {
    if (!form.title.trim()) return "Вкажіть назву походу"
    if (!form.location.trim()) return "Вкажіть локацію"

    if (!selectedLocation && !isEditMode) {
      return "Оберіть локацію зі списку пошуку"
    }

    if (!form.hikeStartDate) return "Вкажіть дату початку походу"
    if (!form.hikeEndDate) return "Вкажіть дату завершення походу"

    if (Number(form.distanceKm) <= 0) {
      return "Дистанція має бути більшою за 0"
    }

    if (Number(form.elevationGainM) < 0) {
      return "Набір висоти не може бути від’ємним"
    }

    if (Number(form.durationHours) <= 0) {
      return "Тривалість має бути більшою за 0"
    }

    if (new Date(form.hikeEndDate) < new Date(form.hikeStartDate)) {
      return "Дата завершення не може бути раніше дати початку"
    }

    return ""
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    const validationError = validate()

    if (validationError) {
      setError(validationError)
      return
    }

    setError("")

    const payload = {
      title: form.title.trim(),
      location: form.location.trim(),
      hikeStartDate: form.hikeStartDate,
      hikeEndDate: form.hikeEndDate,
      distanceKm: Number(form.distanceKm),
      elevationGainM: Number(form.elevationGainM),
      durationHours: Number(form.durationHours),
      experienceLevel: form.experienceLevel,
    }

    if (showStatus) {
      payload.status = form.status
    }

    await onSubmit(payload)
  }

  const handleReset = () => {
    setForm({
      ...initialForm,
      ...initialValues,
    })
    setSelectedLocation(null)
    setError("")
  }

  return (
    <form onSubmit={handleSubmit}>
      {error && (
        <div className="alert alert-error" style={{ marginBottom: 18 }}>
          {error}
        </div>
      )}

      <div className="grid-2">
        <div className="card soft">
          <h3>Параметри маршруту</h3>

          <div className="form-grid" style={{ marginTop: 18 }}>
            <label className="form-group">
              <span className="label">Назва походу</span>
              <input
                className="field"
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="Наприклад: Похід у Карпати"
              />
            </label>

            <label className="form-group">
              <span className="label">Локація</span>

              <LocationSearchInput
                value={form.location}
                onChange={(value) => {
                  setForm((prev) => ({
                    ...prev,
                    location: value,
                  }))
                }}
                onSelect={(location) => {
                  setSelectedLocation(location)
                }}
              />

              <span className="hint">
                Почніть вводити назву та оберіть локацію зі списку.
              </span>
            </label>

            <label className="form-group">
              <span className="label">Дата початку</span>
              <input
                className="field"
                type="date"
                name="hikeStartDate"
                value={form.hikeStartDate}
                onChange={handleChange}
              />
            </label>

            <label className="form-group">
              <span className="label">Дата завершення</span>
              <input
                className="field"
                type="date"
                name="hikeEndDate"
                value={form.hikeEndDate}
                onChange={handleChange}
              />
            </label>
          </div>
        </div>

        <div className="card">
          <h3>Фізичне навантаження</h3>

          <div className="form-grid" style={{ marginTop: 18 }}>
            <label className="form-group">
              <span className="label">Дистанція, км</span>
              <input
                className="field"
                type="number"
                step="0.1"
                min="0"
                name="distanceKm"
                value={form.distanceKm}
                onChange={handleChange}
                placeholder="12"
              />
            </label>

            <label className="form-group">
              <span className="label">Набір висоти, м</span>
              <input
                className="field"
                type="number"
                step="1"
                min="0"
                name="elevationGainM"
                value={form.elevationGainM}
                onChange={handleChange}
                placeholder="600"
              />
            </label>

            <label className="form-group">
              <span className="label">Тривалість, год</span>
              <input
                className="field"
                type="number"
                step="0.5"
                min="0"
                name="durationHours"
                value={form.durationHours}
                onChange={handleChange}
                placeholder="6"
              />
            </label>

            <label className="form-group">
              <span className="label">Рівень підготовки</span>
              <select
                className="select"
                name="experienceLevel"
                value={form.experienceLevel}
                onChange={handleChange}
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </label>

            {showStatus && (
              <label className="form-group">
                <span className="label">Стан походу</span>
                <select
                  className="select"
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                >
                  <option value="preparing">Підготовка</option>
                  <option value="started">Розпочато</option>
                  <option value="finished">Завершено</option>
                </select>
              </label>
            )}
          </div>

          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 22 }}>
            <button className="btn btn-primary" type="submit">
              {submitText}
            </button>

            <button className="btn btn-ghost" type="button" onClick={handleReset}>
              Скинути зміни
            </button>
          </div>
        </div>
      </div>
    </form>
  )
}

export default HikeForm