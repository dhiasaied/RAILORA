import { useMemo } from 'react'
import { Armchair, BedDouble, Sofa, Minus, Plus, X, Ticket, ArrowRight, MousePointerClick, Layers, ChevronUp, ChevronDown, PanelBottomOpen, PanelBottomClose } from 'lucide-react'
import { useStore } from '../store'
import { ROUTES, COACHES, COACH_ORDER, nextDepartures, fromISO, fmtDate, quote, fmtMoney } from '../data/trip'
import { LAYOUTS, occupied } from '../data/seats'

const COACH_ICON = { A: Sofa, B: Armchair, C: BedDouble }

function Segmented({ value, options, onChange, label }) {
  return (
    <div className="segmented" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} role="radio" aria-checked={value === o.value} className={value === o.value ? 'is-on' : ''} onClick={() => onChange(o.value)}>
          {o.icon}
          {o.label}
        </button>
      ))}
    </div>
  )
}

function Stepper({ label, hint, value, onMinus, onPlus, min }) {
  return (
    <div className="stepper">
      <div>
        <strong>{label}</strong>
        <small>{hint}</small>
      </div>
      <div className="stepper-ctl">
        <button aria-label={`Fewer ${label}`} onClick={onMinus} disabled={value <= min}>
          <Minus size={15} />
        </button>
        <output>{value}</output>
        <button aria-label={`More ${label}`} onClick={onPlus}>
          <Plus size={15} />
        </button>
      </div>
    </div>
  )
}

function DateChips({ dates, value, onChange }) {
  return (
    <div className="chips">
      {dates.map((d) => (
        <button key={d} className={`chip ${d === value ? 'is-on' : ''}`} onClick={() => onChange(d)}>
          {fmtDate(d)}
        </button>
      ))}
    </div>
  )
}

export default function Booking() {
  const s = useStore()
  const route = ROUTES[s.direction]
  const other = s.direction === 'TUN-ANN' ? 'ANN-TUN' : 'TUN-ANN'
  const outDates = useMemo(() => nextDepartures(s.direction, new Date(), 6), [s.direction])
  const retDates = useMemo(() => {
    const d = fromISO(s.outDate)
    d.setDate(d.getDate() + 1)
    return nextDepartures(other, d, 6)
  }, [other, s.outDate])
  const need = s.pax.adult + s.pax.child
  const q = quote({ coach: s.coach, tripType: s.tripType, pax: s.pax })
  const free = useMemo(() => {
    const taken = occupied(s.coach, s.direction, s.outDate)
    return LAYOUTS[s.coach].filter((x) => !taken.has(x.id)).length
  }, [s.coach, s.direction, s.outDate])
  const ready = s.selected.length === need
  const unit = s.coach === 'C' ? 'berth' : 'seat'

  const issue = () => {
    if (!ready) {
      s.notify(`Choose ${need - s.selected.length} more ${unit}${need - s.selected.length > 1 ? 's' : ''} on the coach.`)
      return
    }
    const ref = `RL-${s.outDate.replaceAll('-', '').slice(2)}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`
    s.set({
      ticket: {
        ref,
        route,
        returnRoute: s.tripType === 'return' ? ROUTES[other] : null,
        outDate: s.outDate,
        retDate: s.tripType === 'return' ? s.retDate : null,
        coach: s.coach,
        seats: s.selected,
        pax: s.pax,
        name: s.leadName.trim(),
        total: q.total,
        lines: q.lines,
        currency: s.currency,
      },
    })
  }

  return (
    <section id="book" className={`chapter booking ${s.sheetOpen ? '' : 'is-collapsed'}`} data-chapter="5">
      <div className="pan-ctl" aria-label="Move along the coach">
        <button aria-label="Toward the front of the coach" onClick={() => s.set({ pan: Math.min(1, s.pan + 1) })} disabled={s.pan >= 1}>
          <ChevronUp size={20} />
        </button>
        <button aria-label="Toward the back of the coach" onClick={() => s.set({ pan: Math.max(-1, s.pan - 1) })} disabled={s.pan <= -1}>
          <ChevronDown size={20} />
        </button>
      </div>
      <aside className="booking-panel" aria-label="Booking">
        <button className="sheet-toggle" onClick={() => s.set({ sheetOpen: !s.sheetOpen })} aria-expanded={s.sheetOpen}>
          {s.sheetOpen ? <PanelBottomClose size={16} /> : <PanelBottomOpen size={16} />}
          {s.sheetOpen ? 'Show the coach' : 'Show options'}
        </button>
        <header className="bp-head">
          <p className="kicker">05 · Book</p>
          <h2>
            {route.from} <ArrowRight size={20} /> {route.to}
          </h2>
          <p className="bp-sub">
            {fmtDate(s.outDate, true)} · {route.dep} to {route.arr}
          </p>
        </header>

        <div className="bp-body">
          <fieldset>
            <legend>Journey</legend>
            <Segmented
              label="Direction"
              value={s.direction}
              onChange={s.setDirection}
              options={[
                { value: 'TUN-ANN', label: 'Tunis to Annaba' },
                { value: 'ANN-TUN', label: 'Annaba to Tunis' },
              ]}
            />
            <Segmented
              label="Trip type"
              value={s.tripType}
              onChange={(v) => s.set({ tripType: v })}
              options={[
                { value: 'single', label: 'One way' },
                { value: 'return', label: 'Return' },
              ]}
            />
            <label className="field-label">Outbound</label>
            <DateChips dates={outDates} value={s.outDate} onChange={s.setOutDate} />
            {s.tripType === 'return' && (
              <>
                <label className="field-label">
                  Return · {ROUTES[other].from} {ROUTES[other].dep}
                </label>
                <DateChips dates={retDates} value={s.retDate} onChange={(d) => s.set({ retDate: d })} />
              </>
            )}
          </fieldset>

          <fieldset>
            <legend>Travellers</legend>
            <Stepper label="Adults" hint="13 and over" value={s.pax.adult} min={1} onMinus={() => s.setPax('adult', -1)} onPlus={() => s.setPax('adult', 1)} />
            <Stepper label="Children" hint="4 to 12 · 50% off" value={s.pax.child} min={0} onMinus={() => s.setPax('child', -1)} onPlus={() => s.setPax('child', 1)} />
            <Stepper label="Infants" hint="Under 4 · free, on a lap" value={s.pax.infant} min={0} onMinus={() => s.setPax('infant', -1)} onPlus={() => s.setPax('infant', 1)} />
          </fieldset>

          <fieldset>
            <legend>Class</legend>
            <div className="coach-tabs">
              {COACH_ORDER.map((id) => {
                const Icon = COACH_ICON[id]
                return (
                  <button key={id} className={`coach-tab ${s.coach === id ? 'is-on' : ''}`} onClick={() => s.setCoach(id)}>
                    <Icon size={19} strokeWidth={1.7} />
                    <span>{COACHES[id].short}</span>
                    <small>Coach {id}</small>
                  </button>
                )
              })}
            </div>
            {s.coach === 'C' && (
              <Segmented
                label="Berth level"
                value={s.berthLevel}
                onChange={(v) => s.set({ berthLevel: v, hover: null })}
                options={[
                  { value: 'upper', label: 'Upper berths', icon: <Layers size={14} /> },
                  { value: 'lower', label: 'Lower berths', icon: <Layers size={14} /> },
                ]}
              />
            )}
          </fieldset>

          <fieldset>
            <legend>
              {unit === 'berth' ? 'Berths' : 'Seats'} · {s.selected.length} of {need}
            </legend>
            <p className="hint">
              <MousePointerClick size={15} strokeWidth={1.8} /> Tap {need > 1 ? `${need} ${unit}s` : `a ${unit}`} on Coach {s.coach}. {free} still free on this departure.
            </p>
            <div className="legend">
              <span>
                <i className={`sw sw-free ${s.coach === 'C' ? 'is-berth' : ''}`} /> Free
              </span>
              <span>
                <i className="sw sw-sel" /> Yours
              </span>
              <span>
                <i className="sw sw-taken" /> Taken
              </span>
            </div>
            {s.selected.length > 0 && (
              <ul className="picked">
                {s.selected.map((x) => (
                  <li key={x.id}>
                    <span>
                      <strong>{x.label}</strong>
                      <small>{x.detail}</small>
                    </span>
                    <button aria-label={`Release ${x.label}`} onClick={() => s.toggleSeat(x)}>
                      <X size={14} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <label className="field-label" htmlFor="lead">
              Lead traveller (optional)
            </label>
            <input id="lead" className="input" placeholder="Name as on passport" value={s.leadName} maxLength={40} onChange={(e) => s.set({ leadName: e.target.value })} />
          </fieldset>
        </div>

        <footer className="bp-foot">
          <div className="total">
            <small>
              Total ·{' '}
              <button className="link" onClick={() => s.set({ currency: s.currency === 'TND' ? 'DZD' : 'TND' })}>
                show in {s.currency === 'TND' ? 'DZD' : 'TND'}
              </button>
            </small>
            <strong>{fmtMoney(s.currency === 'TND' ? q.total.tnd : q.total.dzd, s.currency)}</strong>
          </div>
          <button className={`btn btn-primary ${ready ? '' : 'is-pending'}`} onClick={issue}>
            <Ticket size={17} /> Issue ticket
          </button>
        </footer>
      </aside>
    </section>
  )
}
