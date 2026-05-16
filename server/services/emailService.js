const { Resend } = require("resend")

const getResendClient = () => {
  if (!process.env.RESEND_API_KEY) {
    throw new Error("RESEND_API_KEY is not configured")
  }

  return new Resend(process.env.RESEND_API_KEY)
}

const sendVerificationEmail = async ({ to, code }) => {
  const resend = getResendClient()

  const result = await resend.emails.send({
    from: process.env.EMAIL_FROM || "TrailGuide AI <onboarding@resend.dev>",
    to,
    subject: "Підтвердження email у TrailGuide AI",
    text: `Ваш код підтвердження TrailGuide AI: ${code}. Код дійсний протягом 15 хвилин.`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px;">
        <div style="padding: 24px; border-radius: 18px; background: #f4fbf7; border: 1px solid #d9eee4;">
          <h1 style="margin: 0 0 12px; color: #091413;">TrailGuide AI</h1>
          <p style="margin: 0 0 18px; color: #4d6760;">
            Використайте цей код для підтвердження email:
          </p>
          <div style="font-size: 32px; font-weight: 800; letter-spacing: 6px; color: #285a48; margin-bottom: 18px;">
            ${code}
          </div>
          <p style="margin: 0; color: #4d6760;">
            Код дійсний протягом 15 хвилин. Якщо ви не створювали акаунт у TrailGuide AI, просто проігноруйте цей лист.
          </p>
        </div>
      </div>
    `,
  })

  if (result.error) {
    throw new Error(result.error.message)
  }

  console.log("Verification email sent:", {
    id: result.data?.id,
    to,
  })

  return result.data
}

module.exports = {
  sendVerificationEmail,
}