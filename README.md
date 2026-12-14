<div align="center">

# RAILORA

**An interactive 3D journey and seat-booking experience for the Tunis ↔ Annaba international train.**

React 19 · Vite 6 · Three.js · React Three Fiber · Drei · GSAP · Lenis · Zustand

</div>

---

## Table of Contents

- [Overview](#overview)
- [Project Objectives](#project-objectives)
- [Features](#features)
- [Technologies Used](#technologies-used)
- [UI/UX Design](#uiux-design)
- [Project Architecture](#project-architecture)
- [Installation](#installation)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Configuration](#configuration)
- [Screenshots & Preview](#screenshots--preview)
- [Video Presentation](#video-presentation)
- [Performance & Optimization](#performance--optimization)
- [Responsive Design](#responsive-design)
- [Security](#security)
- [Future Improvements](#future-improvements)
- [Author](#author)
- [License](#license)

---

## Overview

RAILORA is a single-page web experience that presents the Tunis ↔ Annaba international rail line through a real-time 3D scene. A crimson diesel locomotive and three passenger coaches run through a sunlit desert landscape, and the page tells the story of the journey as the visitor scrolls: the engine, the route, the classes on board, the timetable and, finally, the booking.

In the classes and booking chapters, the coach roofs lift away and the walls above the window sill sink down. Every carriage then becomes a live seat map seen from above. Visitors pick a class, choose their exact seat or berth directly in 3D, see an indicative price in Tunisian dinars (TND) or Algerian dinars (DZD), and receive a printable ticket.

The whole scene is generated in code: there are no 3D model files, images or videos. The train, interiors, seats, berths and landscape are all built from Three.js geometry.

## Project Objectives

- **Make rail travel tangible.** Let travellers see the train, its interior layouts and their exact seat before booking, instead of reading a plain seat list.
- **Present accurate journey information.** Show the real timetable, stops, customs posts, fares and child policy of the Tunis ↔ Annaba service in one clear place.
- **Deliver a premium, cinematic experience.** Combine scroll-driven camera work, smooth motion and a refined visual identity built on solid colours.
- **Stay fast and accessible on every device.** Keep the 3D scene light enough for phones, tablets and desktops, with layouts adapted to each.
- **Keep the code clean and maintainable.** Use small, reusable React components, a single source of truth for journey data, and a clear separation between the 3D scene and the interface.

## Features

### Scroll-driven 3D storytelling

| Chapter | What happens in 3D | Interface content |
| --- | --- | --- |
| **01 · Arrival** | Wide shot of the train crossing the dunes | Title, introduction, key facts, calls to action |
| **02 · Engine** | Close three-quarter view of the locomotive cab | Description of the locomotive and the train |
| **03 · Route** | Side tracking shot along the coaches | The six stations, with the two customs stops marked |
| **04 · Classes** | Overhead view; roofs lift away and walls sink | Three class cards; hovering a card zooms the camera onto that coach |
| **05 · Timetable** | Low rear shot of the moving train | Timetables for both directions, fare table, child policy |
| **06 · Booking** | Top-down view of the selected coach | The full booking panel |

### Procedural train and world

- **Locomotive:** a hood unit with cab windows, headlights, livery stripe, handrails, safety-yellow steps, roof fans, a fuel tank, buffers and two six-wheel bogies with turning wheels.
- **Coaches:** windows, doors, livery band and curtains, built in three distinct interior layouts:

  | Coach | Class | Layout | Capacity |
  | --- | --- | --- | --- |
  | A | First Class | 2 + 1 armchairs facing each other around tables | 48 seats |
  | B | Second Class | 2 + 2 seats along a carpeted central aisle | 72 seats |
  | C | Couchette | Four-berth compartments with a side corridor | 32 berths |

- **Living landscape:** sleepers, telegraph poles, olive trees, shrubs, rocks and a dune field that slides past the train, plus distant mountains and a low sun. The train rocks gently at speed and slows to a stop for seat selection.

### Booking flow

- **Journey:** choose the direction (Tunis → Annaba or Annaba → Tunis) and one way or return.
- **Dates:** only real departure days are offered, the next six for each direction. A return date is always after the outbound date.
- **Travellers:** steppers for adults, children aged 4 to 12, and infants under 4 (at most one infant per adult).
- **Class:** switch between coaches A, B and C. The camera flies to the chosen coach.
- **Berth level:** in the couchette coach, choose upper or lower berths. Upper berths hide so the lower ones can be selected.
- **Seat picking in 3D:** hover for a tooltip, click to select or release. Seats are colour-coded as free, yours and taken. Occupancy is generated deterministically per coach, direction and date.
- **Live pricing:** the total updates as you go, and you can switch between TND and DZD.
- **Ticket:** a boarding-pass card with booking reference, both legs for a return trip, coach, seats, party, fare type, total and a decorative boarding code. You can print it with the browser's print dialog.

### Journey data

| Direction | Days | Departure | Arrival | Duration |
| --- | --- | --- | --- | --- |
| Tunis → Annaba | Monday, Wednesday, Friday | 08:25 | 18:20 | 9 h 55 min |
| Annaba → Tunis | Sunday, Tuesday, Thursday | 09:00 | 18:27 | 9 h 27 min |

**Stops:** Tunis · Béja · Jendouba · Ghardimaou (Tunisian customs) · Souk Ahras (Algerian customs) · Annaba.

| Indicative fares | One way | Return |
| --- | --- | --- |
| First class | 79 TND · 1,900 DZD | 145 TND · 3,485 DZD |
| Second class | 68 TND · 1,640 DZD | 126 TND · 3,040 DZD |

Children under 4 travel free. Children aged 4 to 12 receive a 50% discount. The couchette coach is priced at the first-class fare. All fares are indicative.

## Technologies Used

| Technology | Version | Role |
| --- | --- | --- |
| [React](https://react.dev) | 19 | Component-based user interface |
| [Vite](https://vite.dev) | 6 | Development server and production bundler |
| [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react) | 4 | React Fast Refresh and JSX support in Vite |
| [Three.js](https://threejs.org) | 0.170 | WebGL rendering engine |
| [React Three Fiber](https://r3f.docs.pmnd.rs) | 9 | Declarative React renderer for Three.js |
| [Drei](https://drei.docs.pmnd.rs) | 10 | R3F helpers: `RoundedBox`, `Html`, `AdaptiveDpr`, `PerformanceMonitor` |
| [GSAP](https://gsap.com) + ScrollTrigger | 3 | Intro timeline, scroll reveals and ticket animation |
| [Lenis](https://lenis.darkroom.engineering) | 1 | Smooth scrolling, synchronised with the GSAP ticker |
| [Zustand](https://zustand.docs.pmnd.rs) | 5 | Shared state between the 3D scene and the interface |
| [Lucide React](https://lucide.dev) | 0.460 | Consistent professional icon set |
| [Fontsource](https://fontsource.org) | 5 | Self-hosted Manrope (variable) and Instrument Serif fonts |

The project uses modern JavaScript (ES modules) and plain CSS, with no CSS framework.

## UI/UX Design

- **Visual identity:** solid colours only, with no gradients. The palette pairs warm paper and sand with crimson (taken from the locomotive livery), brass and deep ink.

  | Token | Colour | Use |
  | --- | --- | --- |
  | `--ink` | `#16120F` | Text, dark buttons |
  | `--paper` | `#F6F1E9` | Cards, panels, navigation |
  | `--sky` | `#EDC9A0` | Page and 3D background |
  | `--crimson` | `#A3122A` | Brand, primary actions, highlights |
  | `--brass` | `#B08A52` | Customs markers and accents |
  | `--gold` | `#C08A2E` | Selected seats |

- **Typography:** *Instrument Serif* for display titles and figures, *Manrope* for interface text.
- **Iconography:** Lucide line icons throughout. No emoji are used anywhere in the interface.
- **Branding:** a custom "R" monogram in a rounded crimson square, used in the navigation, loading screen, ticket and favicon.
- **Composition:** text sits on solid paper cards beside the 3D subject. The camera reframes each shot so the train never hides behind the text.
- **Motion:** a loading screen that slides away, staggered hero entrance, reveal-on-scroll cards, damped camera moves, lifting roofs and an animated ticket. Motion supports the story and stays restrained.
- **Feedback:** seat tooltips, colour-coded seat states with a legend, toast messages (for example when a seat is taken or a selection is replaced), and a chapter rail showing progress through the page.
- **Accessibility:** semantic sections and headings, ARIA labels on icon-only buttons, radio-group semantics on segmented controls, visible focus outlines, Escape to close the ticket, and respect for `prefers-reduced-motion` on the scroll cue.

## Project Architecture

RAILORA uses a single fixed WebGL canvas behind a normal, scrollable HTML document. The two layers communicate through a small Zustand store and two plain shared objects.

```
                    ┌──────────────────────────────┐
  scroll (Lenis) ──▶│ lib/scroll.js                │
                    │ chapter tops → progress 0…5  │
                    └──────────────┬───────────────┘
                                   │ progress, booking
                                   ▼
┌───────────────────────┐   ┌─────────────┐   ┌──────────────────────────┐
│ HTML layer (ui/*)     │◀─▶│  store.js   │◀─▶│ 3D layer (three/*)       │
│ Sections, Booking,    │   │  (Zustand)  │   │ CameraRig → shots, roofs │
│ Ticket, Nav           │   └─────────────┘   │ Seats → selection, hover │
└───────────────────────┘                     └──────────────────────────┘
                                                        │
                            three/motion.js · three/scene.js (per-frame values:
                            speed, distance, wheel angle, roof lift)
```

- **Scroll → progress.** `lib/scroll.js` turns the scroll position into a continuous `progress` value from 0 to 5, one unit per chapter, and flags when the booking chapter is active.
- **Camera rig.** `three/CameraRig.jsx` blends between camera shots using `progress`. It also sets the train speed and roof lift, and shifts the projection (`setViewOffset`) so the subject sits beside the text or booking panel. The booking shot is calculated live to fit the selected coach on screen.
- **Motion.** `MotionDriver` in `three/Experience.jsx` updates speed, distance and wheel angle once per frame. The world and wheels read these shared values, which avoids React re-renders.
- **Data.** `data/trip.js` is the single source of truth for routes, stops, fares, coaches, date helpers and price quotes. `data/seats.js` generates seat and berth layouts and the deterministic occupancy.
- **Interface.** `ui/*` components read and write the store. Seat picks made in 3D appear in the panel, and changes made in the panel (class, berth level, travellers) update the 3D scene.

## Installation

### Prerequisites

| Requirement | Version |
| --- | --- |
| [Node.js](https://nodejs.org) | 18, 20, or 22 and later (required by Vite 6) |
| npm | Included with Node.js |
| Browser | A modern browser with WebGL enabled |

### Steps

```bash
# 1. Open the project folder
cd RAILORA

# 2. Install dependencies
npm install
```

## Getting Started

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server at **http://localhost:5198** (fails if the port is already in use) |
| `npm run build` | Create an optimised production build in `dist/` |
| `npm run preview` | Serve the production build locally at **http://localhost:5198** |

```bash
# Development, with hot module replacement
npm run dev

# Production build and local preview
npm run build
npm run preview
```

Then open the site and scroll down. Use **Book a seat** in the navigation to jump straight to the booking chapter.

## Project Structure

```
RAILORA/
├── index.html              # HTML entry: title, metadata, favicon
├── package.json            # Scripts and dependencies
├── vite.config.js          # Vite + React plugin, vendor chunk splitting
├── public/
│   └── favicon.svg         # RAILORA monogram
└── src/
    ├── main.jsx            # React root, fonts and global styles
    ├── App.jsx             # Canvas, navigation, chapter rail, intro, toast
    ├── store.js            # Zustand store: journey, travellers, seats, UI state
    ├── styles.css          # Design tokens, layout, components, responsive and print rules
    ├── data/
    │   ├── trip.js         # Routes, stops, fares, coaches, dates, price quotes
    │   └── seats.js        # Seat and berth layouts, deterministic occupancy
    ├── lib/
    │   └── scroll.js       # Lenis + GSAP ScrollTrigger, scroll progress, scrollTo
    ├── three/
    │   ├── Experience.jsx  # Canvas, lights, fog, motion driver, train, labels
    │   ├── CameraRig.jsx   # Scroll-driven camera shots and framing
    │   ├── Locomotive.jsx  # Procedural locomotive
    │   ├── Coach.jsx       # Coach shell, cutaway walls, lifting roof, interiors
    │   ├── Seats.jsx       # Instanced, clickable seats and berths
    │   ├── World.jsx       # Track, scrolling props, dunes, mountains, sun
    │   ├── parts.jsx       # Shared parts: boxes, wheelsets, bogies, buffers
    │   ├── seatGeometry.js # Merged seat, headrest and mattress geometries
    │   ├── materials.js    # Shared materials
    │   ├── motion.js       # Shared motion state and track constants
    │   └── scene.js        # Shared per-frame scene values
    └── ui/
        ├── Sections.jsx    # Hero, Engine, Route, Classes, Timetable chapters
        ├── Booking.jsx     # Booking panel
        ├── Ticket.jsx      # Ticket modal and boarding code
        └── Logo.jsx        # Monogram and wordmark
```

## Configuration

RAILORA needs no environment variables, API keys or backend services. Everything you can customise lives in the source:

| What to change | Where |
| --- | --- |
| Timetables, stops, fares, child policy, coach names and descriptions | `src/data/trip.js` |
| Seat and berth layouts, occupancy rate | `src/data/seats.js` |
| Camera shots, per-shot train speed, roof state and framing | `src/three/CameraRig.jsx` (`SHOTS`, `SIDE`) |
| Colours and fonts of the interface | `src/styles.css` (`:root` tokens) |
| 3D materials and colours | `src/three/materials.js` |
| Sky and fog colour, lights, shadow quality | `src/three/Experience.jsx` |
| Dev server port | `package.json` scripts (`--port 5198`) |
| Build chunking | `vite.config.js` |

## Screenshots & Preview

No screenshots are included in the repository yet. To preview the project, run it locally:

```bash
npm install
npm run dev
```

To add screenshots, place them in a `docs/` folder and reference them here, for example `![Hero](docs/hero.png)`.

## Video Presentation

No video presentation is included in the repository yet. A screen recording of the scroll journey and the booking flow can be linked here once it is available.

## Performance & Optimization

- **Instanced rendering:** all 152 seats and berths, plus the sleepers, poles, trees, shrubs and rocks, are drawn with `InstancedMesh`. Seat states are applied as per-instance colours.
- **Merged geometry:** each seat type is merged into one or two geometries with `BufferGeometryUtils.mergeGeometries`.
- **No per-frame React updates:** motion, wheel rotation, roof lift and camera damping are applied directly to Three.js objects inside `useFrame`, through shared mutable state.
- **Adaptive quality:**
  - Drei's `PerformanceMonitor` lowers the pixel ratio when the frame rate drops, and `AdaptiveDpr` adjusts the resolution.
  - On small screens or devices with four CPU cores or fewer, a lighter profile applies: a lower pixel-ratio cap, 1024 px shadow maps instead of 2048 px, fewer landscape props and a lower-resolution dune mesh.
- **Shared materials:** materials are created once and reused across all meshes.
- **Bounded scene:** fog limits draw distance, and a single shadow-casting light covers only the train area.
- **Code splitting:** the 3D experience is lazy-loaded with `React.lazy`. `vite.config.js` splits `three` and the R3F libraries into separate vendor chunks for better caching.
- **Self-hosted fonts:** fonts are bundled through Fontsource, so no third-party font requests are made.
- **Frame-time safety:** delta time is clamped, so motion stays stable after a tab switch or a slow frame.

## Responsive Design

| Breakpoint | Behaviour |
| --- | --- |
| **> 1100 px** | Text cards alternate left and right. The camera shifts each shot so the train sits beside the text. The three class cards sit in one row, and the booking panel is docked on the right. |
| **≤ 1100 px** | Class cards stack into a single column with shorter descriptions. |
| **≤ 860 px** | The navigation collapses into a menu button and the chapter rail is hidden. Cards align to the bottom of the screen and the camera raises the subject above them. |
| **Booking on phones** | The panel becomes a bottom sheet that can be folded away ("Show the coach" / "Show options"). The coach is shown lengthwise, and up/down buttons move along it so seats are large enough to tap. |

Other details:

- The camera pulls back on portrait screens so the train still fits.
- Dynamic viewport units (`dvh`, `svh`) and safe-area insets are used for mobile browsers.
- `touch-action: pan-y` keeps native vertical scrolling over the canvas.
- Lenis uses native scrolling on touch devices.

## Security

- **Front-end only:** the application has no backend, database, authentication or third-party API calls.
- **No sensitive data:** no payment details are collected. The optional lead-traveller name is kept in memory only, limited to 40 characters, and never stored or sent anywhere.
- **No secrets:** the project uses no API keys, tokens or environment variables.
- **Safe rendering:** all user-entered text is rendered through React, which escapes it by default.
- **Development-only hook:** the debugging hook `window.__railora` is enabled only in development (`import.meta.env.DEV`) and is not part of the production build.
- **Demo data only:** booking references, seat occupancy and the boarding code are generated for demonstration. They are not real reservations or valid travel documents.

## Future Improvements

- Connect to a real reservation and availability backend, with server-side seat locking.
- Integrate online payment and send tickets by e-mail.
- Let travellers pick seats for the return leg, which is currently allocated at boarding.
- Add multilingual support (Arabic, French, English), including right-to-left layouts.
- Generate a scannable QR or barcode for tickets, and offer a PDF download.
- Add intermediate stop times once official figures are available.
- Add keyboard navigation for seat selection in the 3D seat map.
- Add automated tests for pricing, date logic and seat selection.

## Author

**Dhia Eddine Saied**

## License

© 2026 Dhia Eddine Saied. All rights reserved.

No open-source license has been specified for this project.

---

<div align="center">

© 2026 Dhia Eddine Saied

</div>
