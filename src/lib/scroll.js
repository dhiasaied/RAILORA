import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useStore } from '../store'

gsap.registerPlugin(ScrollTrigger)

let lenis = null

const clamp = (v, a, b) => Math.min(b, Math.max(a, v))

function computeProgress() {
  const els = [...document.querySelectorAll('[data-chapter]')]
  if (!els.length) return
  const y = window.scrollY
  const tops = els.map((e) => e.offsetTop)
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight
  // the last chapter is reached at its top, or at the very bottom if shorter
  tops[tops.length - 1] = Math.min(tops[tops.length - 1], maxScroll)
  let p = 0
  for (let i = 0; i < tops.length - 1; i++) {
    if (y >= tops[i]) {
      const t = clamp((y - tops[i]) / Math.max(1, tops[i + 1] - tops[i]), 0, 1)
      p = i + clamp((t - 0.25) / 0.75, 0, 1)
    }
  }
  if (y >= tops[tops.length - 1] - 2) p = tops.length - 1
  const st = useStore.getState()
  const booking = p > tops.length - 1.5
  if (Math.abs(st.progress - p) > 0.0005 || st.booking !== booking) {
    st.set({ progress: p, booking, hover: booking ? st.hover : null })
  }
}

export function initScroll() {
  lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.9, smoothWheel: true })
  lenis.on('scroll', () => {
    ScrollTrigger.update()
    computeProgress()
  })
  const tick = (time) => lenis.raf(time * 1000)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)
  const onResize = () => computeProgress()
  window.addEventListener('resize', onResize)
  window.addEventListener('scroll', computeProgress, { passive: true })
  computeProgress()
  return () => {
    gsap.ticker.remove(tick)
    window.removeEventListener('resize', onResize)
    window.removeEventListener('scroll', computeProgress)
    lenis.destroy()
    lenis = null
  }
}

export function scrollToId(id, immediate = false) {
  const el = document.getElementById(id)
  if (!el) return
  if (lenis) lenis.scrollTo(el, { duration: immediate ? 0 : 1.6, immediate })
  else el.scrollIntoView({ behavior: 'smooth' })
}

export function stopScroll(stop) {
  if (!lenis) return
  if (stop) lenis.stop()
  else lenis.start()
}
