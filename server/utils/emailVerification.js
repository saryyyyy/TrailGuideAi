const crypto = require("crypto")

const generateVerificationCode = () => {
  return crypto.randomInt(100000, 999999).toString()
}

const getVerificationExpiresAt = () => {
  const ttlMinutes = Number(
    process.env.EMAIL_VERIFICATION_CODE_TTL_MINUTES || 15
  )

  return new Date(Date.now() + ttlMinutes * 60 * 1000)
}

module.exports = {
  generateVerificationCode,
  getVerificationExpiresAt,
}