import { useEffect, useLayoutEffect, useState, lazy, Suspense } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Menu, X, Ticket } from 'lucide-react'
import { initScroll, scrollToId } from './lib/scroll'
import { useStore } from './store'
import { Hero, Engine, RouteChapter, Classes, Timetable } from './ui/Sections'
import Booking from './ui/Booking'
import TicketModal from './ui/Ticket'
import { Wordmark } from './ui/Logo'

const Experience = lazy(() => import('./three/Experience'))

const NAV = [
  ['engine', 'Train'],
  ['route', 'Route'],
  ['classes', 'Classes'],
  ['timetable', 'Timetable'],
]
const CHAPTERS = ['Arrival', 'Engine', 'Route', 'Classes', 'Timetable', 'Booking']

function Nav() {
  const [open, setOpen] = useState(false)
  const booking = useStore((s) => s.booking)
  const go = (id) => {
    setOpen(false)
    scrollToId(id)
  }
  return (
    <header className={`nav ${booking ? 'is-booking' : ''}`}>
      <button className="nav-brand" onClick={() => go('top')} aria-label="RAILORA, back to top">
        <Wordmark />
      </button>
      <nav className={`nav-links ${open ? 'is-open' : ''}`} aria-label="Sections">
        {NAV.map(([id, label]) => (
          <button key={id} onClick={() => go(id)}>
            {label}
          </button>
        ))}
        <button className="btn btn-primary btn-sm" onClick={() => go('book')}>
          <Ticket size={15} /> Book a seat
        </button>
      </nav>
      <button className="nav-menu" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? <X size={20} /> : <Menu size={20} />}
      </button>
    </header>
  )
}

function ChapterRail() {
  const progress = useStore((s) => s.progress)
  const idx = Math.round(progress)
  return (
    <div className="rail" aria-hidden="true">
      <span className="rail-num">{String(idx + 1).padStart(2, '0')}</span>
      <span className="rail-track">
        <span style={{ transform: `scaleY(${progress / (CHAPTERS.length - 1)})` }} />
      </span>
      <span className="rail-name">{CHAPTERS[idx]}</span>
    </div>
  )
}

function Toast() {
  const toast = useStore((s) => s.toast)
  return (
    <div className={`toast ${toast ? 'is-on' : ''}`} role="status" aria-live="polite">
      {toast?.text}
    </div>
  )
}

function Intro({ ready }) {
  const [gone, setGone] = useState(false)
  useEffect(() => {
    if (!ready) return
    const tl = gsap.timeline({ onComplete: () => setGone(true) })
    tl.to('.intro-bar span', { scaleX: 1, duration: 0.6, ease: 'power2.inOut' })
      .to('.intro', { yPercent: -100, duration: 1.0, ease: 'power4.inOut' }, '+=0.1')
      .from('.hero .reveal', { y: 40, opacity: 0, stagger: 0.12, duration: 1, ease: 'power3.out' }, '-=0.45')
  }, [ready])
  if (gone) return null
  return (
    <div className="intro">
      <Wordmark />
      <div className="intro-bar">
        <span />
      </div>
      <small>Coupling the carriages</small>
    </div>
  )
}

export default function App() {
  const [ready, setReady] = useState(false)

  useEffect(() => initScroll(), [])

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray('.chapter:not(.hero) .reveal').forEach((el) => {
        gsap.from(el, {
          y: 50,
          opacity: 0,
          duration: 1,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 85%', toggleActions: 'play none none reverse' },
        })
      })
    })
    return () => ctx.revert()
  }, [])

  useEffect(() => {
    if (ready) ScrollTrigger.refresh()
  }, [ready])

  // fallback if WebGL takes too long to report
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 6000)
    return () => clearTimeout(t)
  }, [])

  return (
    <>
      <Suspense fallback={null}>
        <Experience onReady={() => setReady(true)} />
      </Suspense>
      <Nav />
      <ChapterRail />
      <main className="content">
        <Hero />
        <Engine />
        <RouteChapter />
        <Classes />
        <Timetable />
        <Booking />
      </main>
      <Toast />
      <TicketModal />
      <Intro ready={ready} />
    </>
  )
}
