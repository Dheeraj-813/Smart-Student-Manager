const nodemailer = require("nodemailer");

// Create SMTP transporter
const createTransporter = () => {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, EMAIL_FROM } =
    process.env;

  const port = Number(SMTP_PORT);

  if (
    !SMTP_HOST?.trim() ||
    !SMTP_USER?.trim() ||
    !SMTP_PASS ||
    !EMAIL_FROM?.trim() ||
    !Number.isInteger(port) ||
    port < 1 ||
    port > 65535
  ) {
    throw new Error("Invalid SMTP configuration.");
  }

  return nodemailer.createTransport({
    host: SMTP_HOST.trim(),
    port,
    secure: process.env.SMTP_SECURE === "true",
    auth: {
      user: SMTP_USER.trim(),
      pass: SMTP_PASS,
    },
  });
};

// Send password reset email
const sendPasswordResetEmail = async (email, resetLink) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_FROM.trim(),
      to: email,
      subject: "Smart Student Manager - Password Reset",
      text: `
Hello,

We received a request to reset your Smart Student Manager account password.

Click the link below to reset your password:

${resetLink}

This link will expire in ${process.env.RESET_TOKEN_EXPIRY_MINUTES || 15} minutes.

If you did not request this password reset, please ignore this email.

Regards,
Smart Student Manager Team
      `,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
          <h2>Smart Student Manager</h2>

          <p>Hello,</p>

          <p>
            We received a request to reset your account password.
          </p>

          <p>
            Click the button below to reset your password:
          </p>

          <a
            href="${resetLink}"
            style="
              display: inline-block;
              padding: 12px 24px;
              background-color: #2563eb;
              color: #ffffff;
              text-decoration: none;
              border-radius: 6px;
            "
          >
            Reset Password
          </a>

          <p>
            This link will expire in
            ${process.env.RESET_TOKEN_EXPIRY_MINUTES || 15} minutes.
          </p>

          <p>
            If you did not request this password reset,
            please ignore this email.
          </p>

          <p>Regards,<br />Smart Student Manager Team</p>
        </div>
      `,
    };

    const transporter = createTransporter();

    const info = await transporter.sendMail(mailOptions);

    console.log("Password reset email sent:", info.messageId);

    return info;
  } catch (error) {
    console.error("Password reset email error:", error.message);
    throw error;
  }
};

module.exports = {
  sendPasswordResetEmail,
};
