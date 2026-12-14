import { ArrowRight, Armchair, BedDouble, Sofa, ShieldCheck, MapPin, Clock, CalendarDays, Baby, Users, Info, TrainFront, Gauge, Route as RouteIcon, ArrowLeftRight } from 'lucide-react'
import { useStore } from '../store'
import { ROUTES, STOPS, FARES, COACHES, COACH_ORDER, ONWARD, dayNames } from '../data/trip'
import { LAYOUTS } from '../data/seats'
import { scrollToId } from '../lib/scroll'

const COACH_ICON = { A: Sofa, B: Armchair, C: BedDouble }

export function Hero() {
  return (
    <section id="top" className="chapter hero" data-chapter="0">
      <div className="hero-copy reveal">
        <p className="kicker">
          <TrainFront size={15} strokeWidth={1.8} /> Tunis to Annaba · International rail
        </p>
        <h1>
          RAILORA
          <span>Across the border, seat by seat.</span>
        </h1>
        <p className="lede">
          One day, two countries, six stations. Lift the roof off every carriage, choose your class from above, pick the
          exact seat you want and leave with your ticket.
        </p>
        <div className="actions">
          <button className="btn btn-primary" onClick={() => scrollToId('book')}>
            Book a seat <ArrowRight size={17} />
          </button>
          <button className="btn btn-ghost" onClick={() => scrollToId('engine')}>
            Explore the train
          </button>
        </div>
      </div>
      <dl className="hero-facts reveal">
        <div>
          <dt>Departures</dt>
          <dd>3 a week, each way</dd>
        </div>
        <div>
          <dt>Journey</dt>
          <dd>About 10 hours</dd>
        </div>
        <div>
          <dt>Fares from</dt>
          <dd>{FARES.second.single.tnd} TND</dd>
        </div>
      </dl>
      <div className="scroll-cue" aria-hidden="true">
        <span />
        Scroll
      </div>
    </section>
  )
}

export function Engine() {
  return (
    <section id="engine" className="chapter right" data-chapter="1">
      <article className="card reveal">
        <p className="kicker">01 · The engine</p>
        <h2>Crimson power at the head of the train</h2>
        <p>
          A diesel-electric hood unit in crimson and ivory leads the consist out of Tunis, through the Medjerda valley and
          over the border into Algeria.
        </p>
        <ul className="feature-list">
          <li>
            <Gauge size={18} strokeWidth={1.7} /> Six-axle bogies for long, steady running
          </li>
          <li>
            <TrainFront size={18} strokeWidth={1.7} /> Forward cab with twin windscreens
          </li>
          <li>
            <RouteIcon size={18} strokeWidth={1.7} /> Three coaches: First, Second and Couchette
          </li>
        </ul>
      </article>
    </section>
  )
}

export function RouteChapter() {
  return (
    <section id="route" className="chapter left" data-chapter="2">
      <article className="card reveal">
        <p className="kicker">02 · The line</p>
        <h2>Six stations, two border posts</h2>
        <ol className="route">
          {STOPS.map((s) => (
            <li key={s.id} className={`stop is-${s.kind}`}>
              <span className="dot" />
              <div>
                <strong>{s.name}</strong>
                <small>
                  {s.country}
                  {s.note && (
                    <em>
                      <ShieldCheck size={13} strokeWidth={1.8} /> {s.note}
                    </em>
                  )}
                </small>
              </div>
            </li>
          ))}
        </ol>
        <p className="note">
          <Info size={15} strokeWidth={1.8} /> {ONWARD}
        </p>
      </article>
    </section>
  )
}

export function Classes() {
  const set = useStore((s) => s.set)
  const setCoach = useStore((s) => s.setCoach)
  const focus = useStore((s) => s.focusCoach)
  const choose = (id) => {
    setCoach(id)
    set({ focusCoach: null })
    scrollToId('book')
  }
  return (
    <section id="classes" className="chapter wide" data-chapter="3">
      <header className="chapter-head reveal">
        <p className="kicker">03 · Choose from above</p>
        <h2>Lift the roof. Pick your class.</h2>
      </header>
      <div className="class-grid">
        {COACH_ORDER.map((id) => {
          const c = COACHES[id]
          const Icon = COACH_ICON[id]
          const fare = FARES[c.fareClass].single
          return (
            <article
              key={id}
              className={`class-card reveal ${focus === id ? 'is-focus' : ''}`}
              onMouseEnter={() => set({ focusCoach: id })}
              onMouseLeave={() => set({ focusCoach: null })}
              onFocus={() => set({ focusCoach: id })}
              onBlur={() => set({ focusCoach: null })}
            >
              <div className="class-top">
                <span className="class-icon">
                  <Icon size={20} strokeWidth={1.7} />
                </span>
                <span className="coach-letter">Coach {id}</span>
              </div>
              <h3>{c.name}</h3>
              <p className="class-layout">{c.layout}</p>
              <p>{c.blurb}</p>
              <div className="class-foot">
                <div>
                  <small>{LAYOUTS[id].length} {id === 'C' ? 'berths' : 'seats'} · from</small>
                  <strong>{fare.tnd} TND</strong>
                </div>
                <button className="btn btn-dark btn-sm" onClick={() => choose(id)}>
                  Choose {id === 'C' ? 'berth' : 'seat'} <ArrowRight size={15} />
                </button>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}

export function Timetable() {
  return (
    <section id="timetable" className="chapter right" data-chapter="4">
      <article className="card card-wide reveal">
        <p className="kicker">04 · Timetable and fares</p>
        <h2>Three departures a week, each way</h2>
        <div className="tt-grid">
          {Object.values(ROUTES).map((r) => (
            <div className="tt" key={r.id}>
              <div className="tt-route">
                <strong>{r.from}</strong>
                <ArrowLeftRight size={15} strokeWidth={1.8} />
                <strong>{r.to}</strong>
              </div>
              <div className="tt-times">
                <span>
                  <small>Departs</small>
                  {r.dep}
                </span>
                <span className="tt-line" />
                <span>
                  <small>Arrives</small>
                  {r.arr}
                </span>
              </div>
              <p>
                <CalendarDays size={14} strokeWidth={1.8} /> {dayNames(r.days)}
              </p>
              <p>
                <Clock size={14} strokeWidth={1.8} /> {r.duration}
              </p>
            </div>
          ))}
        </div>
        <table className="fares">
          <thead>
            <tr>
              <th>Indicative fares</th>
              <th>One way</th>
              <th>Return</th>
            </tr>
          </thead>
          <tbody>
            {[
              ['First class', FARES.first],
              ['Second class', FARES.second],
            ].map(([n, f]) => (
              <tr key={n}>
                <td>{n}</td>
                <td>
                  {f.single.tnd} TND <small>{f.single.dzd.toLocaleString('en-US')} DZD</small>
                </td>
                <td>
                  {f.return.tnd} TND <small>{f.return.dzd.toLocaleString('en-US')} DZD</small>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="policy">
          <span>
            <Baby size={16} strokeWidth={1.7} /> Under 4 travel free
          </span>
          <span>
            <Users size={16} strokeWidth={1.7} /> 50% off from 4 to 12
          </span>
          <span>
            <MapPin size={16} strokeWidth={1.7} /> Customs at Ghardimaou and Souk Ahras
          </span>
        </div>
      </article>
    </section>
  )
}
