import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

function box(w, h, d, x, y, z, rz = 0) {
  const g = new THREE.BoxGeometry(w, h, d)
  if (rz) g.rotateZ(rz)
  g.translate(x, y, z)
  return g
}

const RECLINE = 0.13

// Seat facing +x. Origin = floor under the cushion centre.
export function seatBody(width, withHead) {
  const w = width
  const parts = [
    box(0.3, 0.3, w * 0.6, -0.02, 0.15, 0),
    box(0.52, 0.15, w, 0.02, 0.38, 0),
    box(0.15, 0.74, w, -0.25, 0.8, 0, RECLINE),
    box(0.44, 0.07, 0.07, -0.02, 0.6, w / 2 - 0.02),
    box(0.44, 0.07, 0.07, -0.02, 0.6, -w / 2 + 0.02),
    box(0.06, 0.2, 0.07, 0.18, 0.5, w / 2 - 0.02),
    box(0.06, 0.2, 0.07, 0.18, 0.5, -w / 2 + 0.02),
  ]
  if (withHead) parts.push(box(0.17, 0.22, w * 0.86, -0.33, 1.23, 0, RECLINE))
  return mergeGeometries(parts)
}

export function seatHead(width) {
  return box(0.18, 0.24, width * 0.88, -0.335, 1.23, 0, RECLINE)
}

export function mattress() {
  return box(0.74, 0.14, 1.86, 0, 0, 0)
}
