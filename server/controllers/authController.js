const bcrypt = require("bcrypt")
const jwt = require("jsonwebtoken")
const User = require("../models/user")

exports.register = async (req, res) => {

  try {

    const { email, password } = req.body

    const existingUser = await User.findOne({ where: { email } })

    if (existingUser) {
      return res.status(400).json({ message: "User already exists" })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const user = await User.create({
      email,
      password: hashedPassword,
    })

    const token = jwt.sign(
      { id: user.id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    )

    res.status(201).json({
      user: {
        id: user.id,
        email: user.email
      },
      token
    })

  } catch (error) {

    res.status(500).json({ message: error.message })

  }

}

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body
    console.log(email)
    const user = await User.findOne({ where: { email } })
    console.log("user: "+ user)
    if (!user) {
      return res.status(400).json({ message: "Invalid email or password" })
    }

    const isMatch = await bcrypt.compare(password, user.password)
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password" })
    }

    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: "7d" })

    res.json({
      user: {
        id: user.id,
        email: user.email
      },
      token
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}