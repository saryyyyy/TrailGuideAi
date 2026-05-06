const express = require("express")
const router = express.Router()
const authMiddleware = require("../middleware/authMiddleware")
const locationController = require("../controllers/locationController")

router.get("/locations/search", authMiddleware, locationController.searchLocations)

module.exports = router