import { Link, useNavigate } from "react-router-dom"
import { useState } from "react"
import { registerUser } from "../api/authApi"
import { useAuth } from "../context/AuthContext"

const RegisterPage = () => {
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
      const data = await registerUser(form)

      login({
        token: data.token,
        user: data.user,
      })

      navigate("/hikes")
    } catch (error) {
      setError(error.response?.data?.message || "Registration failed")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="container">
        <div className="auth-card">
          <div className="auth-head">
            <div className="badge badge-soft" style={{ marginBottom: 16 }}>
              TrailGuide AI
            </div>
            <h1>Створити акаунт</h1>
            <p>Зареєструйтеся, щоб створювати походи, керувати чек-листами та зберігати AI-рекомендації.</p>
          </div>

          {error && <div className="alert alert-error" style={{ marginBottom: 18 }}>{error}</div>}

          <form className="auth-form" onSubmit={handleSubmit}>
            <label className="form-group">
              <span className="label">Email</span>
              <input
                className="field"
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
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
                required
              />
            </label>

            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? "Створення..." : "Зареєструватися"}
            </button>
          </form>

          <div className="auth-footer">
            Уже є акаунт? <Link to="/login" style={{ color: "var(--primary)", fontWeight: 700 }}>Увійти</Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default RegisterPage