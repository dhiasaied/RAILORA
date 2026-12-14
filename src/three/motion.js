// Shared motion state, written once per frame by <MotionDriver/>.
export const motion = {
  speed: 0, // metres per second the world slides past
  target: 16,
  offset: 0, // distance travelled
  wheel: 0, // wheel angle
  time: 0,
}

export const WHEEL_R = 0.45
export const RAIL_TOP = 0.6
export const AXLE_Y = RAIL_TOP + WHEEL_R

export const wrap = (v, span) => ((v % span) + span) % span
