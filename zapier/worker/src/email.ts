import nodemailer from 'nodemailer';

export const SendEmail = async (to: string, body: string) => {
    console.log(to)
    console.log(body)
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_ENDPOINT,
    port: 587,
    secure: false, // upgrade later with STARTTLS
    auth: {
      user: process.env.SMTP_USERNAME,
      pass: process.env.SMTP_PASSWORD,
    },
  });

  try {
    const info = await transporter.sendMail({
      from: process.env.SMTP_USERNAME,
      to,
      subject: "Hello from AutomatriX",
      text: body,
    });

    console.log("✅ Mail sent:", info.messageId);
  } catch (error) {
    console.error("❌ Error sending mail:", error);
  }
};
