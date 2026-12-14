import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { M } from './materials'
import { motion, wrap, RAIL_TOP } from './motion'

const dummy = new THREE.Object3D()

function rng(seed) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

// Instanced props that slide past and wrap around a span of track.
function Scroller({ geometry, material, items, span, x0, shadow = false }) {
  const ref = useRef()
  useFrame(() => {
    const m = ref.current
    if (!m) return
    for (let i = 0; i < items.length; i++) {
      const it = items[i]
      dummy.position.set(x0 + wrap(it.x - motion.offset, span), it.y, it.z)
      dummy.rotation.set(it.rx || 0, it.ry || 0, it.rz || 0)
      dummy.scale.set(it.sx ?? it.s ?? 1, it.sy ?? it.s ?? 1, it.sz ?? it.s ?? 1)
      dummy.updateMatrix()
      m.setMatrixAt(i, dummy.matrix)
    }
    m.instanceMatrix.needsUpdate = true
  })
  return <instancedMesh ref={ref} args={[geometry, material, items.length]} castShadow={shadow} receiveShadow frustumCulled={false} />
}

function Track() {
  const span = 240
  const x0 = -150
  const ties = useMemo(() => Array.from({ length: 320 }, (_, i) => ({ x: i * 0.75, y: RAIL_TOP - 0.15, z: 0 })), [])
  const tieGeo = useMemo(() => new THREE.BoxGeometry(0.26, 0.14, 2.6), [])
  return (
    <group>
      <Scroller geometry={tieGeo} material={M.sleeperTie} items={ties} span={span} x0={x0} />
      {[0.72, -0.72].map((z) => (
        <mesh key={z} position={[-40, RAIL_TOP - 0.05, z]} material={M.rail} receiveShadow>
          <boxGeometry args={[400, 0.1, 0.08]} />
        </mesh>
      ))}
      <mesh position={[-40, 0.21, 0]} material={M.ballast} receiveShadow>
        <boxGeometry args={[400, 0.42, 3.6]} />
      </mesh>
      <mesh position={[-40, 0.08, 0]} material={M.ballast} receiveShadow>
        <boxGeometry args={[400, 0.16, 4.8]} />
      </mesh>
    </group>
  )
}

function Poles() {
  const span = 288
  const items = useMemo(() => Array.from({ length: 16 }, (_, i) => ({ x: i * 18, y: 3.5, z: -5.2 })), [])
  const arms = useMemo(() => items.map((p) => ({ ...p, y: 6.6 })), [items])
  const pole = useMemo(() => new THREE.CylinderGeometry(0.1, 0.13, 7, 8), [])
  const arm = useMemo(() => new THREE.BoxGeometry(0.1, 0.1, 1.4), [])
  return (
    <>
      <Scroller geometry={pole} material={M.pole} items={items} span={span} x0={-180} shadow />
      <Scroller geometry={arm} material={M.pole} items={arms} span={span} x0={-180} />
    </>
  )
}

function Vegetation({ low }) {
  const span = 420
  const x0 = -260
  const data = useMemo(() => {
    const r = rng(7)
    const trees = []
    const shrubs = []
    const rocks = []
    const side = () => (r() < 0.5 ? -1 : 1)
    for (let i = 0; i < (low ? 50 : 90); i++) {
      const sd = side()
      // keep the camera side clear so props never sweep across the text
      const z = sd > 0 ? 34 + r() * 50 : -(10 + r() * 70)
      const s = 0.8 + r() * 0.9
      trees.push({ x: r() * span, y: 1.2 * s, z, s, ry: r() * 6 })
    }
    for (let i = 0; i < (low ? 90 : 180); i++) {
      const ss = side()
      shrubs.push({ x: r() * span, y: 0.15, z: ss > 0 ? (r() < 0.4 ? 4 + r() * 4 : 30 + r() * 50) : -(4 + r() * 80), s: 0.4 + r() * 0.8, ry: r() * 6 })
    }
    for (let i = 0; i < (low ? 30 : 60); i++) {
      const rs = side()
      rocks.push({ x: r() * span, y: 0.1, z: rs > 0 ? 28 + r() * 40 : -(6 + r() * 60), s: 0.4 + r() * 1.4, ry: r() * 6, rx: r() })
    }
    const trunks = trees.map((t) => ({ ...t, y: 0.6 * t.s, sy: t.s, sx: t.s, sz: t.s }))
    const canopy = trees.map((t) => ({ ...t, y: 1.9 * t.s, sx: 1.25 * t.s, sy: 0.85 * t.s, sz: 1.25 * t.s }))
    return { trunks, canopy, shrubs, rocks }
  }, [low])
  const g = useMemo(
    () => ({
      trunk: new THREE.CylinderGeometry(0.12, 0.2, 1.2, 6),
      canopy: new THREE.IcosahedronGeometry(1.1, 0),
      shrub: new THREE.IcosahedronGeometry(0.6, 0),
      rock: new THREE.DodecahedronGeometry(0.5, 0),
    }),
    [],
  )
  return (
    <>
      <Scroller geometry={g.trunk} material={M.trunk} items={data.trunks} span={span} x0={x0} shadow />
      <Scroller geometry={g.canopy} material={M.olive} items={data.canopy} span={span} x0={x0} shadow />
      <Scroller geometry={g.shrub} material={M.shrub} items={data.shrubs} span={span} x0={x0} />
      <Scroller geometry={g.rock} material={M.rock} items={data.rocks} span={span} x0={x0} />
    </>
  )
}

const PERIOD = 700

function duneHeight(x, z) {
  const az = Math.abs(z)
  const t = Math.min(1, Math.max(0, (az - 40) / 70))
  const mask = t * t * (3 - 2 * t)
  if (mask === 0) return 0
  const k = (n) => (n * Math.PI * 2) / PERIOD
  const h =
    9 * (0.5 + 0.5 * Math.sin(k(3) * x + z * 0.012)) +
    6 * (0.5 + 0.5 * Math.sin(k(7) * x - z * 0.03 + 1.3)) +
    3 * (0.5 + 0.5 * Math.sin(k(13) * x + z * 0.05 + 0.4)) +
    az * 0.03
  return h * mask
}

function Dunes({ low }) {
  const ref = useRef()
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(2100, 640, low ? 140 : 210, low ? 48 : 72)
    g.rotateX(-Math.PI / 2)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) p.setY(i, duneHeight(p.getX(i), p.getZ(i)))
    g.computeVertexNormals()
    return g
  }, [low])
  useFrame(() => {
    if (ref.current) ref.current.position.x = -wrap(motion.offset, PERIOD) + PERIOD / 2
  })
  return <mesh ref={ref} geometry={geo} material={M.sand} receiveShadow />
}

function Mountains() {
  const peaks = useMemo(() => {
    const r = rng(42)
    return Array.from({ length: 14 }, (_, i) => ({
      x: -420 + i * 62 + r() * 30,
      z: -300 - r() * 60,
      h: 40 + r() * 50,
      w: 60 + r() * 60,
    }))
  }, [])
  return (
    <group>
      {peaks.map((p, i) => (
        <mesh key={i} position={[p.x, p.h / 2 - 2, p.z]} material={M.mountain}>
          <coneGeometry args={[p.w, p.h, 5 + (i % 3)]} />
        </mesh>
      ))}
    </group>
  )
}

export default function World({ low }) {
  const sun = useRef()
  useLayoutEffect(() => {
    sun.current?.lookAt(0, 0, 0)
  }, [])
  return (
    <group>
      <Dunes low={low} />
      <Track />
      <Poles />
      <Vegetation low={low} />
      <Mountains />
      <mesh ref={sun} position={[-140, 60, -420]} material={M.sun}>
        <circleGeometry args={[26, 48]} />
      </mesh>
    </group>
  )
}
