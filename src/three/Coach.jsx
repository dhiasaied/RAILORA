import { memo, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { M } from './materials'
import { Box, Bogie, Buffers } from './parts'
import { sceneState } from './scene'
import { FLOOR, COMPARTMENTS, COMP_PITCH } from '../data/seats'
import Seats from './Seats'
import { useStore } from '../store'

const L = 22
const W = 3
const WALL_BOTTOM = 1.55
const WIN_BOTTOM = 2.55
const WIN_TOP = 3.55
const WALL_TOP = 4.2
const WINDOWS = 8
const WIN_W = 1.9
const PILLAR = 0.55
const SPAN = WINDOWS * WIN_W + (WINDOWS + 1) * PILLAR
const END = L / 2

// Box materials per face: +x, -x, +y, -y, +z, -z
const wallMats = (side) =>
  side > 0
    ? [M.silver, M.silver, M.silver, M.silver, M.silver, M.cream]
    : [M.silver, M.silver, M.silver, M.silver, M.cream, M.silver]

export const pillarXs = Array.from({ length: WINDOWS + 1 }, (_, i) => -SPAN / 2 + PILLAR / 2 + i * (WIN_W + PILLAR))
export const windowXs = Array.from({ length: WINDOWS }, (_, i) => -SPAN / 2 + PILLAR + WIN_W / 2 + i * (WIN_W + PILLAR))

function SideWall({ side }) {
  const z = side * (W / 2)
  const mats = useMemo(() => wallMats(side), [side])
  const seg = (x, y, sx, sy, key) => (
    <mesh key={key} position={[x, y, z]} material={mats} castShadow receiveShadow>
      <boxGeometry args={[sx, sy, 0.08]} />
    </mesh>
  )
  const endW = END - SPAN / 2
  return (
    <group>
      {seg(0, (WALL_BOTTOM + WIN_BOTTOM) / 2, L, WIN_BOTTOM - WALL_BOTTOM, 'low')}
      {/* livery */}
      <Box p={[0, 2.28, z + side * 0.05]} s={[L - 0.1, 0.24, 0.02]} m={M.red} shadow={false} />
      <Box p={[0, 2.44, z + side * 0.05]} s={[L - 0.1, 0.03, 0.02]} m={M.brass} shadow={false} />
      <Cutaway>
      {seg(0, (WIN_TOP + WALL_TOP) / 2, L, WALL_TOP - WIN_TOP, 'top')}
      {pillarXs.map((x, i) => seg(x, (WIN_BOTTOM + WIN_TOP) / 2, PILLAR, WIN_TOP - WIN_BOTTOM, `p${i}`))}
      {seg(END - endW / 2, (WIN_BOTTOM + WIN_TOP) / 2, endW, WIN_TOP - WIN_BOTTOM, 'e1')}
      {seg(-END + endW / 2, (WIN_BOTTOM + WIN_TOP) / 2, endW, WIN_TOP - WIN_BOTTOM, 'e2')}
      {windowXs.map((x) => (
        <mesh key={x} position={[x, (WIN_BOTTOM + WIN_TOP) / 2, z]} material={M.coachGlass}>
          <boxGeometry args={[WIN_W, WIN_TOP - WIN_BOTTOM, 0.02]} />
        </mesh>
      ))}
      {/* doors */}
      {[END - 0.48, -END + 0.48].map((x) => (
        <group key={x}>
          <Box p={[x, 2.9, z + side * 0.045]} s={[0.72, 2.5, 0.02]} m={M.silverDark} shadow={false} />
          <Box p={[x, 3.25, z + side * 0.058]} s={[0.4, 0.7, 0.02]} m={M.glass} shadow={false} />
        </group>
      ))}
      {/* curtains (inside) */}
      {pillarXs.map((x) => (
        <Box key={`c${x}`} p={[x, (WIN_BOTTOM + WIN_TOP) / 2, z - side * 0.07]} s={[PILLAR + 0.32, WIN_TOP - WIN_BOTTOM + 0.05, 0.05]} m={M.curtain} shadow={false} />
      ))}
      </Cutaway>
    </group>
  )
}

// Everything above the window sill sinks away when the roof lifts, for a clean view from above.
function Cutaway({ children }) {
  const ref = useRef()
  useFrame(() => {
    const g = ref.current
    if (!g) return
    const k = THREE.MathUtils.clamp(sceneState.roof * 1.15, 0, 1)
    g.scale.y = Math.max(0.001, 1 - k)
    g.visible = k < 0.995
  })
  return (
    <group position={[0, WIN_BOTTOM, 0]}>
      <group ref={ref}>
        <group position={[0, -WIN_BOTTOM, 0]}>{children}</group>
      </group>
    </group>
  )
}

function Roof() {
  const ref = useRef()
  useFrame(() => {
    const r = ref.current
    if (!r) return
    const k = sceneState.roof
    r.position.y = k * 7
    r.visible = k < 0.96
  })
  return (
    <group ref={ref}>
      <mesh position={[0, WALL_TOP, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.32]} material={M.silverDark} castShadow>
        <cylinderGeometry args={[W / 2 + 0.02, W / 2 + 0.02, L, 28, 1, false]} />
      </mesh>
      {[-7, -2.5, 2.5, 7].map((x) => (
        <Box key={x} p={[x, WALL_TOP + 0.5, 0]} s={[1.0, 0.12, 0.7]} m={M.dark} />
      ))}
      {/* interior: luggage racks and light strips */}
      <Box p={[0, WALL_TOP - 0.12, 0]} s={[L - 2, 0.03, 0.16]} m={M.lamp} shadow={false} />
      <Box p={[0, WIN_TOP + 0.12, 1.25]} s={[SPAN - 0.4, 0.04, 0.38]} m={M.silver} shadow={false} />
      <Box p={[0, WIN_TOP + 0.12, -1.25]} s={[SPAN - 0.4, 0.04, 0.38]} m={M.silver} shadow={false} />
    </group>
  )
}

function FirstInterior() {
  const bays = 8
  const pitch = 2.3
  const cs = Array.from({ length: bays }, (_, b) => -((bays - 1) * pitch) / 2 + b * pitch)
  return (
    <group>
      <Box p={[0, FLOOR + 0.006, 0]} s={[SPAN, 0.01, W - 0.12]} m={M.carpet} shadow={false} />
      {cs.map((c) => (
        <group key={c}>
          <Box p={[c, FLOOR + 0.74, -0.78]} s={[0.62, 0.05, 1.0]} m={M.table} />
          <Box p={[c, FLOOR + 0.37, -0.78]} s={[0.08, 0.72, 0.08]} m={M.steel} />
          <Box p={[c, FLOOR + 0.74, 1.08]} s={[0.62, 0.05, 0.56]} m={M.table} />
          <Box p={[c, FLOOR + 0.37, 1.08]} s={[0.08, 0.72, 0.08]} m={M.steel} />
        </group>
      ))}
    </group>
  )
}

function SecondInterior() {
  return (
    <group>
      <Box p={[0, FLOOR + 0.006, 0]} s={[SPAN + 0.8, 0.01, 0.62]} m={M.carpet} shadow={false} />
    </group>
  )
}

function SleeperInterior() {
  const cs = Array.from({ length: COMPARTMENTS }, (_, k) => ((COMPARTMENTS - 1) * COMP_PITCH) / 2 - k * COMP_PITCH)
  const H = 2.35
  const wallZ = 0.6
  const lower = useStore((st) => st.booking && st.coach === 'C' && st.berthLevel === 'lower')
  return (
    <group>
      <Box p={[0, FLOOR + 0.006, 1.0]} s={[SPAN + 0.8, 0.01, 0.75]} m={M.carpet} shadow={false} />
      {/* partitions between compartments */}
      {[...cs.map((c) => c + COMP_PITCH / 2), cs[cs.length - 1] - COMP_PITCH / 2].map((x) => (
        <Box key={x} p={[x, FLOOR + H / 2, (wallZ - W / 2 + 0.05) / 2]} s={[0.06, H, wallZ + W / 2 - 0.05]} m={M.cream} />
      ))}
      {cs.map((c) => (
        <group key={c}>
          {/* corridor wall with a door gap */}
          <Box p={[c - 0.55, FLOOR + H / 2, wallZ]} s={[COMP_PITCH - 1.1, H, 0.05]} m={M.cream} />
          <Box p={[c + 0.86, FLOOR + H / 2, wallZ]} s={[0.53, H, 0.05]} m={M.cream} />
          <Box p={[c + 0.33, FLOOR + H - 0.15, wallZ]} s={[0.55, 0.3, 0.05]} m={M.cream} />
          {/* window table */}
          <Box p={[c, FLOOR + 0.78, -1.32]} s={[0.5, 0.04, 0.28]} m={M.table} />
          {/* lower bunk bases + upper bunk frames */}
          {[1, -1].map((s) => (
            <group key={s} position={[c + s * 0.66, 0, -0.42]}>
              <Box p={[0, FLOOR + 0.2, 0]} s={[0.76, 0.36, 1.9]} m={M.cream} />
              <group visible={!lower}>
                <Box p={[0, FLOOR + 1.38, 0]} s={[0.78, 0.05, 1.92]} m={M.berthFrame} />
                <Box p={[-s * 0.0, FLOOR + 1.62, 0.95]} s={[0.78, 0.38, 0.05]} m={M.wood} />
              </group>
            </group>
          ))}
          {/* ladder */}
          <Box p={[c, FLOOR + 0.95, 0.5]} s={[0.04, 1.9, 0.04]} m={M.berthFrame} />
          <Box p={[c, FLOOR + 0.95, 0.2]} s={[0.04, 1.9, 0.04]} m={M.berthFrame} />
        </group>
      ))}
    </group>
  )
}

function Coach({ id, kind, x }) {
  return (
    <group position={[x, 0, 0]}>
      {/* underframe */}
      <Box p={[0, 1.42, 0]} s={[L - 0.4, 0.26, W - 0.2]} m={M.dark} />
      <Box p={[1.5, 1.08, 0]} s={[5, 0.5, 1.8]} m={M.black} />
      <Box p={[-3.8, 1.1, 0.4]} s={[1.6, 0.45, 1.0]} m={M.black} />
      <Bogie x={7.6} axles={2} spacing={2.5} />
      <Bogie x={-7.6} axles={2} spacing={2.5} />
      <Buffers x={END} dir={1} />
      <Buffers x={-END} dir={-1} />
      {/* gangway bellows */}
      <Box p={[END + 0.22, 2.9, 0]} s={[0.44, 2.5, 1.7]} m={M.black} />

      {/* floor & shell */}
      <Box p={[0, FLOOR - 0.05, 0]} s={[L - 0.1, 0.1, W - 0.05]} m={M.floor} />
      <SideWall side={1} />
      <SideWall side={-1} />
      {[END - 0.04, -END + 0.04].map((ex) => (
        <Cutaway key={ex}>
          <Box p={[ex, (WALL_BOTTOM + WALL_TOP) / 2, 1.05]} s={[0.08, WALL_TOP - WALL_BOTTOM, 0.9]} m={M.silver} />
          <Box p={[ex, (WALL_BOTTOM + WALL_TOP) / 2, -1.05]} s={[0.08, WALL_TOP - WALL_BOTTOM, 0.9]} m={M.silver} />
          <Box p={[ex, 3.95, 0]} s={[0.08, 0.5, 1.2]} m={M.silver} />
          <Box p={[ex, 2.65, 0]} s={[0.04, 2.2, 1.2]} m={M.glass} shadow={false} />
        </Cutaway>
      ))}
      {/* coach letter plate */}
      {[1, -1].map((s) => (
        <Box key={s} p={[END - 1.4, 3.85, s * 1.552]} s={[0.42, 0.42, 0.02]} m={M.brass} shadow={false} />
      ))}

      {kind === 'first' && <FirstInterior />}
      {kind === 'second' && <SecondInterior />}
      {kind === 'sleeper' && <SleeperInterior />}
      <Seats coach={id} />

      <Roof />
    </group>
  )
}

export default memo(Coach)
export const COACH_LENGTH = L
export const COACH_WIDTH = W
