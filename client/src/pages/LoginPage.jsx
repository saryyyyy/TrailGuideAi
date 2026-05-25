import { Link, useNavigate } from "react-router-dom"
import { useState } from "react"
import { loginUser } from "../api/authApi"
import { useAuth } from "../context/AuthContext"
import GoogleAuthButton from "../components/auth/GoogleAuthButton"
import AuthShell from "../components/auth/AuthShell"

const LoginPage = () => {
  const navigate = useNavigate()
  const { login } = useAuth()

  const [form, setForm] = useState({
    email: "",
    password: "",
  })

  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleChange = (event) => {
    const { name, value } = event.target

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    setError("")
    setLoading(true)

    try {
      const data = await loginUser(form)

      login({
        token: data.token,
        user: data.user,
      })

      navigate("/hikes")
    } catch (error) {
      const responseData = error.response?.data

      if (responseData?.code === "EMAIL_NOT_VERIFIED") {
        navigate("/verify-email", {
          state: {
            email: responseData.email || form.email,
          },
        })

        return
      }

      setError(responseData?.message || "Не вдалося увійти в систему")
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell
      title="Плануйте похід без хаосу"
      description="TrailGuide AI допомагає швидко створити маршрут, оцінити ризики, перевірити погоду, підготувати спорядження та отримати AI-рекомендацію перед стартом."
    >
      <div className="auth-card auth-card-compact">
        <div className="auth-head">
          <div className="badge badge-soft" style={{ marginBottom: 16 }}>
            Вхід до системи
          </div>

          <h1>Раді бачити знову</h1>

          <p>
            Увійдіть, щоб продовжити планування маршрутів і контроль підготовки.
          </p>
        </div>

        {error && (
          <div className="alert alert-error" style={{ marginBottom: 18 }}>
            {error}
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit}>
          <label className="form-group">
            <span className="label">Email</span>

            <input
              className="field"
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="you@example.com"
              required
            />
          </label>

          <label className="form-group">
            <span className="label">Пароль</span>

            <input
              className="field"
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Ваш пароль"
              required
            />
          </label>

          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? "Вхід..." : "Увійти"}
          </button>

          <div className="auth-divider">
            <span>або</span>
          </div>

          <GoogleAuthButton />
        </form>

        <div className="auth-footer">
          Немає акаунта?{" "}
          <Link
            to="/register"
            style={{ color: "var(--primary)", fontWeight: 800 }}
          >
            Зареєструватися
          </Link>
        </div>
      </div>
    </AuthShell>
  )
}

export default LoginPage