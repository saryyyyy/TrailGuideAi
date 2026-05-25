import AuroraBackground from "../ui/AuroraBackground"

const AuthShell = ({ children, title, description }) => {
  return (
    <AuroraBackground>
      <div className="auth-shell">
        <section className="auth-hero-panel">
          <div className="auth-logo-row">
            <div className="brand-mark auth-brand-mark">▲</div>

            <div>
              <strong>TrailGuide AI</strong>
              <span>Планування туристичних походів</span>
            </div>
          </div>

          <div className="auth-hero-copy">
            <div className="eyebrow auth-eyebrow">Smart hiking planner</div>

            <h1>{title}</h1>

            <p>{description}</p>
          </div>

          <div className="auth-feature-grid">
            <div className="auth-feature-card">
              <span>01</span>
              <strong>Аналіз маршруту</strong>
              <p>Система оцінює складність, ризики та фізичне навантаження.</p>
            </div>

            <div className="auth-feature-card">
              <span>02</span>
              <strong>Погода</strong>
              <p>Маршрут автоматично доповнюється актуальними погодними даними.</p>
            </div>

            <div className="auth-feature-card">
              <span>03</span>
              <strong>Чек-лист</strong>
              <p>Підготовка спорядження контролюється через персональний список.</p>
            </div>

            <div className="auth-feature-card">
              <span>04</span>
              <strong>AI-поради</strong>
              <p>Gemini формує коротку рекомендацію перед стартом походу.</p>
            </div>
          </div>
        </section>

        <section className="auth-form-panel">
          {children}
        </section>
      </div>
    </AuroraBackground>
  )
}

export default AuthShell