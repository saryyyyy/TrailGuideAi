const bcrypt = require("bcrypt")
const jwt = require("jsonwebtoken")
const User = require("../models/user")

const { verifyGoogleIdToken } = require("../services/googleAuthService")

const {
  generateVerificationCode,
  hashVerificationCode,
  compareVerificationCode,
  getVerificationExpiresAt,
} = require("../utils/emailVerification")

const { sendVerificationEmail } = require("../services/emailService")

const createToken = (user) => {
  return jwt.sign(
    { id: user.id },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  )
}

const getPublicUser = (user) => {
  return {
    id: user.id,
    email: user.email,
    isEmailVerified: user.isEmailVerified,
    authProvider: user.authProvider,
  }
}

exports.register = async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      })
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters long",
      })
    }

    const normalizedEmail = email.trim().toLowerCase()

    const existingUser = await User.findOne({
      where: {
        email: normalizedEmail,
      },
    })

    if (existingUser) {
      return res.status(400).json({
        message: "User already exists",
      })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const verificationCode = generateVerificationCode()
    const verificationCodeHash = await hashVerificationCode(verificationCode)

    const user = await User.create({
      email: normalizedEmail,
      password: hashedPassword,
      isEmailVerified: false,
      emailVerificationCodeHash: verificationCodeHash,
      emailVerificationExpiresAt: getVerificationExpiresAt(),
      googleId: null,
      authProvider: "local",
    })

    try {
      await sendVerificationEmail({
        to: user.email,
        code: verificationCode,
      })
    } catch (emailError) {
      await user.destroy()

      console.error("Failed to send verification email:", {
        message: emailError.message,
        code: emailError.code,
        response: emailError.response,
        responseCode: emailError.responseCode,
      })

      return res.status(500).json({
        message: "Verification email couldn't be sent. Please try again later.",
      })
    }

    return res.status(201).json({
      message: "User has been created. Please verify your email.",
      user: getPublicUser(user),
    })
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    })
  }
}

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      })
    }

    const normalizedEmail = email.trim().toLowerCase()

    const user = await User.findOne({
      where: {
        email: normalizedEmail,
      },
    })

    if (!user) {
      return res.status(400).json({
        message: "Invalid email or password",
      })
    }

    if (!user.password) {
      return res.status(400).json({
        message: "This account uses Google sign-in. Please continue with Google.",
        code: "GOOGLE_ACCOUNT",
      })
    }

    const isMatch = await bcrypt.compare(password, user.password)

    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid email or password",
      })
    }

    if (!user.isEmailVerified) {
      return res.status(403).json({
        message: "Email hasn't been verified",
        code: "EMAIL_NOT_VERIFIED",
        email: user.email,
      })
    }

    const token = createToken(user)

    return res.status(200).json({
      user: getPublicUser(user),
      token,
    })
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    })
  }
}

exports.verifyEmail = async (req, res) => {
  try {
    const { email, code } = req.body

    if (!email || !code) {
      return res.status(400).json({
        message: "Email and verification code are required",
      })
    }

    const normalizedEmail = email.trim().toLowerCase()
    const normalizedCode = String(code).trim()

    const user = await User.findOne({
      where: {
        email: normalizedEmail,
      },
    })

    if (!user) {
      return res.status(404).json({
        message: "User hasn't been found",
      })
    }

    if (user.isEmailVerified) {
      const token = createToken(user)

      return res.status(200).json({
        message: "Email has already been verified",
        user: getPublicUser(user),
        token,
      })
    }

    if (
      !user.emailVerificationExpiresAt ||
      new Date(user.emailVerificationExpiresAt).getTime() < Date.now()
    ) {
      return res.status(400).json({
        message: "Verification code has expired",
      })
    }

    const isCodeValid = await compareVerificationCode(
      normalizedCode,
      user.emailVerificationCodeHash
    )

    if (!isCodeValid) {
      return res.status(400).json({
        message: "Invalid verification code",
      })
    }

    user.isEmailVerified = true
    user.emailVerificationCodeHash = null
    user.emailVerificationExpiresAt = null

    await user.save()

    const token = createToken(user)

    return res.status(200).json({
      message: "Email has been verified",
      user: getPublicUser(user),
      token,
    })
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    })
  }
}

exports.resendVerificationCode = async (req, res) => {
  try {
    const { email } = req.body

    if (!email) {
      return res.status(400).json({
        message: "Email is required",
      })
    }

    const normalizedEmail = email.trim().toLowerCase()

    const user = await User.findOne({
      where: {
        email: normalizedEmail,
      },
    })

    if (!user) {
      return res.status(404).json({
        message: "User hasn't been found",
      })
    }

    if (user.isEmailVerified) {
      return res.status(400).json({
        message: "Email has already been verified",
      })
    }

    const verificationCode = generateVerificationCode()
    const verificationCodeHash = await hashVerificationCode(verificationCode)

    user.emailVerificationCodeHash = verificationCodeHash
    user.emailVerificationExpiresAt = getVerificationExpiresAt()

    await user.save()

    try {
      await sendVerificationEmail({
        to: user.email,
        code: verificationCode,
      })
    } catch (emailError) {
      console.error("Failed to resend verification email:", {
        message: emailError.message,
        code: emailError.code,
        response: emailError.response,
        responseCode: emailError.responseCode,
      })

      return res.status(500).json({
        message: "Verification email couldn't be sent. Please try again later.",
      })
    }

    return res.status(200).json({
      message: "Verification code has been sent",
    })
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    })
  }
}

exports.googleLogin = async (req, res) => {
  try {
    const { credential } = req.body

    if (!credential) {
      return res.status(400).json({
        message: "Google credential is required",
      })
    }

    const googleUser = await verifyGoogleIdToken(credential)

    let user = await User.findOne({
      where: {
        googleId: googleUser.googleId,
      },
    })

    if (!user) {
      user = await User.findOne({
        where: {
          email: googleUser.email,
        },
      })
    }

    if (!user) {
      user = await User.create({
        email: googleUser.email,
        password: null,
        isEmailVerified: true,
        emailVerificationCodeHash: null,
        emailVerificationExpiresAt: null,
        googleId: googleUser.googleId,
        authProvider: "google",
      })
    } else {
      let shouldSave = false

      if (!user.googleId) {
        user.googleId = googleUser.googleId
        shouldSave = true
      }

      if (!user.isEmailVerified) {
        user.isEmailVerified = true
        user.emailVerificationCodeHash = null
        user.emailVerificationExpiresAt = null
        shouldSave = true
      }

      if (user.authProvider !== "google") {
        user.authProvider = "google"
        shouldSave = true
      }

      if (shouldSave) {
        await user.save()
      }
    }

    const token = createToken(user)

    return res.status(200).json({
      user: getPublicUser(user),
      token,
    })
  } catch (error) {
    return res.status(401).json({
      message: error.message || "Google authentication failed",
    })
  }
}