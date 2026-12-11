# SELENE 2070 — Progressive Industrialization of the Moon

An interactive, animated, responsive front-end web application built with **HTML5, CSS3, JavaScript, and Vue 3 (Options API via CDN)** tracing humanity's expansion onto the Moon from the first Apollo landing in **1969** to a self-sustaining cislunar industrial civilization in **2070**.

## Concept & Features

- **Bottom-of-Screen Horizontal Date Cursor (`1969 → 2070`)**: Drag smoothly left-to-right across the timeline cursor, click any of the 8 milestone ticks, step with `Prev` / `Next` (or `ArrowLeft` / `ArrowRight`), or run the animated **Play Tour** (`1x` / `2x` speed).
- **Realistic Procedural 3D Moon & Animated Era Transitions**:
  - **1969 — Apollo 11**: Translunar trajectory arc from Earth, Mare Tranquillitatis touchdown beacon, and telemetry ring pulses.
  - **1970–1973 — First Rovers**: Camera shifts north over Hadley Rille, Mare Imbrium, and Taurus-Littrow with animated Lunokhod & Apollo LRV traverse tracks.
  - **1994–2019 — Satellites & Polar Ice**: Polar-orbiting satellites sweeping translucent cyan LiDAR scanning cones across the lunar globe while revealing South Pole water-ice signatures.
  - **2024–2028 — Artemis & Gateway**: Near-Rectilinear Halo Orbit (NRHO) Lunar Gateway ring and powered Human Landing System descent corridor to the South Pole.
  - **2030–2035 — NASA Artemis Base Camp**: Zooms onto Shackleton Crater's Peaks of Eternal Light with illuminated habitat domes, fission power arrays, and rover links.
  - **2040–2045 — ISRU & 3D-Printed Domes**: Cryogenic water-ice refineries, autonomous haulers, and sintered regolith vaults.
  - **2052–2060 — Maglev & Mass Driver**: Superconducting lunar rail corridors, high-voltage solar ring grids, and an electromagnetic mass driver launching payloads into orbit.
  - **2065–2070 — Selene Cislunar Civilization**: Warm nightside lunar city lights across Shackleton and Marius Hills lava tubes, orbital shipyards, and multi-lane Earth–Moon shuttles.
- **Interactive 3D-Projected Hotspot Reticles**: Click any surface or orbital site marker on the Moon to inspect its coordinates, telemetry, and engineering role in the Era Dossier.
- **Responsive Design**: Adapts cleanly across desktop, tablet, and mobile viewports via CSS3 `@media` queries.

## How to Run

No build tools or backend required:
1. Open `index.html` directly in any modern browser, **or**
2. Serve locally with any static server (e.g. `npx serve .`).

## Vue Mastery Curriculum Coverage (Lessons 1–11)

Following the course structure in `anmarjarjees/vue.js-basic-app` (Vue 3 CDN + Options API):

| Lesson | Topic | Implementation in Project |
| :--- | :--- | :--- |
| **1–2** | Intro & Creating the Vue App, `{{ }}` | `js/main.js` (`Vue.createApp(...).mount('#app')`), live year & titles in `index.html` & components |
| **3** | Attribute Binding (`v-bind` / `:`) | `:href`, `:title`, `:aria-label`, `:aria-pressed`, `:disabled`, `:value` across all components |
| **4** | Conditional Rendering | `v-if` / `v-else-if` / `v-else` phase badges in `TelemetryHud.js`; tab views & site inspector in `EraDossier.js`; `v-show` for drawer, pins & modal |
| **5** | List Rendering (`v-for`) | Era ticks & labels (`TimelineScrubber.js`), hotspot reticles (`LunarStage.js`), agencies/systems/milestones (`EraDossier.js`), log entries (`MissionLogModal.js`) |
| **6** | Event Handling (`@click`, etc.) | `@click`, `@pointerdown`/`@pointermove`, `@input`, `@keydown`, `@submit.prevent`, `@mouseleave` |
| **7** | Class & Style Binding | Dynamic `:class` states (`is-active`, `is-selected`, `is-playing`) and `:style` (`--era-accent`, cursor `left: %`, progress `width: %`) |
| **8** | Computed Properties | `currentEra`, `interpolatedYear`, `interpolatedMetrics`, `cursorPercent`, `formattedPower`, `filteredEntries` |
| **9** | Components & Props | 5 modular `app.component(...)` components with typed/validated `props` |
| **10** | Communicating Events (Bonus) | Explicit `emits` & `$emit(...)` (`scrub`, `select-era`, `select-hotspot`, `add-entry`, `jump-to-year`) |
| **11** | Forms & `v-model` (Bonus) | `MissionLogModal.js` using `v-model.trim`, `v-model.number`, `<select v-model>`, `<input type="checkbox" v-model>`, validation, and `localStorage` persistence |
