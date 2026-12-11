/**
 * SELENE 2070 — Progressive Industrialization of the Moon
 * Chronological Era Dataset & Initial Mission Archive Entries
 *
 * Uses window.LunarApp namespace so the project runs cleanly via both
 * file:// and http:// without a bundler or ES module CORS issues.
 */
(function (global) {
    'use strict';

    global.LunarApp = global.LunarApp || {};

    global.LunarApp.ERAS = [
        {
            id: 'apollo-11',
            index: 0,
            year: 1969,
            yearLabel: '1969',
            shortTitle: 'Apollo 11',
            title: 'First Footprints on Tranquility',
            phase: 'historical',
            phaseLabel: 'Historical Milestone',
            accent: '#e8b86d',
            camera: {
                lon: 23.5,
                lat: 4.0,
                zoom: 1.0,
                sunLon: -52,
                sunLat: 8
            },
            metrics: {
                crew: 2,
                powerMW: 0.004,
                assets: 3,
                outputTons: 0,
                index: 2
            },
            summary:
                'Humanity touches down on Mare Tranquillitatis. Apollo 11 proves precision orbital rendezvous, powered lunar descent, and sample return—leaving behind laser retroreflectors and seismic instruments still referenced decades later.',
            transitionNote:
                'Translunar injection arc established from Earth; first crewed descent module settles onto basaltic mare regolith.',
            agencies: ['NASA'],
            sourceLabel: 'NASA Apollo 11 Mission Overview',
            sourceUrl: 'https://www.nasa.gov/mission/apollo-11/',
            keyEvents: [
                {
                    year: '1969',
                    title: 'Eagle Touches Down',
                    detail: 'Neil Armstrong and Buzz Aldrin land the Lunar Module Eagle at Tranquility Base (0.67° N, 23.47° E).'
                },
                {
                    year: '1969',
                    title: 'EASEP Science Package',
                    detail: 'Deployment of the passive seismometer and Laser Ranging Retroreflector (LRRR) enabling millimeter Earth-Moon distance measurements.'
                },
                {
                    year: '1969',
                    title: '21.5 kg Regolith Returned',
                    detail: 'First basaltic mare samples reveal titanium-rich ilmenite, later recognized as a key feedstock for lunar oxygen extraction.'
                }
            ],
            infrastructure: [
                {
                    name: 'Lunar Module Eagle Descent Stage',
                    category: 'Lander',
                    status: 'Historic Monument',
                    capacity: 100
                },
                {
                    name: 'LRRR Retroreflector Array',
                    category: 'Geodesy',
                    status: 'Active Passive Optics',
                    capacity: 95
                },
                {
                    name: 'Command Module Columbia Orbit',
                    category: 'Transport',
                    status: 'Completed Sortie',
                    capacity: 100
                }
            ],
            hotspots: [
                {
                    id: 'tranquility-base',
                    label: 'Tranquility Base',
                    subtitle: 'Apollo 11 Landing Site',
                    siteType: 'lander',
                    variant: 'eagle',
                    lat: 0.67,
                    lon: 23.47,
                    altitude: 0,
                    stats: '0.67° N, 23.47° E • Surface Stay: 21h 36m',
                    specs: [
                        { label: 'Coordinates', value: '0.67° N, 23.47° E' },
                        { label: 'Vehicle', value: 'LM-5 Eagle' },
                        { label: 'Surface Stay', value: '21h 36m' },
                        { label: 'Samples', value: '21.55 kg basalt' }
                    ],
                    description:
                        'Flat basaltic plain selected for safe approach clearance. Site of the first crewed touchdown and first lunar sample collection.'
                },
                {
                    id: 'columbia-orbit',
                    label: 'Command Module Columbia',
                    subtitle: '110 km Lunar Orbit',
                    siteType: 'orbiter-csm',
                    variant: 'csm',
                    lat: 28.0,
                    lon: -32.0,
                    altitude: 0.26,
                    stats: 'Michael Collins • Solo Orbital Rendezvous Watch',
                    specs: [
                        { label: 'Orbit Alt', value: '110 × 112 km' },
                        { label: 'Orbits', value: '30 revolutions' },
                        { label: 'Propulsion', value: 'AJ10-137 SPS' },
                        { label: 'Crew', value: '1 Pilot (CMP)' }
                    ],
                    description:
                        'CSM-107 orbited the Moon 30 times while Armstrong and Aldrin operated on Tranquility Base, photographing potential future landing zones.'
                }
            ]
        },
        {
            id: 'rovers-era',
            index: 1,
            year: 1973,
            yearLabel: '1970–1973',
            shortTitle: 'First Rovers',
            title: 'Lunokhod & Apollo Surface Mobility',
            phase: 'historical',
            phaseLabel: 'Historical Milestone',
            accent: '#d99b52',
            camera: {
                lon: 8.0,
                lat: 24.0,
                zoom: 1.06,
                sunLon: -46,
                sunLat: 12
            },
            metrics: {
                crew: 2,
                powerMW: 0.01,
                assets: 11,
                outputTons: 0,
                index: 5
            },
            summary:
                'Exploration shifts from static touchdown points to regional geological traverses. Soviet robotic Lunokhod rovers and Apollo electric Lunar Roving Vehicles prove wheeled mobility across abrasive, electrostatically charged regolith.',
            transitionNote:
                'Surface tracks expand outward from landing sites; telemetry dishes relay multi-kilometer geological surveys.',
            agencies: ['NASA', 'Soviet Space Program'],
            sourceLabel: 'NASA Lunar Roving Vehicle Archive',
            sourceUrl: 'https://www.nasa.gov/history/alsj/lrvhand.html',
            keyEvents: [
                {
                    year: '1970',
                    title: 'Lunokhod 1 First Robotic Rover',
                    detail: 'Teleoperated across 10.5 km of Mare Imbrium over 10 months using solar power and a Polonium-210 thermal heater.'
                },
                {
                    year: '1971',
                    title: 'Apollo 15 LRV at Hadley Rille',
                    detail: 'First crewed electric Lunar Roving Vehicle expands exploration range to 27.9 km around volcanic sinuous rilles.'
                },
                {
                    year: '1972–73',
                    title: 'Taurus-Littrow & Lunokhod 2',
                    detail: 'Apollo 17 (35.9 km) and Lunokhod 2 (39 km) map highland-mare boundaries and orange pyroclastic glass beads.'
                }
            ],
            infrastructure: [
                {
                    name: 'Lunar Roving Vehicles (LRV 1–3)',
                    category: 'Mobility',
                    status: '3 Deployed',
                    capacity: 82
                },
                {
                    name: 'Lunokhod 1 & 2 Tele-Rovers',
                    category: 'Robotic Mobility',
                    status: '49.5 km Combined',
                    capacity: 88
                },
                {
                    name: 'ALSEP Nuclear RTG Stations',
                    category: 'Power & Science',
                    status: '5 Networks Deployed',
                    capacity: 74
                }
            ],
            hotspots: [
                {
                    id: 'hadley-rille',
                    label: 'Hadley Rille (Apollo 15)',
                    subtitle: 'First Crewed LRV Traverse',
                    siteType: 'rover',
                    variant: 'lrv',
                    lat: 26.13,
                    lon: 3.63,
                    altitude: 0,
                    stats: '26.13° N, 3.63° E • Range: 27.9 km',
                    specs: [
                        { label: 'Coordinates', value: '26.13° N, 3.63° E' },
                        { label: 'Traverse', value: '27.9 km driven' },
                        { label: 'Top Speed', value: '13 km/h electric' },
                        { label: 'Payload', value: '490 kg' }
                    ],
                    description:
                        'Deep volcanic channel flanked by the Apennine Mountains where astronauts drove the first electric Moon buggy.'
                },
                {
                    id: 'lunokhod-1',
                    label: 'Mare Imbrium (Lunokhod 1)',
                    subtitle: 'First Planetary Tele-Rover',
                    siteType: 'rover',
                    variant: 'lunokhod',
                    lat: 38.24,
                    lon: -35.0,
                    altitude: 0,
                    stats: '38.24° N, 35.0° W • 322 Days Operational',
                    specs: [
                        { label: 'Coordinates', value: '38.24° N, 35.0° W' },
                        { label: 'Traverse', value: '10.54 km' },
                        { label: 'Duration', value: '322 Earth days' },
                        { label: 'Thermal', value: 'Po-210 isotope' }
                    ],
                    description:
                        'Eight-wheeled autonomous/teleoperated scout demonstrating long-duration thermal survival through frigid lunar nights.'
                },
                {
                    id: 'taurus-littrow',
                    label: 'Taurus-Littrow (Apollo 17)',
                    subtitle: 'Pyroclastic Deposits',
                    siteType: 'rover',
                    variant: 'lrv',
                    lat: 20.19,
                    lon: 30.77,
                    altitude: 0,
                    stats: '20.19° N, 30.77° E • 110.5 kg Samples',
                    specs: [
                        { label: 'Coordinates', value: '20.19° N, 30.77° E' },
                        { label: 'Traverse', value: '35.9 km (record)' },
                        { label: 'Samples', value: '110.5 kg rock' },
                        { label: 'Discovery', value: 'Orange glass beads' }
                    ],
                    description:
                        'Site of rich orange volcanic glass beads containing trapped volatiles—crucial clues to lunar mantle resources.'
                }
            ]
        },
        {
            id: 'orbital-mapping',
            index: 2,
            year: 2009,
            yearLabel: '1994–2019',
            shortTitle: 'Satellites & Ice',
            title: 'Orbital Cartography & Polar Water',
            phase: 'historical',
            phaseLabel: 'Orbital Discovery',
            accent: '#56b4e9',
            camera: {
                lon: -18.0,
                lat: -36.0,
                zoom: 1.04,
                sunLon: -65,
                sunLat: -6
            },
            metrics: {
                crew: 0,
                powerMW: 0.02,
                assets: 18,
                outputTons: 0,
                index: 12
            },
            summary:
                'A constellation of international orbiters—Clementine, Lunar Prospector, SMART-1, Kaguya, Chandrayaan-1, LRO, and Chang’e—maps the entire lunar globe in high-res laser altimetry and confirms water ice trapped inside permanently shadowed polar craters.',
            transitionNote:
                'Polar-orbiting satellites sweep LiDAR beams across the South Pole; LCROSS impact reveals sub-surface water ice.',
            agencies: ['NASA', 'ESA', 'JAXA', 'ISRO', 'CNSA'],
            sourceLabel: 'NASA Lunar Reconnaissance Orbiter',
            sourceUrl: 'https://science.nasa.gov/mission/lro/',
            keyEvents: [
                {
                    year: '1998',
                    title: 'Hydrogen Anomaly Detected',
                    detail: 'Lunar Prospector neutron spectrometer finds strong hydrogen concentrations at both lunar poles.'
                },
                {
                    year: '2009',
                    title: 'LRO & LCROSS Water Plume',
                    detail: 'LCROSS Centaur impact in Cabeus Crater ejects water vapor and hydroxyl, proving ~5.6% water ice by mass in shadowed regolith.'
                },
                {
                    year: '2019',
                    title: 'Chang’e 4 & Yutu-2 Far-Side First',
                    detail: 'Queqiao relay satellite enables continuous far-side operations inside Von Kármán Crater.'
                }
            ],
            infrastructure: [
                {
                    name: 'LRO Laser Altimeter (LOLA)',
                    category: 'Orbital Mapping',
                    status: 'Sub-meter Polar DEM',
                    capacity: 98
                },
                {
                    name: 'Chandrayaan / M3 Spectrometer',
                    category: 'Resource Sensing',
                    status: 'Surface Hydration Mapped',
                    capacity: 90
                },
                {
                    name: 'Queqiao L2 Relay Link',
                    category: 'Communications',
                    status: 'Far-Side Telemetry',
                    capacity: 85
                }
            ],
            hotspots: [
                {
                    id: 'cabeus-lcross',
                    label: 'Cabeus Crater (LCROSS)',
                    subtitle: 'Confirmed Water-Ice Plume',
                    siteType: 'crater-impact',
                    variant: 'lcross',
                    lat: -82.0,
                    lon: -32.0,
                    altitude: 0,
                    stats: '84.9° S, 35.5° W • ~5.6% Water Ice',
                    specs: [
                        { label: 'Coordinates', value: '84.9° S, 35.5° W' },
                        { label: 'Floor Temp', value: '< 40 K (-233 °C)' },
                        { label: 'Ice Assay', value: '~5.6% by mass' },
                        { label: 'Impactor', value: '2,305 kg Centaur' }
                    ],
                    description:
                        'Permanently shadowed floor colder than 40 K where the 2009 LCROSS impact confirmed extractable water ice and volatile compounds.'
                },
                {
                    id: 'tycho-crater',
                    label: 'Tycho Ray Crater',
                    subtitle: 'LRO High-Res Calibration',
                    siteType: 'crater-impact',
                    variant: 'tycho',
                    lat: -43.3,
                    lon: -11.2,
                    altitude: 0,
                    stats: '43.3° S, 11.2° W • 85 km Diameter',
                    specs: [
                        { label: 'Coordinates', value: '43.3° S, 11.2° W' },
                        { label: 'Diameter', value: '85 km wide' },
                        { label: 'Depth', value: '4.8 km floor' },
                        { label: 'Central Peak', value: '2.0 km uplift' }
                    ],
                    description:
                        'Young 108-Myr impact crater whose bright ejecta rays and 2 km central peak became prime benchmarks for orbital terrain mapping.'
                },
                {
                    id: 'lro-polar-orbit',
                    label: 'LRO Polar Mapping Orbit',
                    subtitle: '50 km Reconnaissance Pass',
                    siteType: 'orbiter-lidar',
                    variant: 'lro',
                    lat: -25.0,
                    lon: 28.0,
                    altitude: 0.28,
                    stats: 'Polar Elliptical Orbit • Active Since 2009',
                    specs: [
                        { label: 'Orbit Alt', value: '50 km circular' },
                        { label: 'Inclination', value: '90° polar' },
                        { label: 'Altimeter', value: 'LOLA 5-beam LiDAR' },
                        { label: 'Resolution', value: '0.5 m/px LROC' }
                    ],
                    description:
                        'Continuous optical, thermal, and neutron mapping identifying sunlit ridges alongside cryogenic ice traps for future landing zones.'
                }
            ]
        },
        {
            id: 'artemis-return',
            index: 3,
            year: 2027,
            yearLabel: '2024–2028',
            shortTitle: 'Artemis & Gateway',
            title: 'Return to the South Pole & NRHO Gateway',
            phase: 'active',
            phaseLabel: 'Current Era / Active Program',
            accent: '#4da6ff',
            camera: {
                lon: 12.0,
                lat: -66.0,
                zoom: 1.12,
                sunLon: -72,
                sunLat: -4
            },
            metrics: {
                crew: 4,
                powerMW: 0.08,
                assets: 34,
                outputTons: 0.5,
                index: 22
            },
            summary:
                'Commercial CLPS landers scout South Pole terrain ahead of crewed Artemis missions. In Near-Rectilinear Halo Orbit (NRHO), NASA, ESA, JAXA, CSA, and MBRSC assemble Lunar Gateway as a staging port for Human Landing System sorties.',
            transitionNote:
                'Lunar Gateway enters 7-day NRHO halo orbit; HLS descent corridor opens above Shackleton-Malapert South Pole ridges.',
            agencies: ['NASA', 'ESA', 'JAXA', 'CSA', 'CLPS Partners'],
            sourceLabel: 'NASA Artemis Architecture',
            sourceUrl: 'https://www.nasa.gov/humans-in-space/artemis/',
            keyEvents: [
                {
                    year: '2024–26',
                    title: 'CLPS Commercial Landers & Artemis II',
                    detail: 'Robotic payloads test precision hazard-avoidance landing, subsurface drills, and communications near the South Pole.'
                },
                {
                    year: '2027',
                    title: 'Artemis III South Pole Touchdown',
                    detail: 'First crewed landing near the South Pole via Starship HLS, targeting sunlit crater rims adjacent to water-ice shadows.'
                },
                {
                    year: '2028',
                    title: 'Gateway PPE + HALO Commissioning',
                    detail: 'Solar-electric propulsion and habitation modules lock into NRHO, enabling repeatable international lunar access.'
                }
            ],
            infrastructure: [
                {
                    name: 'Lunar Gateway (PPE + HALO + I-Hab)',
                    category: 'Orbital Station',
                    status: 'NRHO Assembly',
                    capacity: 42
                },
                {
                    name: 'CLPS Polar Scout Landers',
                    category: 'Commercial Cargo',
                    status: 'Active Cadence',
                    capacity: 58
                },
                {
                    name: 'Starship / Blue Moon HLS',
                    category: 'Heavy Lander',
                    status: 'Sortie Certified',
                    capacity: 48
                }
            ],
            hotspots: [
                {
                    id: 'gateway-nrho',
                    label: 'Lunar Gateway (NRHO)',
                    subtitle: 'Cislunar Staging Outpost',
                    siteType: 'gateway',
                    variant: 'nrho',
                    lat: -42.0,
                    lon: 42.0,
                    altitude: 0.34,
                    stats: '3,000 × 70,000 km Halo Orbit • 60 kW Solar Electric',
                    specs: [
                        { label: 'Orbit', value: 'NRHO 7-day period' },
                        { label: 'Solar Power', value: '60 kW PPE array' },
                        { label: 'Modules', value: 'PPE + HALO + I-Hab' },
                        { label: 'Propulsion', value: 'Xenon Hall thrusters' }
                    ],
                    description:
                        'International orbital hub providing continuous Earth line-of-sight and reusable docking for Orion and lunar landers.'
                },
                {
                    id: 'artemis-iii-zone',
                    label: 'Artemis III Landing Ridge',
                    subtitle: 'Connecting Ridge Sector',
                    siteType: 'moonbase',
                    variant: 'hls',
                    lat: -87.0,
                    lon: 28.0,
                    altitude: 0,
                    stats: '87.0° S • Near-Continuous Solar Illumination',
                    specs: [
                        { label: 'Coordinates', value: '87.0° S, 28.0° E' },
                        { label: 'Solar Duty', value: '> 80% illuminated' },
                        { label: 'Lander', value: 'HLS Tall-Stack' },
                        { label: 'Crew Sortie', value: '2 surface / 6.5 days' }
                    ],
                    description:
                        'Elevated polar ridge receiving sunlight over 80% of the lunar year while bordering permanently shadowed ice reservoirs.'
                },
                {
                    id: 'malapert-relay',
                    label: 'Malapert Massif Beacon',
                    subtitle: 'CLPS Comms & Nav Node',
                    siteType: 'moonbase',
                    variant: 'relay',
                    lat: -71.5,
                    lon: -36.0,
                    altitude: 0,
                    stats: '5 km Elevation • Direct Earth Visibility',
                    specs: [
                        { label: 'Summit Alt', value: '+5.0 km ridge' },
                        { label: 'Earth Link', value: 'Continuous Ka-band' },
                        { label: 'Relay Band', value: 'S-band / Optical' },
                        { label: 'Program', value: 'CLPS + LunaNet' }
                    ],
                    description:
                        'High-altitude South Pole peak hosting early LunaNet optical/Ka-band beacons and surface navigation transmitters.'
                }
            ]
        },
        {
            id: 'artemis-base',
            index: 4,
            year: 2033,
            yearLabel: '2030–2035',
            shortTitle: 'NASA Moonbase',
            title: 'Artemis Base Camp & Peaks of Eternal Light',
            phase: 'roadmap',
            phaseLabel: 'Near-Term Roadmap',
            accent: '#38d9a9',
            camera: {
                lon: 6.0,
                lat: -78.0,
                zoom: 1.24,
                sunLon: -78,
                sunLat: -2
            },
            metrics: {
                crew: 12,
                powerMW: 0.45,
                assets: 68,
                outputTons: 15,
                index: 38
            },
            summary:
                'Apollo-style flags-and-footprints give way to permanence. Artemis Base Camp establishes a pressurized Foundation Surface Habitat, vertical solar arrays on Peaks of Eternal Light, a 40 kW Fission Surface Power unit, and pressurized rovers.',
            transitionNote:
                'Camera locks onto South Pole ridges; modular teal habitat domes, vertical solar masts, and LunaNet laser links come online.',
            agencies: ['NASA', 'ESA (Moonlight)', 'JAXA (Lunar Cruiser)', 'CSA'],
            sourceLabel: 'NASA Moon to Mars Architecture',
            sourceUrl: 'https://www.nasa.gov/moontomarsarchitecture/',
            keyEvents: [
                {
                    year: '2030',
                    title: 'Pressurized Lunar Terrain Vehicle',
                    detail: 'JAXA-NASA pressurized rover allows crews to live inside mobile habitats for 14-day traverses up to 100 km.'
                },
                {
                    year: '2032',
                    title: '40 kW Fission Surface Power',
                    detail: 'Compact nuclear reactor survives the 14-day lunar night anywhere, powering life support and pilot regolith experiments.'
                },
                {
                    year: '2034',
                    title: 'Foundation Surface Habitat',
                    detail: 'Permanent 4-to-8 crew surface outpost plus European Moonlight PNT constellation provides GPS-like lunar positioning.'
                }
            ],
            infrastructure: [
                {
                    name: 'Foundation Surface Habitat',
                    category: 'Habitation',
                    status: 'Continuous Rotation',
                    capacity: 65
                },
                {
                    name: 'Fission Surface Power (40 kW Units)',
                    category: 'Base-Load Energy',
                    status: 'Day/Night Operational',
                    capacity: 72
                },
                {
                    name: 'LunaNet / Moonlight PNT Relay',
                    category: 'Nav & Comms',
                    status: 'South Pole Coverage',
                    capacity: 80
                }
            ],
            hotspots: [
                {
                    id: 'shackleton-camp',
                    label: 'Artemis Base Camp',
                    subtitle: 'Shackleton Rim Habitat',
                    siteType: 'moonbase',
                    variant: 'camp',
                    lat: -88.5,
                    lon: 18.0,
                    altitude: 0,
                    stats: '88.5° S • 4–12 Rotating Crew • 450 kW Microgrid',
                    specs: [
                        { label: 'Coordinates', value: '88.5° S, 18.0° E' },
                        { label: 'Crew', value: '4–12 rotating' },
                        { label: 'Microgrid', value: '450 kW solar+fission' },
                        { label: 'Architecture', value: 'Foundation Habitat' }
                    ],
                    description:
                        'Core surface outpost perched on Shackleton Crater rim, combining inflatable habitat modules with sintered landing pads.'
                },
                {
                    id: 'fission-array',
                    label: 'Fission Power Vault',
                    subtitle: 'Basalt-Shielded Micro-Reactor',
                    siteType: 'moonbase',
                    variant: 'fission',
                    lat: -81.0,
                    lon: 26.0,
                    altitude: 0,
                    stats: '40–100 kWe • 10-Year Core Life',
                    specs: [
                        { label: 'Output', value: '40–100 kWe baseload' },
                        { label: 'Duty Cycle', value: '24/7 eclipse-proof' },
                        { label: 'Core Life', value: '10+ Earth years' },
                        { label: 'Shielding', value: '1 km crater berm' }
                    ],
                    description:
                        'Located in a natural crater depression 1 km from habitats to guarantee uninterrupted power during eclipses and lunar nights.'
                },
                {
                    id: 'ltv-corridor',
                    label: 'Pressurized Rover Traverse',
                    subtitle: 'JAXA/NASA Mobile Lab',
                    siteType: 'rover',
                    variant: 'ltv',
                    lat: -76.5,
                    lon: -14.0,
                    altitude: 0,
                    stats: '100 km Range • Regenerative Fuel Cells',
                    specs: [
                        { label: 'Range', value: '100 km / sortie' },
                        { label: 'Cabin', value: 'Shirt-sleeve 2-crew' },
                        { label: 'Endurance', value: '14 days autonomous' },
                        { label: 'Power', value: 'Fuel-cell + solar' }
                    ],
                    description:
                        'Pressurized twin-crew rover conducting deep-core ice prospecting along sunlit highland ridges.'
                }
            ]
        },
        {
            id: 'isru-mining',
            index: 5,
            year: 2042,
            yearLabel: '2040–2045',
            shortTitle: 'ISRU & 3D Domes',
            title: 'Water-Ice Mining & Regolith Sintering',
            phase: 'expansion',
            phaseLabel: 'Industrial Bootstrapping',
            accent: '#69db7c',
            camera: {
                lon: -10.0,
                lat: -72.0,
                zoom: 1.2,
                sunLon: -84,
                sunLat: 0
            },
            metrics: {
                crew: 85,
                powerMW: 8.5,
                assets: 210,
                outputTons: 1800,
                index: 58
            },
            summary:
                'The Moon stops importing all fuel and shelter from Earth. Autonomous thermal-drill excavators extract polar water ice for cryogenic LOX/LH2 rocket propellant, while microwave sintering robots 3D-print radiation-shielded regolith vaults and extract oxygen from ilmenite.',
            transitionNote:
                'Autonomous mining fleets shuttle from shadowed crater floors to sunlit refineries; propellant tankers launch to cislunar depots.',
            agencies: ['Cislunar Consortium', 'NASA', 'ESA', 'Commercial Mining'],
            sourceLabel: 'NASA Lunar ISRU Strategy',
            sourceUrl: 'https://www.nasa.gov/isru/',
            keyEvents: [
                {
                    year: '2040',
                    title: 'First Commercial Lunar Propellant',
                    detail: 'Shackleton ice electrolysis supplies 500+ metric tons/year of LOX/LH2, cutting cislunar Delta-V transport costs by 65%.'
                },
                {
                    year: '2042',
                    title: 'Regolith 3D-Printed Vaults',
                    detail: 'Solar-concentrator and microwave sintering bots construct 3-meter-thick basalt shielding domes against cosmic radiation.'
                },
                {
                    year: '2044',
                    title: 'Molten Regolith Electrolysis',
                    detail: 'High-temperature smelters split lunar oxide ores into breathing oxygen plus raw aluminum, silicon, and iron alloys.'
                }
            ],
            infrastructure: [
                {
                    name: 'Shackleton Cryo-Ice Refinery',
                    category: 'Propellant ISRU',
                    status: '1,800 t/yr Output',
                    capacity: 78
                },
                {
                    name: 'Regolith Sintering Fleet',
                    category: 'Autonomous Construction',
                    status: '14 Vaults Completed',
                    capacity: 84
                },
                {
                    name: 'MW-Class Modular Nuclear Plant',
                    category: 'Industrial Power',
                    status: '8.5 MW Grid',
                    capacity: 70
                }
            ],
            hotspots: [
                {
                    id: 'shackleton-refinery',
                    label: 'Shackleton Ice Refinery',
                    subtitle: 'Thermal Ice Extraction Plant',
                    siteType: 'isru-mining',
                    variant: 'refinery',
                    lat: -87.2,
                    lon: -18.0,
                    altitude: 0,
                    stats: '40 K Cryo Pit • 1,800 t/yr H2O Processed',
                    specs: [
                        { label: 'Throughput', value: '1,800 t/yr H2O' },
                        { label: 'Extraction', value: 'Sublimation tents' },
                        { label: 'Electrolysis', value: '8:1 LOX/LH2 split' },
                        { label: 'Power Draw', value: '4.2 MW thermal' }
                    ],
                    description:
                        'Heated dome tents sublimate buried ice inside permanently shadowed craters and pipe vapor uphill to sunlit electrolysis plants.'
                },
                {
                    id: 'regolith-vaults',
                    label: 'Sintered Habitat Vaults',
                    subtitle: '3D-Printed Basalt Domes',
                    siteType: 'isru-mining',
                    variant: 'vaults',
                    lat: -78.0,
                    lon: 10.0,
                    altitude: 0,
                    stats: '3.2 m Shielding • 85 Residents & Engineers',
                    specs: [
                        { label: 'Shell Thick', value: '3.2 m sintered basalt' },
                        { label: 'Method', value: 'Microwave 3D print' },
                        { label: 'Occupancy', value: '85 engineers' },
                        { label: 'Rad Shield', value: 'SPE / GCR hardened' }
                    ],
                    description:
                        'Pressurized agricultural and fabrication bays buried under laser-sintered lunar concrete for solar-storm immunity.'
                },
                {
                    id: 'propellant-pad',
                    label: 'South-Ridge Tanker Port',
                    subtitle: 'LOX/LH2 Reusable Launch Complex',
                    siteType: 'isru-mining',
                    variant: 'pad',
                    lat: -71.5,
                    lon: -28.0,
                    altitude: 0,
                    stats: 'Sintered Blast Apron • 24 Launches/Yr',
                    specs: [
                        { label: 'Cadence', value: '24 tanker sorties/yr' },
                        { label: 'Pad Surface', value: 'Vitrified regolith' },
                        { label: 'Fuel Grade', value: 'Cryo LOX / LH2' },
                        { label: 'Delta-V Sav', value: '65% vs Earth launch' }
                    ],
                    description:
                        'Dedicated fueling pad launching lunar-derived oxygen and hydrogen tankers to orbital fuel depots.'
                }
            ]
        },
        {
            id: 'mass-driver',
            index: 6,
            year: 2056,
            yearLabel: '2052–2060',
            shortTitle: 'Maglev & Mass Driver',
            title: 'Solar Power Ring & Electromagnetic Launch',
            phase: 'industrial',
            phaseLabel: 'Heavy Lunar Industry',
            accent: '#ffa94d',
            camera: {
                lon: -22.0,
                lat: -48.0,
                zoom: 1.1,
                sunLon: -95,
                sunLat: 4
            },
            metrics: {
                crew: 650,
                powerMW: 120,
                assets: 840,
                outputTons: 45000,
                index: 81
            },
            summary:
                'Lunar manufacturing reaches heavy-industry scale. High-voltage HVDC transmission grids link polar and mid-latitude solar farms fabricated from lunar silicon; superconducting maglev lines haul ore across craters to a 4 km electromagnetic mass driver flinging raw metals into orbit with zero rocket fuel.',
            transitionNote:
                'Glowing solar power conduits span crater rims; maglev cargo trains and electromagnetic mass-driver coils fling payload canisters into orbit.',
            agencies: ['Lunar Grid Authority', 'Cislunar Heavy Industries', 'Global Space Coalition'],
            sourceLabel: 'ESA Moon Village & Power Concepts',
            sourceUrl: 'https://www.esa.int/About_Us/Ministerial_Council_2016/Moon_Village',
            keyEvents: [
                {
                    year: '2052',
                    title: 'Lunar Silicon Solar Farms',
                    detail: 'Robotic rovers melt regolith into solar cells on-site, expanding the lunar grid past 120 MW without launching panels from Earth.'
                },
                {
                    year: '2055',
                    title: 'Superconducting Maglev Spine',
                    detail: 'Zero-dust magnetic levitation rail connects Shackleton refineries to mid-latitude ilmenite strip mines at 240 km/h.'
                },
                {
                    year: '2058',
                    title: 'Electromagnetic Mass Driver Online',
                    detail: 'Linear induction accelerator accelerates 2-ton aluminum/titanium ingots to 2.38 km/s escape-orbit transfer velocity.'
                }
            ],
            infrastructure: [
                {
                    name: 'Polar-Equatorial Solar Ring',
                    category: 'Energy Grid',
                    status: '120 MW Continuous',
                    capacity: 88
                },
                {
                    name: 'Superconducting Maglev Freight',
                    category: 'Rail Network',
                    status: '620 km Operational',
                    capacity: 91
                },
                {
                    name: '4 km Electromagnetic Mass Driver',
                    category: 'Orbital Launch',
                    status: '45,000 t/yr Throughput',
                    capacity: 85
                }
            ],
            hotspots: [
                {
                    id: 'mass-driver-track',
                    label: 'South-Ridge Mass Driver',
                    subtitle: '4 km Linear Coil Accelerator',
                    siteType: 'mass-driver',
                    variant: 'driver',
                    lat: -68.0,
                    lon: -35.0,
                    altitude: 0,
                    stats: '2.38 km/s Exit Velocity • 120 Launches/Day',
                    specs: [
                        { label: 'Track Length', value: '4.0 km superconducting' },
                        { label: 'Exit Vel', value: '2.38 km/s orbital' },
                        { label: 'Throughput', value: '45,000 t/yr alloys' },
                        { label: 'Cadence', value: '120 ingots/day' }
                    ],
                    description:
                        'Vacuum-native electromagnetic railgun flinging sintered ingots and water canisters directly to orbital catcher tugs.'
                },
                {
                    id: 'maglev-corridor',
                    label: 'Maglev Cargo Spine',
                    subtitle: 'Dust-Free Rail Corridor',
                    siteType: 'mass-driver',
                    variant: 'maglev',
                    lat: -56.0,
                    lon: -8.0,
                    altitude: 0,
                    stats: '620 km Track • 100% Lunar-Smelted Aluminum',
                    specs: [
                        { label: 'Corridor', value: '620 km double rail' },
                        { label: 'Cruise Speed', value: '240 km/h levitated' },
                        { label: 'Guideway', value: 'Lunar Al-Ti alloy' },
                        { label: 'Dust Wear', value: 'Zero wheel contact' }
                    ],
                    description:
                        'Elevated magnetic levitation guideway preventing abrasive regolith wear while transporting raw ore and pressurized crew pods.'
                },
                {
                    id: 'solar-ring-node',
                    label: 'Solar Power Ring Hub',
                    subtitle: 'In-Situ Silicon Photovoltaics',
                    siteType: 'mass-driver',
                    variant: 'solar',
                    lat: -38.0,
                    lon: 18.0,
                    altitude: 0,
                    stats: '120 MW Peak • Superconducting HVDC Trunk',
                    specs: [
                        { label: 'Grid Output', value: '120 MW continuous' },
                        { label: 'Cell Source', value: 'Regolith-smelted Si' },
                        { label: 'Trunk Line', value: 'HVDC superconducting' },
                        { label: 'Coverage', value: 'Polar + mid-latitudes' }
                    ],
                    description:
                        'Automated photovoltaic fabrication fields paving crater slopes to feed smelters and electromagnetic launch capacitors.'
                }
            ]
        },
        {
            id: 'selene-2070',
            index: 7,
            year: 2070,
            yearLabel: '2065–2070',
            shortTitle: 'Selene 2070',
            title: 'Cislunar Industrial Civilization',
            phase: 'horizon',
            phaseLabel: '2070 Optimistic Horizon',
            accent: '#b197fc',
            camera: {
                lon: -14.0,
                lat: -22.0,
                zoom: 1.0,
                sunLon: -108,
                sunLat: 6
            },
            metrics: {
                crew: 4200,
                powerMW: 1400,
                assets: 3500,
                outputTons: 420000,
                index: 100
            },
            summary:
                'By 2070, the Moon serves as humanity’s industrial shipyard and clean-energy foundry. Over 4,200 engineers, scientists, and permanent residents inhabit pressurized lava-tube cities and Shackleton domes, building deep-space vessels and space-based solar power stations for Earth in low gravity.',
            transitionNote:
                'Warm city lights glow across the lunar nightside; orbital shipyards and multi-lane cislunar shuttles link Earth and Moon.',
            agencies: ['Selene Port Authority', 'Global Lunar Federation', 'Cislunar Shipyards'],
            sourceLabel: 'NASA Cislunar Economic Vision',
            sourceUrl: 'https://www.nasa.gov/exploration-systems-development/',
            keyEvents: [
                {
                    year: '2065',
                    title: 'Marius Hills Lava-Tube Metropolis',
                    detail: 'Kilometer-wide natural volcanic caverns sealed into climate-controlled biosphere districts shielded from all radiation.'
                },
                {
                    year: '2068',
                    title: 'Selene Orbital Shipyard & SBSP',
                    detail: 'Lunar-built trusses and mirrors assemble Gigawatt Space-Based Solar Power satellites beaming clean baseload energy to Earth.'
                },
                {
                    year: '2070',
                    title: 'Self-Sustaining Cislunar Economy',
                    detail: '92% of structural mass for Mars and outer-planet expeditions is manufactured and fueled directly from the Moon.'
                }
            ],
            infrastructure: [
                {
                    name: 'Marius Hills & Shackleton Cities',
                    category: 'Civic Biosphere',
                    status: '4,200 Residents',
                    capacity: 100
                },
                {
                    name: '1.4 GW Fusion & Solar Ring Grid',
                    category: 'Civilization Power',
                    status: 'Global Circum-Lunar',
                    capacity: 96
                },
                {
                    name: 'Selene Orbital Shipyard',
                    category: 'Deep-Space Foundry',
                    status: '12 Vessels/Yr Built',
                    capacity: 94
                }
            ],
            hotspots: [
                {
                    id: 'shackleton-metropolis',
                    label: 'Shackleton Metropolis',
                    subtitle: 'South Polar Industrial Capital',
                    siteType: 'metropolis',
                    variant: 'polar',
                    lat: -84.0,
                    lon: 8.0,
                    altitude: 0,
                    stats: '2,600 Residents • 850 MW Industrial Port',
                    specs: [
                        { label: 'Population', value: '2,600 permanent' },
                        { label: 'Grid Draw', value: '850 MW fusion+solar' },
                        { label: 'Biosphere', value: 'Multi-dome closed loop' },
                        { label: 'Transit', value: 'Maglev & spaceport' }
                    ],
                    description:
                        'Multi-tiered pressurized dome network, hydroponic farms, and mass-driver spaceport radiating warm lights across the polar horizon.'
                },
                {
                    id: 'marius-lava-city',
                    label: 'Marius Hills Lava City',
                    subtitle: 'Subsurface Biosphere Dome',
                    siteType: 'metropolis',
                    variant: 'lavatube',
                    lat: 14.0,
                    lon: -56.0,
                    altitude: 0,
                    stats: '1,600 Residents • Natural Basalt Shielding',
                    specs: [
                        { label: 'Population', value: '1,600 residents' },
                        { label: 'Overburden', value: '40 m volcanic basalt' },
                        { label: 'Temp Swing', value: 'Constant 21 °C' },
                        { label: 'Districts', value: 'Foundries + gardens' }
                    ],
                    description:
                        'Monumental skylight-capped volcanic lava tube housing manufacturing foundries, zero-dust optics labs, and civic gardens.'
                },
                {
                    id: 'selene-shipyard',
                    label: 'Selene Orbital Shipyard',
                    subtitle: 'Lunar-Built Deep Space Port',
                    siteType: 'shipyard',
                    variant: 'drydock',
                    lat: -8.0,
                    lon: 36.0,
                    altitude: 0.36,
                    stats: 'Orbital Assembly Ring • Mass-Driver Catcher',
                    specs: [
                        { label: 'Local Mass', value: '95% lunar-sourced' },
                        { label: 'Gantry Span', value: '1.2 km zero-G truss' },
                        { label: 'Output', value: '12 vessels/yr' },
                        { label: 'Products', value: 'Mars liners + SBSP' }
                    ],
                    description:
                        'Constructed 95% from lunar titanium, aluminum, and glass; assembles Mars liners and clean-energy satellites for Earth.'
                }
            ]
        }
    ];

    global.LunarApp.INITIAL_LOGS = [
        {
            id: 'log-1969',
            author: 'Flight Director Archive',
            title: 'Tranquility Base Sample Baseline',
            year: 1969,
            category: 'Science',
            confidence: 100,
            includeInTimeline: true,
            notes: 'Apollo 11 mare basalt confirmed 40%+ oxygen bound in metal oxides—laying the scientific foundation for future ISRU.',
            createdAt: '1969-07-20',
            isPreset: true
        },
        {
            id: 'log-2034',
            author: 'Artemis Ops Desk',
            title: 'South Pole Microgrid Commissioning',
            year: 2034,
            category: 'Energy',
            confidence: 88,
            includeInTimeline: true,
            notes: 'Combining 10 m vertical solar masts on Connecting Ridge with 40 kW fission units eliminates 14-day night power gaps.',
            createdAt: '2026-11-12',
            isPreset: true
        },
        {
            id: 'log-2062',
            author: 'Selene Planning Group',
            title: 'Orbital Mass-Driver Catcher Sync',
            year: 2062,
            category: 'Transport',
            confidence: 74,
            includeInTimeline: true,
            notes: 'Electromagnetic launch reduces propellant per ton delivered to Low Lunar Orbit by over 90%, enabling orbital shipyards.',
            createdAt: '2026-12-01',
            isPreset: true
        }
    ];
})(window);
