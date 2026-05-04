const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
});

const sendEmail = ({ to, subject, html }) =>
  transporter.sendMail({ from: `"Dr. Aisha Clinic" <${process.env.EMAIL_USER}>`, to, subject, html });

const confirmationEmail = (patient, doctor, appointment) =>
  sendEmail({
    to: patient.email,
    subject: 'Appointment Confirmed - Dr. Aisha Clinic',
    html: `
      <h2>Appointment Confirmed</h2>
      <p>Dear ${patient.name},</p>
      <p>Your appointment with <strong>Dr. ${doctor.user.name}</strong> has been confirmed.</p>
      <p><strong>Date:</strong> ${new Date(appointment.date).toLocaleString()}</p>
      <p><strong>Type:</strong> ${appointment.type}</p>
      <p>Please arrive 10 minutes early. Reply to this email if you need to reschedule.</p>
    `,
  });

const reminderEmail = (patient, doctor, appointment) =>
  sendEmail({
    to: patient.email,
    subject: 'Appointment Reminder - Tomorrow',
    html: `
      <h2>Appointment Reminder</h2>
      <p>Dear ${patient.name},</p>
      <p>This is a reminder for your appointment with <strong>Dr. ${doctor.user.name}</strong> tomorrow.</p>
      <p><strong>Date:</strong> ${new Date(appointment.date).toLocaleString()}</p>
    `,
  });

module.exports = { sendEmail, confirmationEmail, reminderEmail };
