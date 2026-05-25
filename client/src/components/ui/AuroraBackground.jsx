const AuroraBackground = ({ children, className = "" }) => {
  return (
    <main className={`aurora-page ${className}`}>
      <div className="aurora-layer">
        <div className="aurora-gradient" />
      </div>

      <div className="aurora-content">
        {children}
      </div>
    </main>
  )
}

export default AuroraBackground