import { create } from 'zustand'
import { nextDepartures, fromISO, ROUTES } from './data/trip'

const firstOut = nextDepartures('TUN-ANN')[0]

function firstReturn(direction, outDate) {
  const other = direction === 'TUN-ANN' ? 'ANN-TUN' : 'TUN-ANN'
  const d = fromISO(outDate)
  d.setDate(d.getDate() + 1)
  return nextDepartures(other, d, 1)[0]
}

export const useStore = create((set, get) => ({
  // scroll / scene
  progress: 0,
  booking: false,
  focusCoach: null,
  ready: false,

  // journey
  direction: 'TUN-ANN',
  tripType: 'single',
  outDate: firstOut,
  retDate: firstReturn('TUN-ANN', firstOut),
  pax: { adult: 1, child: 0, infant: 0 },
  coach: 'A',
  berthLevel: 'upper',
  currency: 'TND',
  leadName: '',
  sheetOpen: true,
  pan: 0,

  // seats
  selected: [],
  hover: null,
  ticket: null,
  toast: null,

  set: (patch) => set(patch),

  setDirection: (direction) => {
    const outDate = nextDepartures(direction)[0]
    set({ direction, outDate, retDate: firstReturn(direction, outDate), selected: [] })
  },
  setOutDate: (outDate) => {
    const { direction, retDate } = get()
    const next = retDate && retDate > outDate ? retDate : firstReturn(direction, outDate)
    set({ outDate, retDate: next, selected: [] })
  },
  setCoach: (coach) => {
    if (coach === get().coach) return
    set({ coach, selected: [], hover: null, pan: 0 })
  },
  setPax: (key, delta) => {
    const pax = { ...get().pax }
    const max = { adult: 9, child: 8, infant: 4 }
    pax[key] = Math.max(key === 'adult' ? 1 : 0, Math.min(max[key], pax[key] + delta))
    if (pax.infant > pax.adult) pax.infant = pax.adult
    const seatsNeeded = pax.adult + pax.child
    const selected = get().selected.slice(-seatsNeeded)
    set({ pax, selected })
  },
  toggleSeat: (seat) => {
    const { selected, pax } = get()
    const need = pax.adult + pax.child
    if (selected.some((s) => s.id === seat.id)) {
      set({ selected: selected.filter((s) => s.id !== seat.id) })
      return
    }
    let next = [...selected, seat]
    if (next.length > need) {
      next = next.slice(next.length - need)
      get().notify(`Seat ${selected[0].num} released. You need ${need} seat${need > 1 ? 's' : ''}.`)
    }
    set({ selected: next })
  },
  notify: (text) => {
    const id = Date.now()
    set({ toast: { id, text } })
    setTimeout(() => {
      if (get().toast?.id === id) set({ toast: null })
    }, 3200)
  },
}))

export const routeOf = (s) => ROUTES[s.direction]
