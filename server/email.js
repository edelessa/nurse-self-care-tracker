import nodemailer from 'nodemailer'

let transporter = null

function getTransporter() {
  if (transporter) return transporter
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env
  if (SMTP_HOST && SMTP_USER && SMTP_PASS) {
    transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT || 587),
      secure: SMTP_PORT === '465',
      auth: { user: SMTP_USER, pass: SMTP_PASS },
    })
  } else {
    transporter = nodemailer.createTransport({ jsonTransport: true })
  }
  return transporter
}

export async function sendMail({ to, subject, text, html }) {
  const from = process.env.EMAIL_FROM || 'Nurse Self-Care <noreply@localhost>'
  const info = await getTransporter().sendMail({ from, to, subject, text, html })
  if (!process.env.SMTP_HOST) {
    console.log('\n--- Email (dev mode) ---\n' + text + '\n---\n')
  }
  return info
}

export function registrationEmail({ username, email, password, appUrl }) {
  const subject = 'Welcome to Nurse Self-Care — your login details'
  const text = [
    'Welcome to Nurse Self-Care.',
    '',
    'Your account has been created. Here are your login details:',
    '',
    `Username: ${username}`,
    `Email:    ${email}`,
    `Password: ${password}`,
    '',
    `Sign in at: ${appUrl}`,
    '',
    'You carry everyone. This is for you.',
  ].join('\n')
  return { subject, text, html: text.replace(/\n/g, '<br>') }
}

export function loginEmail({ username, email, appUrl }) {
  const subject = 'Nurse Self-Care — sign-in notification'
  const text = [
    `Hi ${username},`,
    '',
    'You just signed in to Nurse Self-Care.',
    '',
    `Account email: ${email}`,
    `App: ${appUrl}`,
  ].join('\n')
  return { subject, text, html: text.replace(/\n/g, '<br>') }
}
