const ProfilePage = () => {
  return (
    <div className="screen">
      <div className="screen-header">
        <div className="screen-title">
          <h1>Профіль</h1>
          <p>Інформація про користувача та налаштування сесії.</p>
        </div>
        <div className="badge badge-soft">Активний профіль</div>
      </div>

      <div className="grid-2">
        <div className="card">
          <h3>Обліковий запис</h3>
          <p>Тут пізніше можна буде додати деталі профілю, налаштування та історію активності.</p>
        </div>

        <div className="card soft">
          <h3>Система</h3>
          <p>TrailGuide AI використовує маршрути, погодні дані, аналіз ризику та AI-рекомендації для підготовки походів.</p>
        </div>
      </div>
    </div>
  )
}

export default ProfilePage