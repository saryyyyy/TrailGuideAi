require("dotenv").config()

const express = require("express")
const cors = require("cors")

const { sequelize } = require("./models")

const authRoutes = require("./routes/authRoutes")
const profileRoutes = require("./routes/profileRoutes")
const hikeRoutes = require("./routes/hikeRoutes")
const locationRoutes = require("./routes/locationRoutes")
const checklistRoutes = require("./routes/checklistRoutes")
const aiRecommendationRoutes = require("./routes/aiRecommendationRoutes")

const app = express()

const allowedOrigins = [
  "http://localhost:5173",
  process.env.CLIENT_URL,
]
  .filter(Boolean)
  .flatMap((origin) => origin.split(","))
  .map((origin) => origin.trim())

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true)
      }

      return callback(new Error("Not allowed by CORS"))
    },
    credentials: true,
  })
)

app.use(express.json())

app.use((req, res, next) => {
  console.log(`[REQUEST] ${req.method} ${req.originalUrl}`)
  next()
})

app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    service: "TrailGuide AI API",
    environment: process.env.NODE_ENV || "development",
  })
})

app.use("/api/auth", authRoutes)
app.use("/api/profile", profileRoutes)
app.use("/api", hikeRoutes)
app.use("/api", locationRoutes)
app.use("/api", checklistRoutes)
app.use("/api", aiRecommendationRoutes)


const PORT = process.env.PORT || 5000

sequelize
  .sync({
    force: true
  })
  .then(() => {
    console.log("Database synced")

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`)
    })
  })
  .catch((error) => {
    console.error("Failed to start server:", error)
    process.exit(1)
  })