// All journey facts used by the interface live here (indicative values).

export const ROUTES = {
  'TUN-ANN': {
    id: 'TUN-ANN',
    from: 'Tunis',
    to: 'Annaba',
    days: [1, 3, 5], // Monday, Wednesday, Friday
    dep: '08:25',
    arr: '18:20',
    duration: '9 h 55 min',
  },
  'ANN-TUN': {
    id: 'ANN-TUN',
    from: 'Annaba',
    to: 'Tunis',
    days: [0, 2, 4], // Sunday, Tuesday, Thursday
    dep: '09:00',
    arr: '18:27',
    duration: '9 h 27 min',
  },
}

export const STOPS = [
  { id: 'tunis', name: 'Tunis', country: 'Tunisia', kind: 'terminus' },
  { id: 'beja', name: 'Béja', country: 'Tunisia', kind: 'stop' },
  { id: 'jendouba', name: 'Jendouba', country: 'Tunisia', kind: 'stop' },
  { id: 'ghardimaou', name: 'Ghardimaou', country: 'Tunisia', kind: 'customs', note: 'Tunisian customs' },
  { id: 'soukahras', name: 'Souk Ahras', country: 'Algeria', kind: 'customs', note: 'Algerian customs' },
  { id: 'annaba', name: 'Annaba', country: 'Algeria', kind: 'terminus' },
]

export const FARES = {
  first: { single: { dzd: 1900, tnd: 79 }, return: { dzd: 3485, tnd: 145 } },
  second: { single: { dzd: 1640, tnd: 68 }, return: { dzd: 3040, tnd: 126 } },
}

export const CHILD_POLICY = {
  freeUnder: 4,
  discountFrom: 4,
  discountTo: 12,
  discount: 0.5,
}

// Coach order behind the locomotive. x = world centre of the coach.
export const COACHES = {
  A: {
    id: 'A',
    x: -20,
    name: 'First Class',
    short: 'First',
    fareClass: 'first',
    layout: '2 + 1 lounge seats around tables',
    blurb: 'Wide armchairs in facing pairs, a table at every bay and crimson headrests.',
    kind: 'first',
  },
  B: {
    id: 'B',
    x: -43,
    name: 'Second Class',
    short: 'Second',
    fareClass: 'second',
    layout: '2 + 2 reclining seats, central aisle',
    blurb: 'Rows of reclining seats along a red-carpeted aisle, with curtains at every window.',
    kind: 'second',
  },
  C: {
    id: 'C',
    x: -66,
    name: 'Couchette',
    short: 'Couchette',
    fareClass: 'first',
    layout: 'Four-berth compartments, side corridor',
    blurb: 'Private compartments with upper and lower berths. Priced at the first-class fare.',
    kind: 'sleeper',
  },
}

export const COACH_ORDER = ['A', 'B', 'C']

export const ONWARD =
  'From Annaba, continue to Algiers on an SNTF national train or by coach.'

// ---------------------------------------------------------------- dates

export function toISO(d) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function fromISO(s) {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function nextDepartures(routeId, from = new Date(), count = 6) {
  const days = ROUTES[routeId].days
  const out = []
  const d = new Date(from.getFullYear(), from.getMonth(), from.getDate())
  for (let i = 0; i < 60 && out.length < count; i++) {
    if (days.includes(d.getDay())) out.push(toISO(d))
    d.setDate(d.getDate() + 1)
  }
  return out
}

const DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTH = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const DAY_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export function fmtDate(iso, long = false) {
  const d = fromISO(iso)
  return long
    ? `${DAY_LONG[d.getDay()]} ${d.getDate()} ${MONTH[d.getMonth()]} ${d.getFullYear()}`
    : `${DAY[d.getDay()]} ${d.getDate()} ${MONTH[d.getMonth()]}`
}

export function dayNames(days) {
  return days.map((d) => DAY_LONG[d]).join(', ')
}

// ---------------------------------------------------------------- price

export function quote({ coach, tripType, pax }) {
  const fare = FARES[COACHES[coach].fareClass][tripType]
  const child = { tnd: fare.tnd * CHILD_POLICY.discount, dzd: fare.dzd * CHILD_POLICY.discount }
  const lines = [
    { key: 'adult', label: 'Adult', count: pax.adult, unit: fare },
    { key: 'child', label: 'Child 4 to 12', count: pax.child, unit: child },
    { key: 'infant', label: 'Infant under 4', count: pax.infant, unit: { tnd: 0, dzd: 0 } },
  ].filter((l) => l.count > 0)
  const total = lines.reduce(
    (t, l) => ({ tnd: t.tnd + l.unit.tnd * l.count, dzd: t.dzd + l.unit.dzd * l.count }),
    { tnd: 0, dzd: 0 },
  )
  return { lines, total }
}

export function fmtMoney(v, currency) {
  const n = Math.round(v * 100) / 100
  const s = Number.isInteger(n) ? n.toLocaleString('en-US') : n.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
  return currency === 'DZD' ? `${s} DZD` : `${s} TND`
}
