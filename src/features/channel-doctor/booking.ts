export function localDate(now = new Date()): string {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export function isBookableDate(value: string, now = new Date()): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return localDate(date) === value && value >= localDate(now);
}

interface BookingResponse {
  already_booked?: boolean;
  appointment: {
    token_label: string;
    doctor_name: string;
    appointment_date: string;
    session_start_time?: string;
    estimated_time?: string;
    estimated_wait_minutes?: number;
  };
}

/** What to tell the patient after the server answers a booking request. */
export function bookingMessage({
  already_booked,
  appointment,
}: BookingResponse): { title: string; body: string } {
  const lines = [
    `Doctor: ${appointment.doctor_name}`,
    `Date: ${appointment.appointment_date}`,
  ];
  // For an existing booking the server sends only the estimated turn.
  if (already_booked) {
    lines.push(
      `Estimated turn: ${appointment.estimated_time || 'Not provided'}`,
    );
    return {
      title: 'You already have a booking',
      body: `No new token was created. Your queue token is ${appointment.token_label}.\n\n${lines.join('\n')}`,
    };
  }
  lines.push(
    `Time: ${appointment.session_start_time || 'Not provided'}`,
    `Estimated wait: ${appointment.estimated_wait_minutes || 0} mins`,
  );
  return {
    title: 'Queue Token Confirmed! 🎉',
    body: `Your queue token is ${appointment.token_label}.\n\n${lines.join('\n')}`,
  };
}
