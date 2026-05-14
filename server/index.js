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

app.use(cors())
app.use(express.json())

app.use("/api/auth", authRoutes)
app.use("/api/profile", profileRoutes)
app.use("/api", hikeRoutes)

app.use("/api", locationRoutes)

app.use("/api", checklistRoutes)

app.use("/api", aiRecommendationRoutes)



sequelize.sync(
  //{ force: true }
).then(() => {
  console.log("Database synced")
})

const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})