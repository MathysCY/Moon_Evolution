/**
 * SELENE 2070 — Procedural 3D Moon & Animated Era Transition Engine
 *
 * Renders:
 *  - Deep space starfield, faint galactic dust band, & Earth with Rayleigh glow
 *  - Procedural equirectangular lunar terrain (maria, craters, rays, bump, polar ice, 2070 city lights)
 *  - Real-time 3D sphere shading (Lommel-Seeliger regolith photometry + earthshine)
 *  - Z-sorted orbital & surface animations for every transition between 1969 and 2070
 *  - Synchronized 3D->2D hotspot projection callback for clickable Vue markers
 */
(function (global) {
    'use strict';

    global.LunarApp = global.LunarApp || {};

    const DEG2RAD = Math.PI / 180;
    const TWO_PI = Math.PI * 2;

    function clamp(v, min, max) {
        return v < min ? min : v > max ? max : v;
    }

    function lerp(a, b, t) {
        return a + (b - a) * t;
    }

    function smoothstep(edge0, edge1, x) {
        const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
        return t * t * (3 - 2 * t);
    }

    // Deterministic seeded PRNG (Mulberry32)
    function createRng(seed) {
        let s = seed >>> 0;
        return function () {
            s += 0x6d2b79f5;
            let t = Math.imul(s ^ (s >>> 15), 1 | s);
            t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }

    // Smooth tiled 2D value noise for seamless equirectangular textures
    function createNoise2D(seed, gridW, gridH) {
        const rng = createRng(seed);
        const grid = new Float32Array(gridW * gridH);
        for (let i = 0; i < grid.length; i++) {
            grid[i] = rng();
        }
        return function (nx, ny) {
            const fx = ((nx % 1) + 1) % 1 * gridW;
            const fy = clamp(ny, 0, 0.9999) * gridH;
            const x0 = Math.floor(fx) % gridW;
            const y0 = Math.floor(fy) % gridH;
            const x1 = (x0 + 1) % gridW;
            const y1 = Math.min(y0 + 1, gridH - 1);
            const tx = fx - Math.floor(fx);
            const ty = fy - Math.floor(fy);
            const sx = tx * tx * (3 - 2 * tx);
            const sy = ty * ty * (3 - 2 * ty);

            const v00 = grid[y0 * gridW + x0];
            const v10 = grid[y0 * gridW + x1];
            const v01 = grid[y1 * gridW + x0];
            const v11 = grid[y1 * gridW + x1];

            return lerp(lerp(v00, v10, sx), lerp(v01, v11, sx), sy);
        };
    }

    /**
     * Generates a 1024x512 high-resolution procedural equirectangular lunar texture set once on init.
     */
    function buildLunarMaps() {
        const W = 1024;
        const H = 512;
        const total = W * H;

        const albedo = new Float32Array(total);
        const height = new Float32Array(total);
        const iceMask = new Float32Array(total);
        const cityMask = new Float32Array(total);

        const n1 = createNoise2D(1969, 16, 8);
        const n2 = createNoise2D(1973, 32, 16);
        const n3 = createNoise2D(2009, 64, 32);
        const n4 = createNoise2D(2033, 128, 64);
        const n5 = createNoise2D(2070, 256, 128);
        const n6 = createNoise2D(2099, 512, 256);

        // Major lunar maria (selenographic lat/lon + radius + darkness)
        const maria = [
            { lat: 18, lon: -44, rx: 32, ry: 28, d: 0.37 },  // Oceanus Procellarum North
            { lat: -4, lon: -46, rx: 28, ry: 24, d: 0.35 },  // Oceanus Procellarum South
            { lat: 33, lon: -16, rx: 20, ry: 17, d: 0.41 },  // Mare Imbrium
            { lat: 27, lon: 18, rx: 14, ry: 13, d: 0.37 },   // Mare Serenitatis
            { lat: 9, lon: 31, rx: 16, ry: 13, d: 0.38 },    // Mare Tranquillitatis
            { lat: 17, lon: 59, rx: 10, ry: 9, d: 0.39 },    // Mare Crisium
            { lat: -6, lon: 50, rx: 13, ry: 12, d: 0.33 },   // Mare Fecunditatis
            { lat: -15, lon: 35, rx: 10, ry: 9, d: 0.34 },   // Mare Nectaris
            { lat: 14, lon: 4, rx: 8, ry: 7, d: 0.31 },      // Mare Vaporum
            { lat: -21, lon: -17, rx: 14, ry: 12, d: 0.31 }, // Mare Nubium
            { lat: -24, lon: -39, rx: 10, ry: 9, d: 0.32 },  // Mare Humorum
            { lat: -5, lon: -68, rx: 5, ry: 5, d: 0.38 },    // Grimaldi dark floor
            { lat: 51.6, lon: -9.3, rx: 3.2, ry: 2.8, d: 0.36 }, // Plato dark floor
            { lat: -53, lon: -168, rx: 36, ry: 28, d: 0.22 } // South Pole-Aitken Basin
        ];

        // Industrial city clusters (glow in 2045–2070 on nightside)
        const cityClusters = [
            { lat: -84, lon: 8, r: 8.5, intensity: 1.0 },   // Shackleton Metropolis
            { lat: -78, lon: -20, r: 6.5, intensity: 0.85 }, // Cabeus / Mass Driver Port
            { lat: -56, lon: -8, r: 5.5, intensity: 0.72 },  // Maglev Hub
            { lat: -38, lon: 18, r: 5.0, intensity: 0.65 },  // Solar Ring Hub
            { lat: 14, lon: -56, r: 7.0, intensity: 0.92 },  // Marius Hills Lava City
            { lat: 1, lon: 23, r: 4.8, intensity: 0.68 },    // Tranquility Heritage Port
            { lat: 26, lon: 4, r: 4.2, intensity: 0.55 }     // Hadley Industrial Annex
        ];

        // 1. Base highland fBm + lunar maria + polar ice & city light masks
        for (let y = 0; y < H; y++) {
            const v = y / H;
            const lat = (0.5 - v) * 180; // +90 top, -90 bottom
            const cosLat = Math.max(0.15, Math.cos(lat * DEG2RAD));

            for (let x = 0; x < W; x++) {
                const u = x / W;
                const lon = (u - 0.5) * 360;
                const idx = y * W + x;

                const fbm =
                    n1(u, v) * 0.38 +
                    n2(u, v) * 0.24 +
                    n3(u, v) * 0.16 +
                    n4(u, v) * 0.11 +
                    n5(u, v) * 0.07 +
                    n6(u, v) * 0.04;

                let baseAlb = 0.45 + fbm * 0.36;
                let elev = fbm * 0.72;

                // Carve maria basins with organic noise edges
                const warp = (n3(u * 1.4, v * 1.4) - 0.5) * 11;
                for (let m = 0; m < maria.length; m++) {
                    const mare = maria[m];
                    let dLon = lon - mare.lon;
                    if (dLon > 180) dLon -= 360;
                    if (dLon < -180) dLon += 360;
                    const dx = (dLon * cosLat + warp * 0.45) / mare.rx;
                    const dy = (lat - mare.lat + warp * 0.35) / mare.ry;
                    const dist2 = dx * dx + dy * dy;
                    if (dist2 < 1.25) {
                        const falloff = smoothstep(1.25, 0.15, dist2);
                        baseAlb -= mare.d * falloff * (0.82 + 0.36 * n4(u * 2, v * 2));
                        elev -= 0.26 * falloff;
                    }
                }

                // Polar ice deposits around South Pole (-72°..-90°)
                if (lat < -72) {
                    const poleFactor = smoothstep(-72, -89, lat);
                    const patch = smoothstep(0.42, 0.78, n3(u * 3, v * 3) * 0.65 + n4(u * 5, v * 5) * 0.35);
                    iceMask[idx] = clamp(poleFactor * patch * 1.25, 0, 1);
                }

                // 2070 city lights mask
                let city = 0;
                for (let c = 0; c < cityClusters.length; c++) {
                    const cl = cityClusters[c];
                    let dLon = lon - cl.lon;
                    if (dLon > 180) dLon -= 360;
                    if (dLon < -180) dLon += 360;
                    const dist = Math.hypot(dLon * cosLat, lat - cl.lat);
                    if (dist < cl.r) {
                        const core = smoothstep(cl.r, 0, dist);
                        const sparkle = smoothstep(0.42, 0.85, n5(u * 4.5, v * 4.5));
                        const streetGrid = smoothstep(0.54, 0.72, n4(u * 6, v * 6));
                        city = Math.max(city, cl.intensity * core * (0.45 + 0.55 * sparkle) * (0.5 + 0.5 * streetGrid));
                    }
                }
                cityMask[idx] = clamp(city, 0, 1);

                albedo[idx] = clamp(baseAlb, 0.11, 0.91);
                height[idx] = elev;
            }
        }

        // 2. 520+ Procedural multi-scale craters + Tycho, Copernicus, Kepler & Aristarchus rays
        const rng = createRng(42069);
        const craters = [];
        for (let i = 0; i < 520; i++) {
            const big = i < 28;
            const med = i >= 28 && i < 160;
            craters.push({
                lat: (rng() * 172) - 86,
                lon: (rng() * 360) - 180,
                radDeg: big ? 5.2 + rng() * 10.5 : med ? 1.8 + rng() * 3.6 : 0.65 + rng() * 1.35,
                depth: big ? 0.28 : med ? 0.19 : 0.11,
                brightRim: 0.08 + rng() * 0.14
            });
        }
        // Key iconic craters & bright ray systems
        craters.push({ lat: -43.3, lon: -11.2, radDeg: 5.5, depth: 0.30, brightRim: 0.32, rays: true }); // Tycho
        craters.push({ lat: 9.6, lon: -20.1, radDeg: 5.0, depth: 0.28, brightRim: 0.28, rays: true });  // Copernicus
        craters.push({ lat: 8.1, lon: -38.0, radDeg: 2.8, depth: 0.22, brightRim: 0.26, rays: true });  // Kepler
        craters.push({ lat: 23.7, lon: -47.4, radDeg: 3.1, depth: 0.24, brightRim: 0.30, rays: true }); // Aristarchus
        craters.push({ lat: -89.2, lon: 0.0, radDeg: 4.5, depth: 0.32, brightRim: 0.24 });               // Shackleton

        for (let c = 0; c < craters.length; c++) {
            const cr = craters[c];
            const cosLat = Math.max(0.2, Math.cos(cr.lat * DEG2RAD));
            const maxLatSpan = cr.rays ? cr.radDeg * 5.4 : cr.radDeg * 1.65;
            const maxLonSpan = maxLatSpan / cosLat;

            const minY = clamp(Math.floor(((90 - (cr.lat + maxLatSpan)) / 180) * H), 0, H - 1);
            const maxY = clamp(Math.ceil(((90 - (cr.lat - maxLatSpan)) / 180) * H), 0, H - 1);
            const spanX = Math.ceil((maxLonSpan / 360) * W);
            const centerX = Math.round(((cr.lon + 180) / 360) * W);

            for (let y = minY; y <= maxY; y++) {
                const lat = (0.5 - y / H) * 180;
                const dy = lat - cr.lat;

                for (let dxPx = -spanX; dxPx <= spanX; dxPx++) {
                    const x = ((centerX + dxPx) % W + W) % W;
                    const lon = (x / W - 0.5) * 360;
                    let dLon = lon - cr.lon;
                    if (dLon > 180) dLon -= 360;
                    if (dLon < -180) dLon += 360;

                    const dx = dLon * cosLat;
                    const dist = Math.hypot(dx, dy);
                    const r = dist / cr.radDeg;
                    const idx = y * W + x;

                    if (r < 1.55) {
                        if (r < 0.85) {
                            const bowl = Math.cos((r / 0.85) * Math.PI * 0.5);
                            height[idx] -= cr.depth * bowl;
                            albedo[idx] -= 0.03 * bowl;
                        } else {
                            const rimT = 1 - Math.abs(r - 1.0) / 0.55;
                            if (rimT > 0) {
                                height[idx] += cr.depth * 0.52 * rimT * rimT;
                                albedo[idx] = clamp(albedo[idx] + cr.brightRim * rimT * 0.55, 0.1, 0.94);
                            }
                        }
                    }

                    if (cr.rays && r > 0.9 && r < 5.2) {
                        const angle = Math.atan2(dy, dx);
                        const rayPattern = Math.pow(0.5 + 0.5 * Math.sin(angle * 13 + Math.cos(angle * 5) * 2.2), 3);
                        const fade = smoothstep(5.2, 1.0, r);
                        albedo[idx] = clamp(albedo[idx] + rayPattern * fade * 0.15, 0.1, 0.95);
                    }
                }
            }
        }

        // 3. Central-difference surface normal slopes for crisp terminator micro-relief
        const bumpX = new Float32Array(total);
        const bumpY = new Float32Array(total);
        for (let y = 0; y < H; y++) {
            const ym = Math.max(0, y - 1);
            const yp = Math.min(H - 1, y + 1);
            for (let x = 0; x < W; x++) {
                const xm = (x - 1 + W) % W;
                const xp = (x + 1) % W;
                const idx = y * W + x;
                bumpX[idx] = (height[y * W + xp] - height[y * W + xm]) * 3.2;
                bumpY[idx] = (height[yp * W + x] - height[ym * W + x]) * 3.2;
            }
        }

        return { W, H, albedo, bumpX, bumpY, iceMask, cityMask };
    }

    /**
     * Generates a 256x128 procedural Earth texture for the upper-left background globe.
     */
    function buildEarthMap() {
        const W = 256;
        const H = 128;
        const data = new Uint8ClampedArray(W * H * 3);
        const contNoise = createNoise2D(777, 16, 8);
        const detailNoise = createNoise2D(888, 36, 18);
        const cloudNoise = createNoise2D(999, 32, 16);

        for (let y = 0; y < H; y++) {
            const v = y / H;
            const latFactor = Math.abs(v - 0.5) * 2;
            for (let x = 0; x < W; x++) {
                const u = x / W;
                const landVal = contNoise(u, v) * 0.72 + detailNoise(u, v) * 0.28;
                const cloudVal = smoothstep(0.52, 0.84, cloudNoise(u + 0.15, v) * 0.7 + detailNoise(u, v) * 0.3);

                let r, g, b;
                if (latFactor > 0.86) {
                    r = 224; g = 235; b = 248;
                } else if (landVal > 0.54) {
                    const dry = smoothstep(0.56, 0.75, detailNoise(u + 0.3, v));
                    r = lerp(42, 140, dry);
                    g = lerp(96, 124, dry);
                    b = lerp(62, 86, dry);
                } else {
                    const shallow = smoothstep(0.46, 0.54, landVal);
                    r = lerp(12, 26, shallow);
                    g = lerp(48, 102, shallow);
                    b = lerp(114, 174, shallow);
                }

                r = lerp(r, 244, cloudVal * 0.8);
                g = lerp(g, 248, cloudVal * 0.8);
                b = lerp(b, 255, cloudVal * 0.84);

                const idx = (y * W + x) * 3;
                data[idx] = r;
                data[idx + 1] = g;
                data[idx + 2] = b;
            }
        }
        return { W, H, data };
    }

    /**
     * LunarEngine class managing animation loop, rendering, and hotspot projections.
     */
    class LunarEngine {
        constructor(canvas, eras, options) {
            this.canvas = canvas;
            this.ctx = canvas.getContext('2d', { alpha: false });
            this.eras = eras;
            this.options = options || {};

            this.progress = 0;
            this.isDossierOpen = true;
            this.reducedMotion = false;
            this.selectedHotspotId = null;
            this.focusedHotspot = null;
            this.lastFocusedHotspot = null;
            this.focusZoom = 0;

            // Gentle interactive user look offset (in degrees)
            this.userYaw = 0;
            this.userPitch = 0;
            this.targetUserYaw = 0;
            this.targetUserPitch = 0;
            this.isDragging = false;
            this.lastPointer = { x: 0, y: 0 };

            // Layout metrics updated on resize
            this.width = 1280;
            this.height = 800;
            this.dpr = 1;
            this.moonCenterX = 640;
            this.moonCenterY = 400;
            this.moonRadius = 220;
            this.earthPos = { x: 180, y: 150, r: 44 };

            // Procedural maps
            this.maps = buildLunarMaps();
            this.earthMap = buildEarthMap();
            this.stars = this._createStars(340);

            // Offscreen Moon sphere raster buffer (440x440)
            this.sphereSize = 440;
            this.sphereCanvas = document.createElement('canvas');
            this.sphereCanvas.width = this.sphereSize;
            this.sphereCanvas.height = this.sphereSize;
            this.sphereCtx = this.sphereCanvas.getContext('2d');
            this.sphereImage = this.sphereCtx.createImageData(this.sphereSize, this.sphereSize);
            this._buildSphereLookup();

            // Offscreen Earth raster buffer (160x160)
            this.earthSize = 160;
            this.earthCanvas = document.createElement('canvas');
            this.earthCanvas.width = this.earthSize;
            this.earthCanvas.height = this.earthSize;
            this.earthCtx = this.earthCanvas.getContext('2d');
            this.earthImage = this.earthCtx.createImageData(this.earthSize, this.earthSize);
            this._renderEarthSphere();

            this._rafId = null;
            this._time = 0;
            this._lastTs = 0;
            this._lastPinEmit = 0;

            this._bindPointerEvents();
            this.resize();
            this._startLoop();
        }

        _createStars(count) {
            const rng = createRng(19692070);
            const palette = ['#ffffff', '#dbe8ff', '#fff0d9', '#b8d4ff', '#ffd9b3'];
            const list = [];
            for (let i = 0; i < count; i++) {
                list.push({
                    x: rng(),
                    y: rng(),
                    size: rng() < 0.82 ? 0.7 + rng() * 0.9 : 1.5 + rng() * 1.1,
                    alpha: 0.25 + rng() * 0.7,
                    twinkleSpeed: 0.6 + rng() * 2.2,
                    twinklePhase: rng() * TWO_PI,
                    color: palette[Math.floor(rng() * palette.length)]
                });
            }
            return list;
        }

        _buildSphereLookup() {
            const S = this.sphereSize;
            const half = S * 0.5;
            const invR = 1 / (half - 2);
            const pixels = [];
            for (let py = 0; py < S; py++) {
                const vy = (half - py) * invR; // +1 top, -1 bottom
                for (let px = 0; px < S; px++) {
                    const vx = (px - half) * invR; // -1 left, +1 right
                    const r2 = vx * vx + vy * vy;
                    if (r2 <= 1.03) {
                        const r = Math.sqrt(r2);
                        const edgeAlpha = r <= 1.0 ? 1 : clamp(1 - (r - 1.0) / 0.03, 0, 1);
                        const vz = r2 < 1.0 ? Math.sqrt(1 - r2) : 0.001;
                        pixels.push({
                            idx: (py * S + px) * 4,
                            vx: r2 < 1.0 ? vx : vx / r,
                            vy: r2 < 1.0 ? vy : vy / r,
                            vz,
                            edgeAlpha
                        });
                    }
                }
            }
            this.spherePixels = pixels;
        }

        _renderEarthSphere() {
            const S = this.earthSize;
            const half = S * 0.5;
            const invR = 1 / (half - 2);
            const data = this.earthImage.data;
            const { W, H, data: mapData } = this.earthMap;
            const sunX = -0.58;
            const sunY = 0.26;
            const sunZ = 0.77;

            for (let py = 0; py < S; py++) {
                const vy = (half - py) * invR;
                for (let px = 0; px < S; px++) {
                    const vx = (px - half) * invR;
                    const r2 = vx * vx + vy * vy;
                    const outIdx = (py * S + px) * 4;
                    if (r2 > 1.02) {
                        data[outIdx + 3] = 0;
                        continue;
                    }
                    const r = Math.sqrt(r2);
                    const alpha = r <= 1.0 ? 255 : Math.round(clamp(1 - (r - 1.0) / 0.02, 0, 1) * 255);
                    const vz = r2 < 1.0 ? Math.sqrt(1 - r2) : 0;

                    const lat = Math.asin(clamp(vy, -1, 1));
                    const lon = Math.atan2(vx, vz) + 0.65;
                    const u = ((lon / TWO_PI) + 1) % 1;
                    const v = 0.5 - lat / Math.PI;
                    const mx = clamp(Math.floor(u * W), 0, W - 1);
                    const my = clamp(Math.floor(v * H), 0, H - 1);
                    const mIdx = (my * W + mx) * 3;

                    const ndotl = vx * sunX + vy * sunY + vz * sunZ;
                    const light = 0.06 + smoothstep(-0.15, 0.72, ndotl) * 0.96;
                    const rim = Math.pow(1 - vz, 3.0) * smoothstep(-0.2, 0.5, ndotl);

                    data[outIdx] = clamp(mapData[mIdx] * light + rim * 70, 0, 255);
                    data[outIdx + 1] = clamp(mapData[mIdx + 1] * light + rim * 150, 0, 255);
                    data[outIdx + 2] = clamp(mapData[mIdx + 2] * light + rim * 255, 0, 255);
                    data[outIdx + 3] = alpha;
                }
            }
            this.earthCtx.putImageData(this.earthImage, 0, 0);
        }

        _bindPointerEvents() {
            this._onPointerDown = (e) => {
                if (e.button !== undefined && e.button !== 0) return;
                this.isDragging = true;
                this.lastPointer = { x: e.clientX, y: e.clientY };
            };
            this._onPointerMove = (e) => {
                if (!this.isDragging) return;
                const dx = e.clientX - this.lastPointer.x;
                const dy = e.clientY - this.lastPointer.y;
                this.lastPointer = { x: e.clientX, y: e.clientY };
                this.targetUserYaw = clamp(this.targetUserYaw - dx * 0.14, -22, 22);
                this.targetUserPitch = clamp(this.targetUserPitch + dy * 0.12, -16, 16);
            };
            this._onPointerUp = () => {
                this.isDragging = false;
            };
            this._onDoubleClick = () => {
                this.targetUserYaw = 0;
                this.targetUserPitch = 0;
            };

            this.canvas.addEventListener('pointerdown', this._onPointerDown);
            global.addEventListener('pointermove', this._onPointerMove);
            global.addEventListener('pointerup', this._onPointerUp);
            this.canvas.addEventListener('dblclick', this._onDoubleClick);
        }

        setState({ progress, isDossierOpen, reducedMotion, selectedHotspotId, focusedHotspot }) {
            if (typeof progress === 'number') this.progress = clamp(progress, 0, this.eras.length - 1);
            if (typeof isDossierOpen === 'boolean') this.isDossierOpen = isDossierOpen;
            if (typeof reducedMotion === 'boolean') this.reducedMotion = reducedMotion;
            if (selectedHotspotId !== undefined) this.selectedHotspotId = selectedHotspotId;
            if (focusedHotspot !== undefined) {
                this.focusedHotspot = focusedHotspot;
                if (focusedHotspot) {
                    this.lastFocusedHotspot = focusedHotspot;
                }
            }
        }

        resize() {
            const rect = this.canvas.parentElement
                ? this.canvas.parentElement.getBoundingClientRect()
                : { width: global.innerWidth, height: global.innerHeight };

            this.width = Math.max(320, Math.round(rect.width));
            this.height = Math.max(320, Math.round(rect.height));
            this.dpr = Math.min(global.devicePixelRatio || 1, 2);

            this.canvas.width = Math.round(this.width * this.dpr);
            this.canvas.height = Math.round(this.height * this.dpr);
            this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
        }

        _getInterpolatedCamera() {
            const maxIdx = this.eras.length - 1;
            const p = clamp(this.progress, 0, maxIdx);
            const i0 = Math.floor(p);
            const i1 = Math.min(maxIdx, i0 + 1);
            const tRaw = p - i0;
            const t = tRaw * tRaw * (3 - 2 * tRaw);

            const c0 = this.eras[i0].camera;
            const c1 = this.eras[i1].camera;

            let lon = lerp(c0.lon, c1.lon, t) + this.userYaw;
            let lat = clamp(lerp(c0.lat, c1.lat, t) + this.userPitch, -89, 89);
            let zoom = lerp(c0.zoom, c1.zoom, t);

            // Smooth zoom-in & pan toward focused hotspot site
            if (this.focusZoom > 0.001 && this.lastFocusedHotspot) {
                const fEase = this.focusZoom * this.focusZoom * (3 - 2 * this.focusZoom);
                const hs = this.lastFocusedHotspot;
                // Shortest angular delta for longitude
                let dLon = hs.lon - lon;
                if (dLon > 180) dLon -= 360;
                if (dLon < -180) dLon += 360;
                lon = lon + dLon * fEase;
                lat = clamp(lerp(lat, clamp(hs.lat, -88, 88), fEase), -89, 89);
                zoom = lerp(zoom, 2.65, fEase);
            }

            return {
                lon,
                lat,
                zoom,
                sunLon: lerp(c0.sunLon, c1.sunLon, t),
                sunLat: lerp(c0.sunLat, c1.sunLat, t)
            };
        }

        _updateLayoutMetrics(cam) {
            const isDockedSide = this.width >= 900;
            const isMobile = this.width < 768;
            const dossierW = this.width >= 1160 ? 360 : 320;

            // Shift Moon gracefully left when side Inspector is docked
            const dossierOffset = isDockedSide && this.isDossierOpen ? -dossierW * 0.48 : 0;
            const topSafe = isMobile ? 20 : 54;
            const bottomSafe = !isDockedSide && this.isDossierOpen
                ? Math.round(this.height * 0.44) + 96
                : isMobile ? 104 : 112;
            const usableH = Math.max(160, this.height - topSafe - bottomSafe);
            const usableW = isDockedSide && this.isDossierOpen ? this.width - dossierW : this.width;

            const baseR = Math.min(usableW * 0.30, usableH * 0.41);
            this.moonRadius = clamp(baseR, 76, 260) * cam.zoom;
            this.moonCenterX = this.width * 0.5 + dossierOffset;
            this.moonCenterY = topSafe + usableH * 0.48;

            // Earth tucked in upper-left sky, subtly responding to camera shift
            const earthScale = isMobile ? 0.58 : 1.0;
            this.earthPos = {
                x: clamp(this.width * (isMobile ? 0.14 : 0.11) - cam.lon * 0.45, 58, 240),
                y: clamp(topSafe + (isMobile ? 42 : 76) - cam.lat * 0.25, topSafe + 28, this.height * 0.34),
                r: Math.round(38 * earthScale * (1 + (this.progress / 7) * 0.12))
            };
        }

        /**
         * Projects a selenographic (latDeg, lonDeg, altitudeRatio) coordinate into screen space.
         */
        _projectPoint(latDeg, lonDeg, altitude, cam) {
            const lat = latDeg * DEG2RAD;
            const lon = lonDeg * DEG2RAD;
            const camLon = cam.lon * DEG2RAD;
            const camLat = cam.lat * DEG2RAD;

            const cosLat = Math.cos(lat);
            const mx = cosLat * Math.sin(lon);
            const my = Math.sin(lat);
            const mz = cosLat * Math.cos(lon);

            // Rotate by -camLon around Y
            const cosCLon = Math.cos(camLon);
            const sinCLon = Math.sin(camLon);
            const x1 = mx * cosCLon - mz * sinCLon;
            const y1 = my;
            const z1 = mx * sinCLon + mz * cosCLon;

            // Rotate by +camLat around X
            const cosCLat = Math.cos(camLat);
            const sinCLat = Math.sin(camLat);
            const vx = x1;
            const vy = y1 * cosCLat - z1 * sinCLat;
            const vz = y1 * sinCLat + z1 * cosCLat;

            const scale = (1 + (altitude || 0)) * this.moonRadius;
            return {
                vx,
                vy,
                vz,
                front: vz >= 0,
                sx: this.moonCenterX + vx * scale,
                sy: this.moonCenterY - vy * scale
            };
        }

        _renderMoonSphere(cam) {
            const { W, H, albedo, bumpX, bumpY, iceMask, cityMask } = this.maps;
            const data = this.sphereImage.data;

            const camLon = cam.lon * DEG2RAD;
            const camLat = cam.lat * DEG2RAD;
            const cosCLon = Math.cos(camLon);
            const sinCLon = Math.sin(camLon);
            const cosCLat = Math.cos(camLat);
            const sinCLat = Math.sin(camLat);

            // Sun vector in view space
            const sLon = cam.sunLon * DEG2RAD;
            const sLat = cam.sunLat * DEG2RAD;
            const sx = Math.cos(sLat) * Math.sin(sLon);
            const sy = Math.sin(sLat);
            const sz = Math.cos(sLat) * Math.cos(sLon);

            // Era-reactive surface overlays:
            // Polar ice discovery glow peaks during Orbital Mapping -> ISRU Mining
            const iceHighlight =
                smoothstep(1.4, 2.2, this.progress) * (1 - smoothstep(4.8, 6.2, this.progress));
            // 2070 warm lunar city lights awaken from 4.3 -> 7.0
            const cityGlowStrength = smoothstep(4.2, 6.8, this.progress);

            const pixels = this.spherePixels;
            const len = pixels.length;

            for (let i = 0; i < len; i++) {
                const p = pixels[i];
                const vx = p.vx;
                const vy = p.vy;
                const vz = p.vz;

                // Inverse camera pitch (around X)
                const y1 = vy * cosCLat + vz * sinCLat;
                const z1 = -vy * sinCLat + vz * cosCLat;
                const x1 = vx;

                // Inverse camera yaw (around Y)
                const mx = x1 * cosCLon + z1 * sinCLon;
                const my = y1;
                const mz = -x1 * sinCLon + z1 * cosCLon;

                const lat = Math.asin(clamp(my, -1, 1));
                const lon = Math.atan2(mx, mz);

                const u = lon / TWO_PI + 0.5; // 0..1
                const v = 0.5 - lat / Math.PI; // 0..1
                const fx = u * W;
                const fy = v * H;
                const tx0 = ((fx | 0) % W + W) % W;
                const ty0 = clamp(fy | 0, 0, H - 1);
                const tx1 = (tx0 + 1) % W;
                const ty1 = Math.min(H - 1, ty0 + 1);
                const wx = fx - Math.floor(fx);
                const wy = fy - Math.floor(fy);

                const row0 = ty0 * W;
                const row1 = ty1 * W;
                const idx00 = row0 + tx0;
                const idx10 = row0 + tx1;
                const idx01 = row1 + tx0;
                const idx11 = row1 + tx1;
                const mIdx = idx00;

                // Bilinear sample for razor-sharp crater rims at 440x440
                const alb = lerp(
                    lerp(albedo[idx00], albedo[idx10], wx),
                    lerp(albedo[idx01], albedo[idx11], wx),
                    wy
                );
                const bx = lerp(
                    lerp(bumpX[idx00], bumpX[idx10], wx),
                    lerp(bumpX[idx01], bumpX[idx11], wx),
                    wy
                );
                const by = lerp(
                    lerp(bumpY[idx00], bumpY[idx10], wx),
                    lerp(bumpY[idx01], bumpY[idx11], wx),
                    wy
                );

                // Perturb view normal with terrain micro-relief
                const nx = vx + bx * 0.48;
                const ny = vy + by * 0.48;
                const nz = vz;
                const invN = 1 / Math.hypot(nx, ny, nz);
                const pnx = nx * invN;
                const pny = ny * invN;
                const pnz = nz * invN;

                const ndotl = pnx * sx + pny * sy + pnz * sz;
                const ndotv = Math.max(0.06, pnz);

                let lit = 0;
                if (ndotl > 0) {
                    // Authentic Lommel-Seeliger + Lambert blend for dusty regolith
                    const lommel = (ndotl / (ndotl + ndotv * 0.85)) * 1.45;
                    const lambert = ndotl;
                    lit = lommel * 0.65 + lambert * 0.35;
                }

                // Soft terminator transition + subtle cool Earthshine on dark side
                const term = smoothstep(-0.08, 0.08, ndotl);
                const shade = 0.032 + term * lit * 1.18;

                // Cool subtle earthshine blue tint on nightside
                const nightTint = (1 - term) * 0.85;
                let r = alb * shade * 246 + nightTint * 9;
                let g = alb * shade * 244 + nightTint * 14;
                let b = alb * shade * 240 + nightTint * 24;

                // Subtle rim atmospheric scatter (dust halo / crisp edge)
                const rim = Math.pow(1 - vz, 4.2) * smoothstep(-0.1, 0.5, ndotl);
                r += rim * 38;
                g += rim * 44;
                b += rim * 56;

                // Polar ice radar/resource highlight (Eras 2-5)
                if (iceHighlight > 0.01) {
                    const ice = iceMask[mIdx] * iceHighlight;
                    if (ice > 0.01) {
                        r = lerp(r, 78, ice * 0.62);
                        g = lerp(g, 212, ice * 0.72);
                        b = lerp(b, 255, ice * 0.85);
                    }
                }

                // 2070 Warm city & industrial outpost lights on dark hemisphere / shadowed rims
                if (cityGlowStrength > 0.01) {
                    const city = cityMask[mIdx] * cityGlowStrength;
                    if (city > 0.01) {
                        const darkness = smoothstep(0.32, -0.08, ndotl);
                        const glow = city * (0.25 + 0.95 * darkness);
                        r += glow * 255;
                        g += glow * 176;
                        b += glow * 72;
                    }
                }

                const outIdx = p.idx;
                data[outIdx] = clamp(r, 0, 255);
                data[outIdx + 1] = clamp(g, 0, 255);
                data[outIdx + 2] = clamp(b, 0, 255);
                data[outIdx + 3] = (p.edgeAlpha * 255) | 0;
            }

            this.sphereCtx.putImageData(this.sphereImage, 0, 0);
        }

        _drawSpaceBackdrop(ctx, cam) {
            const w = this.width;
            const h = this.height;

            // Deep pro-tool dark-first backdrop (#0b0c0e)
            const bgGrad = ctx.createRadialGradient(
                this.moonCenterX,
                this.moonCenterY,
                this.moonRadius * 0.4,
                w * 0.5,
                h * 0.5,
                Math.max(w, h) * 0.85
            );
            bgGrad.addColorStop(0, '#12151c');
            bgGrad.addColorStop(0.55, '#0d0f13');
            bgGrad.addColorStop(1, '#0b0c0e');
            ctx.fillStyle = bgGrad;
            ctx.fillRect(0, 0, w, h);

            // Subtle Milky Way nebula diagonal band
            ctx.save();
            ctx.translate(w * 0.5, h * 0.45);
            ctx.rotate(-0.42);
            const nebGrad = ctx.createLinearGradient(0, -h * 0.25, 0, h * 0.25);
            nebGrad.addColorStop(0, 'rgba(65, 110, 190, 0)');
            nebGrad.addColorStop(0.5, 'rgba(84, 130, 220, 0.045)');
            nebGrad.addColorStop(1, 'rgba(65, 110, 190, 0)');
            ctx.fillStyle = nebGrad;
            ctx.fillRect(-w, -h * 0.25, w * 2, h * 0.5);
            ctx.restore();

            // Twinkling parallax starfield
            const pxShift = -cam.lon * 0.8;
            const pyShift = cam.lat * 0.6;
            for (let i = 0; i < this.stars.length; i++) {
                const st = this.stars[i];
                const sx = ((st.x * w + pxShift) % w + w) % w;
                const sy = ((st.y * h + pyShift) % h + h) % h;
                const twinkle = this.reducedMotion
                    ? 0.85
                    : 0.65 + 0.35 * Math.sin(this._time * st.twinkleSpeed + st.twinklePhase);
                ctx.globalAlpha = st.alpha * twinkle;
                ctx.fillStyle = st.color;
                ctx.beginPath();
                ctx.arc(sx, sy, st.size, 0, TWO_PI);
                ctx.fill();
            }
            ctx.globalAlpha = 1;

            // Earth in upper-left sky with atmospheric Rayleigh halo
            const ex = this.earthPos.x;
            const ey = this.earthPos.y;
            const er = this.earthPos.r;

            const earthGlow = ctx.createRadialGradient(ex, ey, er * 0.78, ex, ey, er * 1.9);
            earthGlow.addColorStop(0, 'rgba(72, 168, 255, 0.32)');
            earthGlow.addColorStop(0.6, 'rgba(56, 130, 240, 0.08)');
            earthGlow.addColorStop(1, 'rgba(56, 130, 240, 0)');
            ctx.fillStyle = earthGlow;
            ctx.beginPath();
            ctx.arc(ex, ey, er * 1.9, 0, TWO_PI);
            ctx.fill();

            ctx.drawImage(this.earthCanvas, ex - er, ey - er, er * 2, er * 2);
        }

        /**
         * Draws a smooth glowing orbital ring / ellipse split by depth (front vs back of Moon).
         */
        _drawOrbitBand(ctx, cam, tiltX, tiltY, radiusRatio, color, alpha, drawFront, drawDashed, showCraftCount) {
            if (alpha <= 0.01) return;
            const segs = 90;
            const r = this.moonRadius * radiusRatio;

            ctx.save();
            ctx.strokeStyle = color;
            ctx.lineWidth = drawFront ? 1.5 : 1.1;
            if (drawDashed) ctx.setLineDash([5, 6]);

            const cosTX = Math.cos(tiltX);
            const sinTX = Math.sin(tiltX);
            const cosTY = Math.cos(tiltY);
            const sinTY = Math.sin(tiltY);

            let prev = null;
            for (let i = 0; i <= segs; i++) {
                const a = (i / segs) * TWO_PI;
                const ox = Math.cos(a) * r;
                const oy = 0;
                const oz = Math.sin(a) * r;

                // Tilt around X then Y
                const y1 = oy * cosTX - oz * sinTX;
                const z1 = oy * sinTX + oz * cosTX;
                const x2 = ox * cosTY + z1 * sinTY;
                const y2 = y1;
                const z2 = -ox * sinTY + z1 * cosTY;

                const isFront = z2 >= 0;
                const sx = this.moonCenterX + x2;
                const sy = this.moonCenterY - y2;

                if (prev && isFront === drawFront && prev.isFront === drawFront) {
                    ctx.globalAlpha = alpha * (drawFront ? 0.85 : 0.35);
                    ctx.beginPath();
                    ctx.moveTo(prev.sx, prev.sy);
                    ctx.lineTo(sx, sy);
                    ctx.stroke();
                }
                prev = { sx, sy, isFront };
            }

            // Draw orbiting satellites / craft along the ring
            if (showCraftCount > 0) {
                const speed = this.reducedMotion ? 0 : this._time * 0.48;
                for (let k = 0; k < showCraftCount; k++) {
                    const a = speed + (k / showCraftCount) * TWO_PI;
                    const ox = Math.cos(a) * r;
                    const oz = Math.sin(a) * r;
                    const y1 = -oz * sinTX;
                    const z1 = oz * cosTX;
                    const x2 = ox * cosTY + z1 * sinTY;
                    const y2 = y1;
                    const z2 = -ox * sinTY + z1 * cosTY;

                    if ((z2 >= 0) === drawFront) {
                        const sx = this.moonCenterX + x2;
                        const sy = this.moonCenterY - y2;
                        ctx.setLineDash([]);
                        ctx.globalAlpha = alpha;
                        ctx.fillStyle = '#ffffff';
                        ctx.beginPath();
                        ctx.arc(sx, sy, 2.7, 0, TWO_PI);
                        ctx.fill();

                        // Solar wing glint
                        ctx.strokeStyle = color;
                        ctx.lineWidth = 1.4;
                        ctx.beginPath();
                        ctx.moveTo(sx - 6, sy - 2);
                        ctx.lineTo(sx + 6, sy + 2);
                        ctx.stroke();
                    }
                }
            }

            ctx.restore();
        }

        /**
         * Draws a smooth surface great-circle / path between two selenographic coordinates.
         */
        _drawSurfaceArc(ctx, cam, lat1, lon1, lat2, lon2, color, alpha, width, progressDraw, pulsePos) {
            if (alpha <= 0.01) return;
            const steps = 28;
            const maxStep = Math.max(1, Math.floor(steps * clamp(progressDraw, 0, 1)));
            ctx.save();
            ctx.strokeStyle = color;
            ctx.lineWidth = width;
            ctx.lineCap = 'round';
            ctx.globalAlpha = alpha;

            let started = false;
            ctx.beginPath();
            for (let i = 0; i <= maxStep; i++) {
                const t = i / steps;
                const pt = this._projectPoint(lerp(lat1, lat2, t), lerp(lon1, lon2, t), 0.008, cam);
                if (pt.vz > 0.04) {
                    if (!started) {
                        ctx.moveTo(pt.sx, pt.sy);
                        started = true;
                    } else {
                        ctx.lineTo(pt.sx, pt.sy);
                    }
                } else {
                    started = false;
                }
            }
            ctx.stroke();

            // Moving cargo/hauler pulse along track
            if (typeof pulsePos === 'number' && !this.reducedMotion) {
                const pt = this._projectPoint(lerp(lat1, lat2, pulsePos), lerp(lon1, lon2, pulsePos), 0.012, cam);
                if (pt.vz > 0.05) {
                    ctx.fillStyle = '#ffffff';
                    ctx.shadowColor = color;
                    ctx.shadowBlur = 8;
                    ctx.beginPath();
                    ctx.arc(pt.sx, pt.sy, 2.4, 0, TWO_PI);
                    ctx.fill();
                }
            }
            ctx.restore();
        }

        /**
         * Renders all Z-sorted era transition animations for layer='back' or layer='front'.
         */
        _drawEraChoreography(ctx, cam, layer) {
            const p = this.progress;
            const isFrontLayer = layer === 'front';
            const tAnim = this.reducedMotion ? 0.5 : this._time;

            // --- ERA 0 -> 1: Apollo 11 & Translunar Arc + First Rovers (0.0 .. 1.8) ---
            const apolloVis = 1 - smoothstep(1.3, 2.3, p);
            if (apolloVis > 0.01) {
                const apolloPt = this._projectPoint(0.67, 23.47, 0.005, cam);
                if (!isFrontLayer) {
                    // Translunar Trajectory Arc from Earth to Moon
                    ctx.save();
                    const grad = ctx.createLinearGradient(this.earthPos.x, this.earthPos.y, apolloPt.sx, apolloPt.sy);
                    grad.addColorStop(0, 'rgba(232, 184, 109, 0.08)');
                    grad.addColorStop(0.65, 'rgba(232, 184, 109, 0.55)');
                    grad.addColorStop(1, 'rgba(255, 224, 150, 0.9)');
                    ctx.strokeStyle = grad;
                    ctx.lineWidth = 1.6;
                    ctx.setLineDash([6, 6]);
                    ctx.globalAlpha = apolloVis * 0.72;
                    ctx.beginPath();
                    ctx.moveTo(this.earthPos.x + this.earthPos.r * 0.7, this.earthPos.y + this.earthPos.r * 0.4);
                    const ctrlX = lerp(this.earthPos.x, apolloPt.sx, 0.45);
                    const ctrlY = Math.min(this.earthPos.y, apolloPt.sy) - 55;
                    ctx.quadraticCurveTo(ctrlX, ctrlY, apolloPt.sx, apolloPt.sy);
                    ctx.stroke();
                    ctx.restore();
                } else if (apolloPt.vz > 0.05) {
                    // Landing beacon + pulsing telemetry ring + Apollo descent dust puff
                    const pulse = (tAnim * 0.9) % 1;
                    ctx.save();
                    ctx.globalAlpha = apolloVis * (1 - pulse) * 0.75;
                    ctx.strokeStyle = '#e8b86d';
                    ctx.lineWidth = 1.4;
                    ctx.beginPath();
                    ctx.arc(apolloPt.sx, apolloPt.sy, 5 + pulse * 22, 0, TWO_PI);
                    ctx.stroke();

                    ctx.globalAlpha = apolloVis;
                    ctx.fillStyle = '#ffe5a3';
                    ctx.beginPath();
                    ctx.arc(apolloPt.sx, apolloPt.sy, 3.2, 0, TWO_PI);
                    ctx.fill();
                    ctx.restore();
                }
            }

            // Rover traverse animations (peaks around p = 1.0)
            const roverVis = smoothstep(0.35, 0.95, p) * (1 - smoothstep(1.75, 2.5, p));
            if (roverVis > 0.01 && isFrontLayer) {
                const grow = smoothstep(0.4, 1.05, p);
                const pulse = (tAnim * 0.35) % 1;
                this._drawSurfaceArc(ctx, cam, 26.13, 3.63, 21.5, 9.2, '#f0b865', roverVis * 0.85, 1.8, grow, pulse);
                this._drawSurfaceArc(ctx, cam, 38.24, -35.0, 32.0, -27.5, '#f0b865', roverVis * 0.85, 1.8, grow, (pulse + 0.5) % 1);
                this._drawSurfaceArc(ctx, cam, 20.19, 30.77, 15.8, 25.0, '#f0b865', roverVis * 0.75, 1.5, grow);
            }

            // --- ERA 2: Polar Satellites & LiDAR Scan Cones (1.3 .. 3.2) ---
            const satVis = smoothstep(1.3, 2.0, p) * (1 - smoothstep(2.9, 3.8, p));
            if (satVis > 0.01) {
                this._drawOrbitBand(ctx, cam, Math.PI * 0.44, 0.25, 1.24, '#56b4e9', satVis * 0.9, isFrontLayer, false, 2);
                this._drawOrbitBand(ctx, cam, Math.PI * 0.48, -0.55, 1.32, '#8ce99a', satVis * 0.65, isFrontLayer, true, 1);

                // Sweeping cyan LiDAR scan beam on front hemisphere
                if (isFrontLayer && !this.reducedMotion) {
                    const scanLat = Math.sin(tAnim * 1.4) * 65;
                    const scanLon = Math.cos(tAnim * 0.9) * 35 - 12;
                    const targetPt = this._projectPoint(scanLat, scanLon, 0, cam);
                    const satPt = this._projectPoint(scanLat + 14, scanLon + 10, 0.28, cam);
                    if (targetPt.vz > 0.1 && satPt.vz > 0.05) {
                        ctx.save();
                        const coneGrad = ctx.createLinearGradient(satPt.sx, satPt.sy, targetPt.sx, targetPt.sy);
                        coneGrad.addColorStop(0, 'rgba(86, 180, 233, 0.55)');
                        coneGrad.addColorStop(1, 'rgba(86, 180, 233, 0.06)');
                        ctx.fillStyle = coneGrad;
                        ctx.globalAlpha = satVis * 0.7;
                        ctx.beginPath();
                        ctx.moveTo(satPt.sx, satPt.sy);
                        ctx.lineTo(targetPt.sx - 18, targetPt.sy + 12);
                        ctx.lineTo(targetPt.sx + 18, targetPt.sy - 12);
                        ctx.closePath();
                        ctx.fill();
                        ctx.restore();
                    }
                }
            }

            // --- ERA 3: Artemis NRHO Lunar Gateway & South Pole HLS Descent (2.5 .. 4.7) ---
            const artemisVis = smoothstep(2.4, 3.0, p) * (1 - smoothstep(4.6, 5.8, p));
            if (artemisVis > 0.01) {
                this._drawOrbitBand(ctx, cam, Math.PI * 0.36, 0.52, 1.36, '#4da6ff', artemisVis * 0.92, isFrontLayer, false, 1);

                // Powered HLS descent curve into South Pole Ridge
                if (isFrontLayer) {
                    const descentGlow = smoothstep(2.6, 3.3, p);
                    const pStart = this._projectPoint(-54, 32, 0.28, cam);
                    const pEnd = this._projectPoint(-85.5, 14, 0.01, cam);
                    if (pStart.vz > 0 && pEnd.vz > 0) {
                        ctx.save();
                        ctx.strokeStyle = '#74c0fc';
                        ctx.lineWidth = 1.6;
                        ctx.setLineDash([4, 5]);
                        ctx.globalAlpha = artemisVis * descentGlow * 0.78;
                        ctx.beginPath();
                        ctx.moveTo(pStart.sx, pStart.sy);
                        ctx.quadraticCurveTo(
                            (pStart.sx + pEnd.sx) * 0.5 + 16,
                            (pStart.sy + pEnd.sy) * 0.5 - 12,
                            pEnd.sx,
                            pEnd.sy
                        );
                        ctx.stroke();

                        // Animated HLS descent shuttle
                        if (!this.reducedMotion) {
                            const u = (tAnim * 0.28) % 1;
                            const qx = (1 - u) * (1 - u) * pStart.sx + 2 * (1 - u) * u * ((pStart.sx + pEnd.sx) * 0.5 + 16) + u * u * pEnd.sx;
                            const qy = (1 - u) * (1 - u) * pStart.sy + 2 * (1 - u) * u * ((pStart.sy + pEnd.sy) * 0.5 - 12) + u * u * pEnd.sy;
                            ctx.setLineDash([]);
                            ctx.fillStyle = '#ffffff';
                            ctx.shadowColor = '#4da6ff';
                            ctx.shadowBlur = 10;
                            ctx.beginPath();
                            ctx.arc(qx, qy, 2.8, 0, TWO_PI);
                            ctx.fill();
                        }
                        ctx.restore();
                    }
                }
            }

            // --- ERA 4 -> 5: Artemis Base Camp, Habitat Nodes & ISRU Mining (3.5 .. 6.2) ---
            const baseVis = smoothstep(3.4, 4.0, p) * (1 - smoothstep(6.1, 6.9, p));
            if (baseVis > 0.01 && isFrontLayer) {
                const nodes = [
                    { lat: -88.5, lon: 18, c: '#38d9a9' },
                    { lat: -81.0, lon: 26, c: '#38d9a9' },
                    { lat: -76.5, lon: -14, c: '#69db7c' },
                    { lat: -87.2, lon: -18, c: '#69db7c' },
                    { lat: -78.0, lon: 10, c: '#69db7c' }
                ];
                // Rover & pipeline surface links
                const haulPulse = (tAnim * 0.42) % 1;
                this._drawSurfaceArc(ctx, cam, -88.5, 18, -81.0, 26, '#38d9a9', baseVis * 0.85, 1.8, 1, haulPulse);
                this._drawSurfaceArc(ctx, cam, -88.5, 18, -76.5, -14, '#38d9a9', baseVis * 0.75, 1.6, 1, (haulPulse + 0.35) % 1);
                const isruFade = smoothstep(4.3, 5.0, p);
                if (isruFade > 0.05) {
                    this._drawSurfaceArc(ctx, cam, -87.2, -18, -78.0, 10, '#69db7c', baseVis * isruFade * 0.9, 2.0, isruFade, (haulPulse + 0.6) % 1);
                    this._drawSurfaceArc(ctx, cam, -78.0, 10, -71.5, -28, '#69db7c', baseVis * isruFade * 0.85, 1.8, isruFade, (haulPulse + 0.15) % 1);
                }

                // Glowing habitat dome beacons
                for (let n = 0; n < nodes.length; n++) {
                    const pt = this._projectPoint(nodes[n].lat, nodes[n].lon, 0.012, cam);
                    if (pt.vz > 0.08) {
                        ctx.save();
                        ctx.globalAlpha = baseVis;
                        ctx.fillStyle = nodes[n].c;
                        ctx.shadowColor = nodes[n].c;
                        ctx.shadowBlur = 10;
                        ctx.beginPath();
                        ctx.arc(pt.sx, pt.sy, 3.2, 0, TWO_PI);
                        ctx.fill();
                        ctx.restore();
                    }
                }
            }

            // --- ERA 6: Solar Power Ring, Superconducting Maglev & Mass Driver (5.3 .. 7.0) ---
            const indVis = smoothstep(5.2, 5.9, p);
            if (indVis > 0.01) {
                if (isFrontLayer) {
                    const grow = smoothstep(5.3, 6.1, p);
                    const magPulse = (tAnim * 0.65) % 1;
                    // High-voltage solar grid & maglev corridors
                    this._drawSurfaceArc(ctx, cam, -84, 8, -68, -35, '#ffa94d', indVis * 0.9, 2.2, grow, magPulse);
                    this._drawSurfaceArc(ctx, cam, -68, -35, -56, -8, '#ffa94d', indVis * 0.9, 2.2, grow, (magPulse + 0.3) % 1);
                    this._drawSurfaceArc(ctx, cam, -56, -8, -38, 18, '#ffd43b', indVis * 0.85, 2.0, grow, (magPulse + 0.6) % 1);
                    this._drawSurfaceArc(ctx, cam, -38, 18, 14, -56, '#b197fc', indVis * smoothstep(6.0, 6.8, p) * 0.8, 1.8, grow, (magPulse + 0.8) % 1);

                    // Electromagnetic Mass Driver firing glowing payloads into orbit!
                    const mdStart = this._projectPoint(-68.0, -35.0, 0.01, cam);
                    const mdExit = this._projectPoint(-54.0, -48.0, 0.02, cam);
                    if (mdStart.vz > 0.05 && mdExit.vz > 0.05) {
                        ctx.save();
                        const dx = mdExit.sx - mdStart.sx;
                        const dy = mdExit.sy - mdStart.sy;
                        const len = Math.hypot(dx, dy) || 1;
                        const ux = dx / len;
                        const uy = dy / len;

                        // Mass driver linear track
                        ctx.strokeStyle = '#ff922b';
                        ctx.lineWidth = 3;
                        ctx.globalAlpha = indVis * 0.92;
                        ctx.beginPath();
                        ctx.moveTo(mdStart.sx, mdStart.sy);
                        ctx.lineTo(mdExit.sx, mdExit.sy);
                        ctx.stroke();

                        // Launching metallic ingots into orbital trajectory
                        if (!this.reducedMotion) {
                            for (let b = 0; b < 3; b++) {
                                const phase = (tAnim * 0.75 + b * 0.33) % 1;
                                const dist = phase * this.moonRadius * 0.85;
                                const px = mdExit.sx + ux * dist;
                                const py = mdExit.sy + uy * dist - phase * phase * 22;
                                ctx.globalAlpha = indVis * (1 - phase) * 0.95;
                                ctx.fillStyle = '#fff3bf';
                                ctx.shadowColor = '#ffa94d';
                                ctx.shadowBlur = 10;
                                ctx.beginPath();
                                ctx.arc(px, py, 2.3, 0, TWO_PI);
                                ctx.fill();
                            }
                        }
                        ctx.restore();
                    }
                }
            }

            // --- ERA 7: Selene 2070 Orbital Shipyard & Multi-Lane Cislunar Shuttles (6.1 .. 7.0) ---
            const seleneVis = smoothstep(6.0, 6.8, p);
            if (seleneVis > 0.01) {
                this._drawOrbitBand(ctx, cam, 0.22, -0.35, 1.38, '#b197fc', seleneVis * 0.95, isFrontLayer, false, 3);
                this._drawOrbitBand(ctx, cam, -0.45, 0.42, 1.48, '#74c0fc', seleneVis * 0.65, isFrontLayer, true, 2);

                // Multi-lane cislunar shuttle streams linking Earth and Selene Shipyard
                if (!isFrontLayer) {
                    const shipPt = this._projectPoint(-8.0, 36.0, 0.36, cam);
                    for (let lane = -1; lane <= 1; lane += 2) {
                        ctx.save();
                        ctx.strokeStyle = lane > 0 ? 'rgba(177, 151, 252, 0.42)' : 'rgba(116, 192, 252, 0.38)';
                        ctx.lineWidth = 1.25;
                        ctx.globalAlpha = seleneVis * 0.85;
                        const cX = lerp(this.earthPos.x, shipPt.sx, 0.5) + lane * 45;
                        const cY = lerp(this.earthPos.y, shipPt.sy, 0.5) - 65 + lane * 30;
                        ctx.beginPath();
                        ctx.moveTo(this.earthPos.x, this.earthPos.y);
                        ctx.quadraticCurveTo(cX, cY, shipPt.sx, shipPt.sy);
                        ctx.stroke();

                        if (!this.reducedMotion) {
                            for (let s = 0; s < 2; s++) {
                                const u = (tAnim * 0.22 + s * 0.5 + (lane > 0 ? 0.25 : 0)) % 1;
                                const sx = (1 - u) * (1 - u) * this.earthPos.x + 2 * (1 - u) * u * cX + u * u * shipPt.sx;
                                const sy = (1 - u) * (1 - u) * this.earthPos.y + 2 * (1 - u) * u * cY + u * u * shipPt.sy;
                                ctx.fillStyle = '#e5dbff';
                                ctx.beginPath();
                                ctx.arc(sx, sy, 2.2, 0, TWO_PI);
                                ctx.fill();
                            }
                        }
                        ctx.restore();
                    }
                }
            }
        }

        _emitHotspots(cam) {
            if (typeof this.options.onHotspotsUpdate !== 'function') return;
            const eraIdx = clamp(Math.round(this.progress), 0, this.eras.length - 1);
            const era = this.eras[eraIdx];
            if (!era || !era.hotspots) return;

            const pins = [];
            const hideAll = this.focusZoom > 0.14;
            const isDockedSide = this.width >= 900;
            const dossierW = this.width >= 1160 ? 360 : 320;
            const rightSafeEdge = (isDockedSide && this.isDossierOpen ? this.width - dossierW : this.width) - 165;

            for (let i = 0; i < era.hotspots.length; i++) {
                const hs = era.hotspots[i];
                const pt = this._projectPoint(hs.lat, hs.lon, hs.altitude || 0, cam);
                // Keep pins strictly on visible front hemisphere or high-altitude orbits
                const visible = !hideAll && (hs.altitude > 0.15 ? pt.vz > -0.25 : pt.vz > 0.14);
                const flipLeft = pt.sx > rightSafeEdge || pt.sx > this.moonCenterX + this.moonRadius * 0.45;
                pins.push({
                    id: hs.id,
                    label: hs.label,
                    subtitle: hs.subtitle,
                    xPct: (pt.sx / this.width) * 100,
                    yPct: (pt.sy / this.height) * 100,
                    visible,
                    flipLeft,
                    isOrbital: (hs.altitude || 0) > 0.05,
                    hotspot: hs
                });
            }
            this.options.onHotspotsUpdate(pins);
        }

        _renderFrame(ts) {
            const dt = this._lastTs ? Math.min(0.05, (ts - this._lastTs) / 1000) : 0.016;
            this._lastTs = ts;
            this._time += dt;

            // Smooth user look-around damping
            this.userYaw = lerp(this.userYaw, this.targetUserYaw, 0.14);
            this.userPitch = lerp(this.userPitch, this.targetUserPitch, 0.14);

            // Smooth site zoom-in transition (0 = lunar orbit, 1 = 3D site diorama)
            const targetFocus = this.focusedHotspot ? 1 : 0;
            const step = dt * 2.15;
            if (this.focusZoom < targetFocus) {
                this.focusZoom = Math.min(1, this.focusZoom + step);
            } else if (this.focusZoom > targetFocus) {
                this.focusZoom = Math.max(0, this.focusZoom - step * 1.15);
            }

            const cam = this._getInterpolatedCamera();
            this._updateLayoutMetrics(cam);

            const ctx = this.ctx;
            if (this.focusZoom < 0.96) {
                // 1. Space, starfield, Earth
                this._drawSpaceBackdrop(ctx, cam);

                // 2. Behind-Moon orbital rings & cislunar arcs
                this._drawEraChoreography(ctx, cam, 'back');

                // 3. Subtle lunar limb atmospheric halo
                const rimGlow = ctx.createRadialGradient(
                    this.moonCenterX,
                    this.moonCenterY,
                    this.moonRadius * 0.94,
                    this.moonCenterX,
                    this.moonCenterY,
                    this.moonRadius * 1.14
                );
                rimGlow.addColorStop(0, 'rgba(170, 200, 255, 0.12)');
                rimGlow.addColorStop(1, 'rgba(170, 200, 255, 0)');
                ctx.fillStyle = rimGlow;
                ctx.beginPath();
                ctx.arc(this.moonCenterX, this.moonCenterY, this.moonRadius * 1.14, 0, TWO_PI);
                ctx.fill();

                // 4. Shaded 3D Moon sphere
                this._renderMoonSphere(cam);
                const r = this.moonRadius;
                ctx.drawImage(this.sphereCanvas, this.moonCenterX - r, this.moonCenterY - r, r * 2, r * 2);

                // 5. Front-of-Moon spacecraft, rovers, mass-driver, & beacons
                this._drawEraChoreography(ctx, cam, 'front');

                // 5b. Contracting precision lock-on reticle during zoom-in handoff
                if (this.focusZoom > 0.04 && this.focusZoom < 0.65 && this.lastFocusedHotspot) {
                    const pt = this._projectPoint(
                        this.lastFocusedHotspot.lat,
                        this.lastFocusedHotspot.lon,
                        this.lastFocusedHotspot.altitude || 0,
                        cam
                    );
                    const retAlpha = 1 - Math.abs(this.focusZoom - 0.32) / 0.34;
                    if (retAlpha > 0) {
                        const rad = lerp(64, 16, clamp(this.focusZoom / 0.55, 0, 1));
                        ctx.save();
                        ctx.strokeStyle = '#d8a24a';
                        ctx.lineWidth = 1.4;
                        ctx.globalAlpha = clamp(retAlpha, 0, 0.9);
                        ctx.beginPath();
                        ctx.arc(pt.sx, pt.sy, rad, 0, TWO_PI);
                        ctx.stroke();
                        ctx.beginPath();
                        ctx.moveTo(pt.sx - rad - 8, pt.sy);
                        ctx.lineTo(pt.sx - rad + 4, pt.sy);
                        ctx.moveTo(pt.sx + rad - 4, pt.sy);
                        ctx.lineTo(pt.sx + rad + 8, pt.sy);
                        ctx.moveTo(pt.sx, pt.sy - rad - 8);
                        ctx.lineTo(pt.sx, pt.sy - rad + 4);
                        ctx.moveTo(pt.sx, pt.sy + rad - 4);
                        ctx.lineTo(pt.sx, pt.sy + rad + 8);
                        ctx.stroke();
                        ctx.restore();
                    }
                }
            }

            // 6. Drive layered WebGL Three.js 3D lunar site diorama in frame-lock
            if (typeof this.options.onFocusZoomChange === 'function') {
                this.options.onFocusZoomChange(this.focusZoom, dt);
            }

            // 7. Sync projected hotspot pins to Vue (~30Hz throttle for zero DOM churn)
            if (ts - this._lastPinEmit > 32) {
                this._lastPinEmit = ts;
                this._emitHotspots(cam);
            }
        }

        _startLoop() {
            const tick = (ts) => {
                this._renderFrame(ts);
                this._rafId = global.requestAnimationFrame(tick);
            };
            this._rafId = global.requestAnimationFrame(tick);
        }

        destroy() {
            if (this._rafId) {
                global.cancelAnimationFrame(this._rafId);
                this._rafId = null;
            }
            this.canvas.removeEventListener('pointerdown', this._onPointerDown);
            global.removeEventListener('pointermove', this._onPointerMove);
            global.removeEventListener('pointerup', this._onPointerUp);
            this.canvas.removeEventListener('dblclick', this._onDoubleClick);
        }
    }

    global.LunarApp.LunarEngine = LunarEngine;
})(window);
