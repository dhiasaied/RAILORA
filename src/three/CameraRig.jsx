import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { useStore } from '../store'
import { COACHES } from '../data/trip'
import { FLOOR } from '../data/seats'
import { sceneState } from './scene'
import { motion } from './motion'

// One camera shot per scroll chapter. roof: 1 lifts coach roofs away.
const SHOTS = [
  { pos: [31, 4.4, 21], tgt: [-3, 2.6, 0], roof: 0, speed: 16 }, // hero
  { pos: [19.5, 2.4, 7.2], tgt: [6.0, 2.9, 0], roof: 0, speed: 12 }, // locomotive
  { pos: [-16, 3.2, 15], tgt: [-24, 2.5, 0], roof: 0, speed: 18 }, // route
  { pos: [-43, 58, 16], tgt: [-43, 0, 1.5], roof: 1, speed: 6 }, // classes overhead
  { pos: [-108, 1.8, 10], tgt: [-50, 3.4, 0], roof: 0, speed: 18 }, // timetable
  { pos: [-20, 24, 2], tgt: [-20, FLOOR, 0], roof: 1, speed: 0 }, // booking (dynamic)
]
// horizontal framing per shot, so the subject sits beside the text card
const SIDE = [-0.2, 0.19, -0.19, 0, 0.17]
export const SHOT_COUNT = SHOTS.length

const v1 = new THREE.Vector3()
const v2 = new THREE.Vector3()
const smooth = (t) => t * t * (3 - 2 * t)

function bookingShot(camera, size, coach) {
  const c = COACHES[coach].x
  const mobile = size.width < 860
  const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
  const aspect = size.width / size.height
  if (mobile) {
    const el = document.querySelector('.booking-panel')
    const sheet = el ? el.getBoundingClientRect().height : size.height * 0.5
    const nav = 76
    const avail = Math.max(160, size.height - sheet - nav - 16)
    // phones show part of the coach; the pan buttons slide along it
    const half = 7.2
    const d = Math.max((half / tan) * (size.height / avail), 2.3 / (tan * aspect))
    const x = c + useStore.getState().pan * 5.2
    return { pos: [x - d * 0.1, FLOOR + d, 0], tgt: [x, FLOOR, 0], shift: [0, (sheet - nav) / 2] }
  }
  const panel = Math.min(460, size.width * 0.42) + 40
  const avail = size.width - panel
  const d = Math.max((11.8 / (tan * aspect)) * (size.width / avail), 3.6 / tan)
  return { pos: [c, FLOOR + d, d * 0.16], tgt: [c, FLOOR, 0], shift: [panel / 2, 20] }
}

// dev helper: screen position of a seat, for automated checks
async function seatScreen(id) {
  const { LAYOUTS, seatWorld } = await import('../data/seats')
  const seat = Object.values(LAYOUTS).flat().find((x) => x.id === id)
  const v = new THREE.Vector3(...seatWorld(seat))
  v.y += 0.4
  v.project(window.__railora.camera)
  return [((v.x + 1) / 2) * innerWidth, ((1 - v.y) / 2) * innerHeight]
}

export default function CameraRig() {
  const { camera, size } = useThree()
  const cur = useRef({ pos: new THREE.Vector3(60, 14, 50), tgt: new THREE.Vector3(0, 2, 0), shift: [0, 0], roof: 0 })
  const pointer = useRef([0, 0])
  if (import.meta.env.DEV) window.__railora = { camera, size, useStore, seatScreen }

  useFrame((state, dt) => {
    dt = Math.min(dt, 0.1)
    const st = useStore.getState()
    const p = THREE.MathUtils.clamp(st.progress, 0, SHOT_COUNT - 1)
    const i = Math.min(Math.floor(p), SHOT_COUNT - 2)
    const t = smooth(p - i)

    const resolve = (k) => {
      const s = SHOTS[k]
      if (k === SHOT_COUNT - 1) return { ...s, ...bookingShot(camera, size, st.coach) }
      if (k === 3 && st.focusCoach) {
        const x = COACHES[st.focusCoach].x
        return { ...s, pos: [x, 40, 12], tgt: [x, 1, 0.5], shift: [0, size.width > 860 ? size.height * 0.02 : 0] }
      }
      // pull back on portrait screens so the train still fits
      const a = size.width / size.height
      const f = a < 1 ? 1 + (1 - a) * 1.25 : 1
      const pos = s.pos.map((v, j) => s.tgt[j] + (v - s.tgt[j]) * f)
      // on wide screens, push the hero subject to the right of the headline
      const shift = size.width > 860 ? [size.width * SIDE[k], k === 3 ? -size.height * 0.05 : 0] : [0, size.height * (k === 3 ? 0.3 : 0.29)]
      return { ...s, pos, shift }
    }
    const A = resolve(i)
    const B = resolve(i + 1)

    v1.fromArray(A.pos).lerp(v2.fromArray(B.pos), t)
    const tgt = new THREE.Vector3().fromArray(A.tgt).lerp(v2.fromArray(B.tgt), t)

    // gentle pointer parallax outside of booking
    const par = 1 - (i === SHOT_COUNT - 2 ? t : 0)
    pointer.current[0] = THREE.MathUtils.damp(pointer.current[0], state.pointer.x, 3, dt)
    pointer.current[1] = THREE.MathUtils.damp(pointer.current[1], state.pointer.y, 3, dt)
    if (!st.booking) {
      v1.x += pointer.current[0] * 1.2 * par
      v1.y += pointer.current[1] * 0.6 * par
    }

    const k = 1 - Math.exp(-dt * 3.2)
    cur.current.pos.lerp(v1, k)
    cur.current.tgt.lerp(tgt, k)
    camera.position.copy(cur.current.pos)
    camera.lookAt(cur.current.tgt)

    // shift the projection so the subject sits beside the booking panel
    const sx = A.shift[0] + (B.shift[0] - A.shift[0]) * t
    const sy = A.shift[1] + (B.shift[1] - A.shift[1]) * t
    cur.current.shift[0] += (sx - cur.current.shift[0]) * k
    cur.current.shift[1] += (sy - cur.current.shift[1]) * k
    const [ox, oy] = cur.current.shift
    if (Math.abs(ox) > 0.5 || Math.abs(oy) > 0.5) {
      camera.setViewOffset(size.width, size.height, ox, oy, size.width, size.height)
    } else if (camera.view?.enabled) {
      camera.clearViewOffset()
    }

    // roofs and train speed follow the chapter
    const roof = A.roof + (B.roof - A.roof) * t
    cur.current.roof += (roof - cur.current.roof) * (1 - Math.exp(-dt * 4))
    sceneState.roof = cur.current.roof
    motion.target = A.speed + (B.speed - A.speed) * t
  })
  return null
}
