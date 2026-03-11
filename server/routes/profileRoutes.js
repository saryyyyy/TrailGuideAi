const express = require("express")
const router = express.Router()
const authMiddleware = require("../middleware/authMiddleware")

router.get("/", authMiddleware, (req, res) => {
  res.json({
    id: req.user.id,
    email: req.user.email,
    message: "This is a protected profile route"
  })
})

module.exports = router