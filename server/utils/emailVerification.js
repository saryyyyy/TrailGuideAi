const crypto = require("crypto")
const bcrypt = require("bcrypt")

const generateVerificationCode = () => {
  return crypto.randomInt(100000, 999999).toString()
}

const hashVerificationCode = async (code) => {
  return bcrypt.hash(String(code), 10)
}

const compareVerificationCode = async (code, hash) => {
  if (!code || !hash) {
    return false
  }

  return bcrypt.compare(String(code).trim(), hash)
}

const getVerificationExpiresAt = () => {
  const ttlMinutes = Number(
    process.env.EMAIL_VERIFICATION_CODE_TTL_MINUTES || 15
  )

  return new Date(Date.now() + ttlMinutes * 60 * 1000)
}

module.exports = {
  generateVerificationCode,
  hashVerificationCode,
  compareVerificationCode,
  getVerificationExpiresAt,
}