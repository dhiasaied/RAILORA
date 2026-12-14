import { memo } from 'react'
import { M } from './materials'
import { Box, RBox, Cyl, Bogie, Buffers } from './parts'

const DECK = 1.75

function Handrail({ x0, x1, z, h = 1.0 }) {
  const posts = []
  for (let x = x0; x <= x1 + 0.01; x += 1.6) posts.push(x)
  return (
    <group>
      <Box p={[(x0 + x1) / 2, DECK + h, z]} s={[x1 - x0, 0.05, 0.05]} m={M.black} shadow={false} />
      <Box p={[(x0 + x1) / 2, DECK + h * 0.55, z]} s={[x1 - x0, 0.04, 0.04]} m={M.black} shadow={false} />
      {posts.map((x) => (
        <Box key={x} p={[x, DECK + h / 2, z]} s={[0.05, h, 0.05]} m={M.black} shadow={false} />
      ))}
    </group>
  )
}

function Stripe({ x0, x1, y, w }) {
  // white livery band on both sides
  return (
    <>
      <Box p={[(x0 + x1) / 2, y, w / 2 + 0.012]} s={[x1 - x0, 0.16, 0.02]} m={M.white} shadow={false} />
      <Box p={[(x0 + x1) / 2, y, -w / 2 - 0.012]} s={[x1 - x0, 0.16, 0.02]} m={M.white} shadow={false} />
    </>
  )
}

function Locomotive(props) {
  return (
    <group {...props}>
      {/* underframe & deck */}
      <Box p={[0, DECK - 0.18, 0]} s={[18, 0.36, 2.95]} m={M.dark} />
      <Box p={[0, DECK - 0.36, 1.5]} s={[18, 0.08, 0.06]} m={M.yellow} shadow={false} />
      <Box p={[0, DECK - 0.36, -1.5]} s={[18, 0.08, 0.06]} m={M.yellow} shadow={false} />

      {/* long hood */}
      <RBox p={[-2.7, DECK + 1.1, 0]} s={[12, 2.2, 2.3]} m={M.red} radius={0.14} />
      {/* louvres along the hood */}
      {[-7.6, -6.2, -4.8, -3.4, -2.0, -0.6, 0.8, 2.2].map((x) => (
        <group key={x}>
          <Box p={[x, DECK + 1.25, 1.16]} s={[0.9, 0.9, 0.03]} m={M.redDeep} shadow={false} />
          <Box p={[x, DECK + 1.25, -1.16]} s={[0.9, 0.9, 0.03]} m={M.redDeep} shadow={false} />
        </group>
      ))}
      {/* roof equipment */}
      <Box p={[-6.3, DECK + 2.3, 0]} s={[2.6, 0.22, 1.9]} m={M.dark} />
      {[-7.1, -5.5].map((x) => (
        <group key={x}>
          <Cyl p={[x, DECK + 2.45, 0]} r={0.62} h={0.1} m={M.black} seg={24} />
          <Box p={[x, DECK + 2.51, 0]} s={[1.1, 0.03, 0.12]} m={M.steel} shadow={false} />
        </group>
      ))}
      <Cyl p={[-1.6, DECK + 2.45, 0]} r={0.2} h={0.5} m={M.black} />
      <Box p={[0.6, DECK + 2.26, 0]} s={[3.2, 0.14, 1.6]} m={M.silverDark} />

      {/* cab */}
      <RBox p={[4.9, DECK + 1.42, 0]} s={[3.4, 2.84, 2.95]} m={M.red} radius={0.14} />
      <Box p={[4.9, DECK + 2.9, 0]} s={[3.6, 0.14, 3.05]} m={M.dark} />
      {/* cab windows: front, rear, sides */}
      <Box p={[6.61, DECK + 2.15, 0.65]} s={[0.04, 0.85, 1.05]} m={M.glass} shadow={false} />
      <Box p={[6.61, DECK + 2.15, -0.65]} s={[0.04, 0.85, 1.05]} m={M.glass} shadow={false} />
      <Box p={[6.63, DECK + 2.15, 0]} s={[0.05, 0.95, 0.12]} m={M.red} shadow={false} />
      <Box p={[3.19, DECK + 2.15, 0]} s={[0.04, 0.8, 1.6]} m={M.glass} shadow={false} />
      {[1.49, -1.49].map((z) => (
        <group key={z}>
          <Box p={[5.4, DECK + 2.1, z]} s={[1.5, 0.8, 0.03]} m={M.glass} shadow={false} />
          <Box p={[3.9, DECK + 1.6, z]} s={[0.75, 1.8, 0.03]} m={M.redDeep} shadow={false} />
          {/* nameplate */}
          <Box p={[5.4, DECK + 1.25, z * 1.005]} s={[1.0, 0.26, 0.02]} m={M.brass} shadow={false} />
        </group>
      ))}
      {/* cab headlights & number boxes */}
      {[0.55, -0.55].map((z) => (
        <group key={z}>
          <Box p={[6.64, DECK + 2.74, z]} s={[0.05, 0.16, 0.56]} m={M.black} shadow={false} />
          <Cyl p={[6.66, DECK + 2.74, z * 0.25 + z * 0.75]} r={0.08} h={0.04} rot={[0, 0, Math.PI / 2]} m={M.headlight} shadow={false} />
        </group>
      ))}

      {/* short nose */}
      <RBox p={[7.75, DECK + 0.75, 0]} s={[2.3, 1.5, 2.05]} m={M.red} radius={0.12} />
      {/* chevron on the nose */}
      {[1, -1].map((s) => (
        <Box key={s} p={[8.91, DECK + 0.95, s * 0.4]} s={[0.02, 0.13, 1.0]} r={[s * 0.55, 0, 0]} m={M.white} shadow={false} />
      ))}
      <Cyl p={[8.92, DECK + 0.4, 0]} r={0.16} h={0.04} rot={[0, 0, Math.PI / 2]} m={M.headlight} shadow={false} />
      <Cyl p={[8.92, DECK + 0.4, 0]} r={0.22} h={0.02} rot={[0, 0, Math.PI / 2]} m={M.black} shadow={false} />

      {/* livery stripe */}
      <Stripe x0={-8.7} x1={3.2} y={DECK + 0.62} w={2.3} />
      <Stripe x0={3.2} x1={6.6} y={DECK + 0.62} w={2.95} />
      <Stripe x0={6.6} x1={8.9} y={DECK + 0.62} w={2.05} />

      {/* handrails */}
      <Handrail x0={-8.6} x1={3.0} z={1.42} />
      <Handrail x0={-8.6} x1={3.0} z={-1.42} />
      <Handrail x0={6.8} x1={8.8} z={1.3} />
      <Handrail x0={6.8} x1={8.8} z={-1.3} />
      <Box p={[8.95, DECK + 1.0, 0]} s={[0.05, 0.05, 2.6]} m={M.black} shadow={false} />

      {/* steps with safety yellow */}
      {[8.6, -8.6].map((x) =>
        [1.38, -1.38].map((z) => (
          <group key={`${x}${z}`}>
            <Box p={[x, DECK - 0.55, z]} s={[0.6, 0.05, 0.3]} m={M.yellow} />
            <Box p={[x, DECK - 0.95, z]} s={[0.6, 0.05, 0.3]} m={M.yellow} />
          </group>
        )),
      )}

      {/* fuel tank */}
      <RBox p={[-0.6, 1.05, 0]} s={[5.0, 0.75, 2.2]} m={M.dark} radius={0.18} />

      <Bogie x={-5.6} axles={3} spacing={1.55} />
      <Bogie x={5.4} axles={3} spacing={1.55} />
      <Buffers x={9} dir={1} />
      <Buffers x={-9} dir={-1} />
    </group>
  )
}

export default memo(Locomotive)
