import { useEffect, useMemo } from 'react'
import { Printer, X, RotateCcw, ArrowRight, ShieldCheck } from 'lucide-react'
import gsap from 'gsap'
import { useStore } from '../store'
import { COACHES, fmtDate, fmtMoney } from '../data/trip'
import { stopScroll } from '../lib/scroll'
import Logo from './Logo'

function BoardingCode({ text, size = 116 }) {
  const cells = useMemo(() => {
    let h = 2166136261
    const out = []
    const n = 21
    for (let i = 0; i < n * n; i++) {
      h ^= text.charCodeAt(i % text.length) + i
      h = Math.imul(h, 16777619) >>> 0
      out.push((h & 7) < 3)
    }
    // finder squares in three corners
    const finder = (cx, cy) => {
      for (let y = 0; y < 7; y++)
        for (let x = 0; x < 7; x++) {
          const edge = x === 0 || y === 0 || x === 6 || y === 6
          const core = x >= 2 && x <= 4 && y >= 2 && y <= 4
          out[(cy + y) * n + cx + x] = edge || core
        }
      for (let k = 0; k < 8; k++) {
        const ring = [
          [cx + k - (cx ? 1 : 0), cy + 7 - (cy ? 8 : 0)],
          [cx + 7 - (cx ? 8 : 0), cy + k - (cy ? 1 : 0)],
        ]
        for (const [x, y] of ring) if (x >= 0 && y >= 0 && x < n && y < n) out[y * n + x] = false
      }
    }
    finder(0, 0)
    finder(n - 7, 0)
    finder(0, n - 7)
    return { out, n }
  }, [text])
  const c = size / cells.n
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label="Boarding code">
      <rect width={size} height={size} fill="#F6F1E9" />
      {cells.out.map((on, i) =>
        on ? <rect key={i} x={(i % cells.n) * c} y={Math.floor(i / cells.n) * c} width={c + 0.2} height={c + 0.2} fill="#16120F" /> : null,
      )}
    </svg>
  )
}

function Leg({ route, date, seatsText, coach }) {
  return (
    <div className="leg">
      <div className="leg-cities">
        <div>
          <small>From</small>
          <strong>{route.from}</strong>
          <span>{route.dep}</span>
        </div>
        <ArrowRight size={20} strokeWidth={1.6} />
        <div className="ta-r">
          <small>To</small>
          <strong>{route.to}</strong>
          <span>{route.arr}</span>
        </div>
      </div>
      <div className="leg-meta">
        <div>
          <small>Date</small>
          {fmtDate(date, true)}
        </div>
        <div>
          <small>Coach</small>
          {coach.id} · {coach.name}
        </div>
        <div>
          <small>{coach.id === 'C' ? 'Berths' : 'Seats'}</small>
          {seatsText}
        </div>
      </div>
    </div>
  )
}

export default function TicketModal() {
  const ticket = useStore((s) => s.ticket)
  const set = useStore((s) => s.set)

  useEffect(() => {
    if (!ticket) return
    stopScroll(true)
    gsap.fromTo('.ticket', { y: 60, opacity: 0, rotateX: 12 }, { y: 0, opacity: 1, rotateX: 0, duration: 0.8, ease: 'power3.out' })
    gsap.fromTo('.modal-backdrop', { opacity: 0 }, { opacity: 1, duration: 0.4 })
    const onKey = (e) => e.key === 'Escape' && set({ ticket: null })
    window.addEventListener('keydown', onKey)
    return () => {
      stopScroll(false)
      window.removeEventListener('keydown', onKey)
    }
  }, [ticket, set])

  if (!ticket) return null
  const coach = COACHES[ticket.coach]
  const seatsText = ticket.seats.map((s) => s.num).join(', ')
  const paxText = [
    ticket.pax.adult && `${ticket.pax.adult} adult${ticket.pax.adult > 1 ? 's' : ''}`,
    ticket.pax.child && `${ticket.pax.child} child${ticket.pax.child > 1 ? 'ren' : ''}`,
    ticket.pax.infant && `${ticket.pax.infant} infant${ticket.pax.infant > 1 ? 's' : ''}`,
  ]
    .filter(Boolean)
    .join(' · ')
  const total = fmtMoney(ticket.currency === 'TND' ? ticket.total.tnd : ticket.total.dzd, ticket.currency)
  const alt = fmtMoney(ticket.currency === 'TND' ? ticket.total.dzd : ticket.total.tnd, ticket.currency === 'TND' ? 'DZD' : 'TND')

  const reset = () => {
    set({ ticket: null, selected: [], leadName: '' })
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Your ticket" onClick={(e) => e.target === e.currentTarget && set({ ticket: null })}>
      <div className="ticket-wrap">
        <article className="ticket">
          <header className="ticket-head">
            <span className="wordmark light">
              <Logo mono size={24} />
              <span>RAILORA</span>
            </span>
            <span className="ticket-ref">
              <small>Booking</small>
              {ticket.ref}
            </span>
          </header>
          <div className="ticket-body">
            <div className="ticket-main">
              <Leg route={ticket.route} date={ticket.outDate} seatsText={seatsText} coach={coach} />
              {ticket.returnRoute && (
                <Leg route={ticket.returnRoute} date={ticket.retDate} seatsText="Allocated at boarding" coach={coach} />
              )}
              <div className="ticket-pax">
                <div>
                  <small>Traveller</small>
                  {ticket.name || 'Lead traveller'}
                </div>
                <div>
                  <small>Party</small>
                  {paxText}
                </div>
                <div>
                  <small>Fare</small>
                  {ticket.returnRoute ? 'Return' : 'One way'} · {coach.fareClass === 'first' ? 'First' : 'Second'}
                </div>
              </div>
            </div>
            <div className="ticket-stub">
              <BoardingCode text={ticket.ref + seatsText} />
              <div className="ticket-total">
                <small>Indicative total</small>
                <strong>{total}</strong>
                <span>{alt}</span>
              </div>
            </div>
          </div>
          <footer className="ticket-foot">
            <ShieldCheck size={15} strokeWidth={1.8} /> Keep your passport ready for customs at Ghardimaou and Souk Ahras.
            Indicative fares.
          </footer>
        </article>
        <div className="ticket-actions">
          <button className="btn btn-light" onClick={() => window.print()}>
            <Printer size={16} /> Print
          </button>
          <button className="btn btn-light" onClick={reset}>
            <RotateCcw size={16} /> New booking
          </button>
          <button className="btn btn-light icon-only" aria-label="Close" onClick={() => set({ ticket: null })}>
            <X size={18} />
          </button>
        </div>
      </div>
    </div>
  )
}
