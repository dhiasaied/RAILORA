// Seat and berth layouts in coach-local coordinates (metres).
// +x points toward the locomotive, z < 0 is the left side of the coach.
import { COACHES } from './trip'

export const FLOOR = 1.65

function firstClass() {
  const seats = []
  const bays = 8
  const pitch = 2.3
  let n = 1
  for (let b = 0; b < bays; b++) {
    const c = -((bays - 1) * pitch) / 2 + b * pitch
    const cols = [
      { z: -1.02, side: 'Window' },
      { z: -0.5, side: 'Aisle' },
      { z: 0.98, side: 'Solo' },
    ]
    for (const dir of [1, -1]) {
      for (const col of cols) {
        seats.push({
          id: `A-${n}`,
          coach: 'A',
          num: n,
          label: `Seat ${n}`,
          detail: `${col.side} · ${dir === 1 ? 'Facing forward' : 'Facing back'}`,
          x: c - dir * 0.66,
          y: FLOOR,
          z: col.z,
          rot: dir === 1 ? 0 : Math.PI,
        })
        n++
      }
    }
  }
  return seats
}

function secondClass() {
  const seats = []
  const rows = 18
  const pitch = 0.95
  const letters = [
    { l: 'A', z: -1.05, side: 'Window' },
    { l: 'B', z: -0.56, side: 'Aisle' },
    { l: 'C', z: 0.56, side: 'Aisle' },
    { l: 'D', z: 1.05, side: 'Window' },
  ]
  for (let r = 0; r < rows; r++) {
    const x = ((rows - 1) * pitch) / 2 - r * pitch
    for (const s of letters) {
      const label = `${r + 1}${s.l}`
      seats.push({ id: `B-${label}`, coach: 'B', num: label, label: `Seat ${label}`, detail: `Row ${r + 1} · ${s.side}`, x, y: FLOOR, z: s.z, rot: 0 })
    }
  }
  return seats
}

export const COMPARTMENTS = 8
export const COMP_PITCH = 2.25

function sleeper() {
  const berths = []
  let n = 1
  for (let k = 0; k < COMPARTMENTS; k++) {
    const c = ((COMPARTMENTS - 1) * COMP_PITCH) / 2 - k * COMP_PITCH
    for (const level of ['lower', 'upper']) {
      for (const side of [1, -1]) {
        berths.push({
          id: `C-${n}`,
          coach: 'C',
          num: n,
          label: `Berth ${n}`,
          detail: `Compartment ${k + 1} · ${level === 'upper' ? 'Upper' : 'Lower'}`,
          level,
          x: c + side * 0.66,
          y: FLOOR + (level === 'upper' ? 1.5 : 0.42),
          z: -0.42,
          rot: 0,
        })
        n++
      }
    }
  }
  return berths
}

export const LAYOUTS = { A: firstClass(), B: secondClass(), C: sleeper() }

export function seatWorld(seat) {
  return [COACHES[seat.coach].x + seat.x, seat.y, seat.z]
}

// Deterministic occupancy so each departure looks consistent.
function hash(str) {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function mulberry(a) {
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function occupied(coach, route, date) {
  const rnd = mulberry(hash(`${coach}|${route}|${date}`))
  const rate = 0.28 + rnd() * 0.22
  const set = new Set()
  for (const s of LAYOUTS[coach]) if (rnd() < rate) set.add(s.id)
  return set
}
