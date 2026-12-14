import * as THREE from 'three'

const std = (color, roughness = 0.6, metalness = 0.1, extra = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra })

export const M = {
  red: std('#B3122E', 0.36, 0.28),
  redDeep: std('#8E0E24', 0.45, 0.25),
  white: std('#F1ECE4', 0.45, 0.1),
  dark: std('#262321', 0.7, 0.4),
  steel: std('#6A6763', 0.38, 0.8),
  black: std('#141312', 0.6, 0.3),
  yellow: std('#E0AE33', 0.5, 0.1),
  glass: std('#1A2129', 0.08, 0.7),
  coachGlass: std('#24303A', 0.05, 0.6, { transparent: true, opacity: 0.38, depthWrite: false }),
  silver: std('#C8CACB', 0.34, 0.55),
  silverDark: std('#9A9C9E', 0.4, 0.5),
  brass: std('#B8925A', 0.3, 0.8),
  cream: std('#ECE4D6', 0.85, 0),
  floor: std('#CFC5B5', 0.9, 0),
  carpet: std('#7C1626', 0.95, 0),
  curtain: std('#9A1B2C', 0.9, 0),
  table: std('#C9A97C', 0.55, 0.05),
  wood: std('#4A3A33', 0.7, 0),
  seat: std('#FFFFFF', 0.85, 0),
  headrest: std('#8E1B2A', 0.85, 0),
  berthFrame: std('#B8BABD', 0.35, 0.7),
  sand: std('#D9B58A', 1, 0, { flatShading: true }),
  sandDark: std('#C99D70', 1, 0, { flatShading: true }),
  ballast: std('#8F8378', 1, 0),
  sleeperTie: std('#5A4A40', 0.9, 0),
  rail: std('#8C8A88', 0.3, 0.9),
  olive: std('#6F7A4C', 0.95, 0, { flatShading: true }),
  shrub: std('#8C8A5A', 1, 0, { flatShading: true }),
  trunk: std('#5B4A3C', 1, 0),
  rock: std('#B08A66', 1, 0, { flatShading: true }),
  mountain: std('#BE8E69', 1, 0, { flatShading: true }),
  pole: std('#6B5C50', 0.9, 0),
  lamp: new THREE.MeshBasicMaterial({ color: '#FFF1D2', toneMapped: false }),
  headlight: new THREE.MeshBasicMaterial({ color: '#FFF6E2', toneMapped: false }),
  sun: new THREE.MeshBasicMaterial({ color: '#F7DDB0', toneMapped: false, fog: false }),
}

M.coachGlass.side = THREE.DoubleSide
