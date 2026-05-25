import { Link, useNavigate } from "react-router-dom"
import { useState } from "react"
import { registerUser } from "../api/authApi"
import GoogleAuthButton from "../components/auth/GoogleAuthButton"
import AuthShell from "../components/auth/AuthShell"

const RegisterPage = () => {
  const navigate = useNavigate()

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
      const data = await registerUser(form)

      navigate("/verify-email", {
        state: {
          email: data.user?.email || form.email,
        },
      })
    } catch (error) {
      setError(error.response?.data?.message || "Не вдалося створити акаунт")
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell
      title="Створіть власний центр підготовки до походів"
      description="Зберігайте маршрути, отримуйте погодний аналіз, формуйте чек-листи та використовуйте AI-рекомендації для безпечнішої підготовки."
    >
      <div className="auth-card auth-card-compact">
        <div className="auth-head">
          <div className="badge badge-soft" style={{ marginBottom: 16 }}>
            Новий акаунт
          </div>

          <h1>Почнімо планування</h1>

          <p>
            Зареєструйтеся через email або швидко продовжіть через Google.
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
              placeholder="Мінімум 6 символів"
              required
              minLength={6}
            />
          </label>

          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? "Створення..." : "Зареєструватися"}
          </button>

          <div className="auth-divider">
            <span>або</span>
          </div>

          <GoogleAuthButton />
        </form>

        <div className="auth-footer">
          Уже є акаунт?{" "}
          <Link
            to="/login"
            style={{ color: "var(--primary)", fontWeight: 800 }}
          >
            Увійти
          </Link>
        </div>
      </div>
    </AuthShell>
  )
}

export default RegisterPage