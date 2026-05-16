const nodemailer = require("nodemailer")

const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: Number(process.env.EMAIL_PORT || 587),
    secure: process.env.EMAIL_SECURE === "true",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD,
    },
  })
}

const sendVerificationEmail = async ({ to, code }) => {
  if (
    !process.env.EMAIL_HOST ||
    !process.env.EMAIL_USER ||
    !process.env.EMAIL_PASSWORD
  ) {
    console.warn("Email service is not configured. Verification code:", code)
    return
  }

  const transporter = createTransporter()

  await transporter.sendMail({
    from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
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
}

module.exports = {
  sendVerificationEmail,
}