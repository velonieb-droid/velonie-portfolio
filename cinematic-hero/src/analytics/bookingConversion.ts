/**
 * Booking conversion: one `generate_lead` per booking Cal.com reports as created.
 *
 * Contract (https://cal.com/help/embedding/embed-events): `bookingSuccessfulV2` fires when "a fresh booking
 * is successfully done. It might not be confirmed", so a booking awaiting the organizer's approval counts as
 * a lead and `booking_status` tells the two apart. Reschedules and dry runs are separate events, not tracked.
 *
 * The payload also carries the booking title (which can contain the visitor's name) and the meeting link. Only the
 * four parameters below are ever sent. The booking uid stays in memory, to ignore repeated callbacks.
 */
export const BOOKING_SUCCESS_EVENT = 'bookingSuccessfulV2'

/** Keeps calendar bookings apart from other lead sources (same value as the original site). */
const LEAD_SOURCE = 'portfolio_cal_embed'

export type SendEvent = (name: string, params: Record<string, unknown>) => void

type BookingData = { uid?: unknown; startTime?: unknown; status?: unknown }

const text = (value: unknown) => (typeof value === 'string' ? value : '')

/** Cal.com statuses are single words (ACCEPTED, PENDING). Anything else is not forwarded. */
const statusOf = (value: unknown) => (/^[a-z_]{1,32}$/i.test(text(value)) ? text(value) : 'unknown')

export function createBookingSuccessHandler(send: SendEvent) {
  const counted = new Set<string>()
  return (event: unknown) => {
    const data = (event as { detail?: { data?: BookingData | null } | null } | null | undefined)?.detail?.data
    // The contract allows a missing uid; the start time then identifies the booking.
    const key = text(data?.uid) || text(data?.startTime)
    if (!key || counted.has(key)) return
    counted.add(key)
    send('generate_lead', {
      lead_source: LEAD_SOURCE,
      interaction_channel: 'booking',
      booking_status: statusOf(data?.status),
      source_page: window.location.pathname,
    })
  }
}
