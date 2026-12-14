import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useStore } from '../store'
import { LAYOUTS, occupied } from '../data/seats'
import { M } from './materials'
import { seatBody, seatHead, mattress } from './seatGeometry'

const COLORS = {
  seat: { free: '#E9DDC9', hover: '#F6E3B8', selected: '#C08A2E', taken: '#7F7973' },
  berth: { free: '#8E1B2A', hover: '#C24A52', selected: '#C99836', taken: '#7F7973' },
}

const tmpM = new THREE.Matrix4()
const tmpQ = new THREE.Quaternion()
const tmpP = new THREE.Vector3()
const tmpS = new THREE.Vector3()
const up = new THREE.Vector3(0, 1, 0)
const col = new THREE.Color()

export default function Seats({ coach }) {
  const seats = LAYOUTS[coach]
  const isBerth = coach === 'C'
  const body = useRef()
  const head = useRef()

  const geo = useMemo(() => {
    if (isBerth) return { body: mattress() }
    const w = coach === 'A' ? 0.5 : 0.47
    return coach === 'A' ? { body: seatBody(w, false), head: seatHead(w) } : { body: seatBody(w, true) }
  }, [coach, isBerth])

  const direction = useStore((s) => s.direction)
  const outDate = useStore((s) => s.outDate)
  const selected = useStore((s) => s.selected)
  const hover = useStore((s) => s.hover)
  const lowerMode = useStore((s) => isBerth && s.booking && s.coach === 'C' && s.berthLevel === 'lower')
  const taken = useMemo(() => occupied(coach, direction, outDate), [coach, direction, outDate])

  // matrices
  useLayoutEffect(() => {
    seats.forEach((s, i) => {
      const hide = lowerMode && s.level === 'upper'
      tmpP.set(s.x, s.y, s.z)
      tmpQ.setFromAxisAngle(up, s.rot)
      tmpS.setScalar(hide ? 0.0001 : 1)
      tmpM.compose(tmpP, tmpQ, tmpS)
      body.current.setMatrixAt(i, tmpM)
      head.current?.setMatrixAt(i, tmpM)
    })
    body.current.instanceMatrix.needsUpdate = true
    body.current.computeBoundingSphere()
    if (head.current) head.current.instanceMatrix.needsUpdate = true
  }, [seats, lowerMode])

  // colours
  useLayoutEffect(() => {
    const pal = isBerth ? COLORS.berth : COLORS.seat
    const sel = new Set(selected.map((s) => s.id))
    seats.forEach((s, i) => {
      let c = pal.free
      if (taken.has(s.id)) c = pal.taken
      else if (sel.has(s.id)) c = pal.selected
      else if (hover?.id === s.id) c = pal.hover
      body.current.setColorAt(i, col.set(c))
    })
    body.current.instanceColor.needsUpdate = true
  }, [seats, taken, selected, hover, isBerth])

  const pick = (e) => {
    const st = useStore.getState()
    if (!st.booking || st.coach !== coach) return null
    const s = seats[e.instanceId]
    if (!s) return null
    if (isBerth && s.level !== st.berthLevel) return null
    return s
  }

  const handlers = {
    onPointerMove: (e) => {
      const s = pick(e)
      if (!s) return
      e.stopPropagation()
      const st = useStore.getState()
      if (st.hover?.id !== s.id) st.set({ hover: { ...s, taken: taken.has(s.id) } })
      document.body.style.cursor = taken.has(s.id) ? 'not-allowed' : 'pointer'
    },
    onPointerOut: () => {
      useStore.getState().set({ hover: null })
      document.body.style.cursor = ''
    },
    onClick: (e) => {
      const s = pick(e)
      if (!s) return
      e.stopPropagation()
      const st = useStore.getState()
      if (taken.has(s.id)) {
        st.notify(`${s.label} is already taken.`)
        return
      }
      st.toggleSeat({ id: s.id, num: s.num, label: s.label, detail: s.detail, coach })
    },
  }

  return (
    <group>
      <instancedMesh
        ref={body}
        args={[geo.body, M.seat, seats.length]}
        castShadow
        receiveShadow
        {...handlers}
      />
      {geo.head && <instancedMesh ref={head} args={[geo.head, M.headrest, seats.length]} castShadow raycast={() => null} />}
    </group>
  )
}
