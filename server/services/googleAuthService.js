const { OAuth2Client } = require("google-auth-library")

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID)

const verifyGoogleIdToken = async (idToken) => {
  if (!process.env.GOOGLE_CLIENT_ID) {
    throw new Error("GOOGLE_CLIENT_ID is not configured")
  }

  if (!idToken) {
    throw new Error("Google ID token is required")
  }

  const ticket = await client.verifyIdToken({
    idToken,
    audience: process.env.GOOGLE_CLIENT_ID,
  })

  const payload = ticket.getPayload()

  if (!payload) {
    throw new Error("Invalid Google token payload")
  }

  if (!payload.email) {
    throw new Error("Google account email is missing")
  }

  if (!payload.email_verified) {
    throw new Error("Google account email is not verified")
  }

  return {
    googleId: payload.sub,
    email: payload.email.toLowerCase(),
    name: payload.name || null,
    picture: payload.picture || null,
    emailVerified: Boolean(payload.email_verified),
  }
}

module.exports = {
  verifyGoogleIdToken,
}