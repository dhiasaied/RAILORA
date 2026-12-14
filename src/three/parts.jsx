import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import { M } from './materials'
import { motion, WHEEL_R, AXLE_Y } from './motion'

export function Box({ p = [0, 0, 0], s = [1, 1, 1], m = M.dark, r, shadow = true }) {
  return (
    <mesh position={p} rotation={r} material={m} castShadow={shadow} receiveShadow>
      <boxGeometry args={s} />
    </mesh>
  )
}

export function RBox({ p, s, m, radius = 0.1 }) {
  return (
    <RoundedBox args={s} radius={radius} smoothness={3} position={p} material={m} castShadow receiveShadow />
  )
}

export function Cyl({ p, r = 0.1, h = 1, m = M.steel, rot, seg = 16, shadow = true }) {
  return (
    <mesh position={p} rotation={rot} material={m} castShadow={shadow}>
      <cylinderGeometry args={[r, r, h, seg]} />
    </mesh>
  )
}

function Wheel({ z }) {
  return (
    <group position={[0, 0, z]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} material={M.steel} castShadow>
        <cylinderGeometry args={[WHEEL_R, WHEEL_R, 0.13, 28]} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, z > 0 ? 0.07 : -0.07]} material={M.dark}>
        <cylinderGeometry args={[WHEEL_R * 0.72, WHEEL_R * 0.72, 0.02, 24]} />
      </mesh>
      {/* spoke bar makes rotation readable */}
      <mesh position={[0, 0, z > 0 ? 0.085 : -0.085]} material={M.steel}>
        <boxGeometry args={[WHEEL_R * 1.3, 0.07, 0.02]} />
      </mesh>
    </group>
  )
}

export function Wheelset({ x }) {
  const ref = useRef()
  useFrame(() => {
    if (ref.current) ref.current.rotation.z = -motion.wheel
  })
  return (
    <group position={[x, AXLE_Y, 0]}>
      <group ref={ref}>
        <Wheel z={0.72} />
        <Wheel z={-0.72} />
        <mesh rotation={[Math.PI / 2, 0, 0]} material={M.dark}>
          <cylinderGeometry args={[0.08, 0.08, 1.6, 10]} />
        </mesh>
      </group>
      {/* axle boxes */}
      <Box p={[0, 0, 0.98]} s={[0.36, 0.34, 0.22]} m={M.dark} />
      <Box p={[0, 0, -0.98]} s={[0.36, 0.34, 0.22]} m={M.dark} />
    </group>
  )
}

export function Bogie({ x, axles = 2, spacing = 2.4, frame = M.dark }) {
  const xs = Array.from({ length: axles }, (_, i) => (i - (axles - 1) / 2) * spacing)
  const len = spacing * (axles - 1) + 1.4
  return (
    <group position={[x, 0, 0]}>
      {xs.map((ax) => (
        <Wheelset key={ax} x={ax} />
      ))}
      {/* side frames */}
      <Box p={[0, AXLE_Y + 0.12, 1.12]} s={[len, 0.32, 0.12]} m={frame} />
      <Box p={[0, AXLE_Y + 0.12, -1.12]} s={[len, 0.32, 0.12]} m={frame} />
      <Box p={[0, AXLE_Y + 0.22, 0]} s={[0.5, 0.2, 2.2]} m={frame} />
      {/* springs */}
      {xs.map((ax) => (
        <group key={`s${ax}`}>
          <Cyl p={[ax, AXLE_Y + 0.38, 1.12]} r={0.12} h={0.22} m={M.yellow} />
          <Cyl p={[ax, AXLE_Y + 0.38, -1.12]} r={0.12} h={0.22} m={M.yellow} />
        </group>
      ))}
    </group>
  )
}

export function Buffers({ x, dir = 1, y = 1.45 }) {
  return (
    <group position={[x, y, 0]}>
      {[0.82, -0.82].map((z) => (
        <group key={z} position={[0, 0, z]}>
          <Cyl p={[dir * 0.18, 0, 0]} r={0.09} h={0.36} rot={[0, 0, Math.PI / 2]} m={M.steel} />
          <Cyl p={[dir * 0.38, 0, 0]} r={0.2} h={0.05} rot={[0, 0, Math.PI / 2]} m={M.black} />
        </group>
      ))}
      <Box p={[dir * 0.25, -0.05, 0]} s={[0.5, 0.22, 0.28]} m={M.black} />
    </group>
  )
}
