import { Suspense, useLayoutEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Html, AdaptiveDpr, PerformanceMonitor } from '@react-three/drei'
import * as THREE from 'three'
import { useState } from 'react'
import Locomotive from './Locomotive'
import Coach from './Coach'
import World from './World'
import CameraRig from './CameraRig'
import { motion, WHEEL_R } from './motion'
import { COACHES, COACH_ORDER } from '../data/trip'
import { useStore } from '../store'
import { seatWorld } from '../data/seats'

const SKY = '#EDC9A0'

function MotionDriver() {
  useFrame((_, dt) => {
    dt = Math.min(dt, 0.05)
    motion.speed = THREE.MathUtils.damp(motion.speed, motion.target, 0.9, dt)
    motion.offset += motion.speed * dt
    motion.wheel += (motion.speed * dt) / WHEEL_R
    motion.time += dt
  })
  return null
}

function Train() {
  const ref = useRef()
  useFrame(() => {
    // faint ride motion, scaled by speed
    const s = Math.min(1, motion.speed / 16)
    if (ref.current) {
      ref.current.position.y = Math.sin(motion.time * 7.3) * 0.008 * s
      ref.current.rotation.x = Math.sin(motion.time * 2.1) * 0.0025 * s
    }
  })
  return (
    <group ref={ref}>
      <Locomotive position={[1, 0, 0]} />
      {COACH_ORDER.map((id) => (
        <Coach key={id} id={id} kind={COACHES[id].kind} x={COACHES[id].x} />
      ))}
    </group>
  )
}

function SeatTooltip() {
  const hover = useStore((s) => s.hover)
  const booking = useStore((s) => s.booking)
  if (!hover || !booking) return null
  const [x, y, z] = seatWorld(hover)
  return (
    <Html position={[x, y + 1.6, z]} center zIndexRange={[20, 10]} style={{ pointerEvents: 'none' }}>
      <div className={`seat-tip ${hover.taken ? 'is-taken' : ''}`}>
        <strong>{hover.label}</strong>
        <span>{hover.taken ? 'Occupied' : hover.detail}</span>
      </div>
    </Html>
  )
}

function CoachLabels() {
  const booking = useStore((s) => s.booking)
  const progress = useStore((s) => s.progress)
  const coach = useStore((s) => s.coach)
  const show = booking || (progress > 2.7 && progress < 3.4)
  if (!show) return null
  return COACH_ORDER.map((id) => (
    <Html key={id} position={[COACHES[id].x + (booking ? 0 : 0), 5.4, booking ? -2.6 : -2.2]} center zIndexRange={[15, 5]} style={{ pointerEvents: 'none' }}>
      <div className={`coach-tag ${booking && coach === id ? 'is-active' : ''}`}>
        <b>{id}</b>
        {COACHES[id].short}
      </div>
    </Html>
  ))
}

function Lights({ shadowSize }) {
  const light = useRef()
  const scene = useThree((s) => s.scene)
  useLayoutEffect(() => {
    const l = light.current
    l.target.position.set(-32, 0, 0)
    scene.add(l.target)
    return () => scene.remove(l.target)
  }, [scene])
  return (
    <>
      <hemisphereLight args={['#FFE9CC', '#9C7350', 1.15]} />
      <directionalLight
        ref={light}
        position={[-62, 38, 26]}
        intensity={2.6}
        color="#FFD9A8"
        castShadow
        shadow-mapSize={[shadowSize, shadowSize]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-camera-left={-62}
        shadow-camera-right={62}
        shadow-camera-top={30}
        shadow-camera-bottom={-30}
        shadow-camera-near={1}
        shadow-camera-far={140}
      />
      <directionalLight position={[60, 14, -40]} intensity={0.8} color="#F5B98A" />
    </>
  )
}

export default function Experience({ onReady }) {
  const low = useMemo(() => typeof window !== 'undefined' && (window.innerWidth < 760 || navigator.hardwareConcurrency <= 4), [])
  const [dpr, setDpr] = useState(low ? 1.25 : 1.75)
  return (
    <Canvas
      className="stage"
      shadows={{ type: THREE.PCFSoftShadowMap }}
      dpr={[1, dpr]}
      camera={{ fov: 36, near: 0.3, far: 900, position: [60, 14, 50] }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      onCreated={({ gl, scene }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 1.0
        scene.background = new THREE.Color(SKY)
        scene.fog = new THREE.Fog(SKY, 70, 430)
        requestAnimationFrame(() => onReady?.())
      }}
    >
      <PerformanceMonitor onDecline={() => setDpr(1)} />
      <AdaptiveDpr pixelated={false} />
      <MotionDriver />
      <Lights shadowSize={low ? 1024 : 2048} />
      <Suspense fallback={null}>
        <World low={low} />
        <Train />
      </Suspense>
      <CoachLabels />
      <SeatTooltip />
      <CameraRig />
    </Canvas>
  )
}
