// Booking conversion tracking: generate_lead on a successful Cal.com booking, and only then.
// Mocked window, document and Cal.com events: no calendar is loaded and no booking is made.
// Run from cinematic-hero/:  node --test tests/booking-tracking.test.mjs
import { beforeEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { mountCalInline } from '../src/lib/calEmbed.ts'

let sent
let scripts
const send = (name, params) => sent.push({ name, params })

/** A fresh page load. */
beforeEach(() => {
  sent = []
  scripts = []
  globalThis.window = { location: { pathname: '/' } }
  globalThis.document = { createElement: () => ({}), head: { appendChild: (s) => scripts.push(s) } }
})

const mount = () => mountCalInline('#book-cal', 'owner/call', send)
/** Every Cal("on", …) registration the page queued for the embed script. */
const listeners = () => window.Cal.q.filter(([method]) => method === 'on').map(([, options]) => options)
/** Delivers an event the way the embed does: to every listener registered for that action. */
const emit = (action, data) =>
  listeners()
    .filter((l) => l.action === action)
    .forEach((l) => l.callback({ detail: { type: action, namespace: '', fullType: `CAL::${action}`, data } }))

/** bookingSuccessfulV2 payload (Cal.com embed contract), plus personal data that must never be forwarded. */
const booking = (over = {}) => ({
  uid: 'uid-1',
  title: 'Systems call between Owner and Jane Sample',
  startTime: '2027-01-05T09:00:00Z',
  endTime: '2027-01-05T09:20:00Z',
  eventTypeId: 42,
  status: 'ACCEPTED',
  paymentRequired: false,
  isRecurring: false,
  videoCallUrl: 'https://video.example.com/secret-room',
  ...over,
})

test('loading the calendar sends nothing', () => {
  mount()
  assert.equal(scripts.length, 1)
  assert.deepEqual(sent, [])
})

test('a successful booking sends generate_lead once, with only the allowed parameters', () => {
  mount()
  emit('bookingSuccessfulV2', booking({ name: 'Jane Sample', email: 'jane@example.com', phone: '+1 555 0100' }))
  assert.deepEqual(sent, [
    { name: 'generate_lead', params: { lead_source: 'portfolio_cal_embed', interaction_channel: 'booking', booking_status: 'ACCEPTED', source_page: '/' } },
  ])
})

test('a repeated callback for the same booking is counted once', () => {
  mount()
  emit('bookingSuccessfulV2', booking())
  emit('bookingSuccessfulV2', booking())
  assert.equal(sent.length, 1)
})

test('a repeated callback without a uid is still counted once', () => {
  mount()
  emit('bookingSuccessfulV2', booking({ uid: undefined }))
  emit('bookingSuccessfulV2', booking({ uid: undefined }))
  assert.equal(sent.length, 1)
})

test('two different bookings are two leads', () => {
  mount()
  emit('bookingSuccessfulV2', booking())
  emit('bookingSuccessfulV2', booking({ uid: 'uid-2' }))
  assert.equal(sent.length, 2)
})

test('remounting the calendar adds no second listener and no second lead', () => {
  mount()
  mount()
  mount()
  assert.equal(listeners().length, 1)
  emit('bookingSuccessfulV2', booking())
  assert.equal(sent.length, 1)
})

test('a remount still knows the bookings counted before it', () => {
  mount()
  emit('bookingSuccessfulV2', booking())
  mount()
  emit('bookingSuccessfulV2', booking())
  assert.equal(sent.length, 1)
})

test('only the current success event is tracked: no deprecated, reschedule, dry-run or wildcard listener', () => {
  mount()
  assert.deepEqual(listeners().map((l) => l.action), ['bookingSuccessfulV2'])
})

test('an event that does not describe a booking is ignored', () => {
  mount()
  const [{ callback }] = listeners()
  for (const event of [undefined, null, {}, { detail: null }, { detail: {} }, { detail: { data: null } }, { detail: { data: 'text' } }, { detail: { data: {} } }]) callback(event)
  assert.deepEqual(sent, [])
})

test('a pending booking keeps its status; a missing or free-text status becomes "unknown"', () => {
  mount()
  emit('bookingSuccessfulV2', booking({ uid: 'a', status: 'PENDING' }))
  emit('bookingSuccessfulV2', booking({ uid: 'b', status: undefined }))
  emit('bookingSuccessfulV2', booking({ uid: 'c', status: 'jane@example.com' }))
  assert.deepEqual(sent.map((e) => e.params.booking_status), ['PENDING', 'unknown', 'unknown'])
})
