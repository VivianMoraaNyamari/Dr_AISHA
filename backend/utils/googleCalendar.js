const { google } = require('googleapis');

const getOAuthClient = () =>
  new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );

const getAuthUrl = () => {
  const client = getOAuthClient();
  return client.generateAuthUrl({
    access_type: 'offline',
    scope: ['https://www.googleapis.com/auth/calendar'],
  });
};

const addToGoogleCalendar = async (doctor, patient, appointment) => {
  try {
    const client = getOAuthClient();
    client.setCredentials(doctor.googleCalendarToken);
    const calendar = google.calendar({ version: 'v3', auth: client });

    const start = new Date(appointment.date);
    const end = new Date(start.getTime() + appointment.duration * 60000);

    const event = await calendar.events.insert({
      calendarId: 'primary',
      resource: {
        summary: `Appointment: ${patient.name}`,
        description: `Type: ${appointment.type}\nNotes: ${appointment.notes || ''}`,
        start: { dateTime: start.toISOString() },
        end: { dateTime: end.toISOString() },
        attendees: [{ email: patient.email }],
      },
    });

    return event.data.id;
  } catch (err) {
    console.error('Google Calendar sync failed:', err.message);
    return null;
  }
};

module.exports = { getAuthUrl, getOAuthClient, addToGoogleCalendar };
