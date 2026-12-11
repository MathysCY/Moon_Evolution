/**
 * SELENE 2070 — Film-Grade Three.js WebGL 3D Lunar Site Environments
 *
 * Physically-lit 3D lunar landscapes featuring:
 *  - High-res 1024x512 procedural PBR regolith (albedo, bump, roughness, baked vertex shading)
 *  - 2-tier instanced basalt boulder & cobble scatter (265 shadow-casting rocks)
 *  - Authentic high-contrast airless lunar lighting (2048x2048 PCFSoftShadowMap + ACESFilmic)
 *  - 2,200-star spectral sky dome, sunlit Earth with blue limb glow, & optical solar flare
 *  - Detailed multi-part animated hardware across all 9 Apollo -> Artemis -> 2070 archetypes
 */
(function (global) {
    'use strict';

    global.LunarApp = global.LunarApp || {};

    function clamp(v, min, max) {
        return v < min ? min : v > max ? max : v;
    }

    function lerp(a, b, t) {
        return a + (b - a) * t;
    }

    function createRng(seed) {
        let s = seed >>> 0;
        return function () {
            s += 0x6d2b79f5;
            let t = Math.imul(s ^ (s >>> 15), 1 | s);
            t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }

    function craterDisp(dx, dz, radius, depth, rim) {
        const r = Math.hypot(dx, dz) / radius;
        if (r < 0.86) {
            return -depth * Math.cos((r / 0.86) * Math.PI * 0.5);
        }
        if (r < 1.50) {
            const t = 1 - Math.abs(r - 1.0) / 0.50;
            return t > 0 ? rim * t * t : 0;
        }
        return 0;
    }

    /**
     * Generates high-resolution shared procedural PBR CanvasTextures once on startup.
     */
    function buildSharedAssets(THREE) {
        const textures = [];

        function makeTex(w, h, drawFn, repeat) {
            const c = document.createElement('canvas');
            c.width = w;
            c.height = h;
            const ctx = c.getContext('2d');
            drawFn(ctx, w, h);
            const tex = new THREE.CanvasTexture(c);
            if (repeat) {
                tex.wrapS = THREE.RepeatWrapping;
                tex.wrapT = THREE.RepeatWrapping;
                tex.repeat.set(repeat, repeat);
            }
            tex.anisotropy = 8;
            textures.push(tex);
            return tex;
        }

        const rng = createRng(19692070);

        // 1. High-Res Lunar Regolith Albedo, Bump, & Roughness (1024x1024, 10x10 repeat)
        const regolithBump = makeTex(1024, 1024, (ctx, w, h) => {
            ctx.fillStyle = '#808080';
            ctx.fillRect(0, 0, w, h);
            for (let i = 0; i < 42000; i++) {
                const x = rng() * w;
                const y = rng() * h;
                const v = Math.floor(82 + rng() * 92);
                ctx.fillStyle = `rgb(${v},${v},${v})`;
                ctx.fillRect(x, y, rng() > 0.7 ? 2 : 1, rng() > 0.7 ? 2 : 1);
            }
            for (let i = 0; i < 650; i++) {
                const x = rng() * w;
                const y = rng() * h;
                const r = 2 + rng() * 16;
                const g = ctx.createRadialGradient(x, y, 0, x, y, r);
                g.addColorStop(0, 'rgba(28,28,28,0.72)');
                g.addColorStop(0.68, 'rgba(84,84,84,0.40)');
                g.addColorStop(0.88, 'rgba(218,218,218,0.52)');
                g.addColorStop(1, 'rgba(128,128,128,0)');
                ctx.fillStyle = g;
                ctx.beginPath();
                ctx.arc(x, y, r, 0, Math.PI * 2);
                ctx.fill();
            }
        }, 10);

        const regolithMap = makeTex(1024, 1024, (ctx, w, h) => {
            ctx.fillStyle = '#737780';
            ctx.fillRect(0, 0, w, h);
            for (let i = 0; i < 38000; i++) {
                const x = rng() * w;
                const y = rng() * h;
                const b = Math.floor(84 + rng() * 68);
                ctx.fillStyle = `rgb(${b},${b + 1},${b + 4})`;
                ctx.fillRect(x, y, 2, 2);
            }
            for (let i = 0; i < 360; i++) {
                const x = rng() * w;
                const y = rng() * h;
                const r = 4 + rng() * 24;
                ctx.fillStyle = rng() > 0.45 ? 'rgba(185,190,200,0.08)' : 'rgba(38,41,48,0.13)';
                ctx.beginPath();
                ctx.arc(x, y, r, 0, Math.PI * 2);
                ctx.fill();
            }
        }, 10);
        regolithMap.encoding = THREE.sRGBEncoding;

        const regolithRough = makeTex(512, 512, (ctx, w, h) => {
            ctx.fillStyle = '#ececec';
            ctx.fillRect(0, 0, w, h);
            for (let i = 0; i < 8000; i++) {
                const v = Math.floor(210 + rng() * 45);
                ctx.fillStyle = `rgb(${v},${v},${v})`;
                ctx.fillRect(rng() * w, rng() * h, 2, 2);
            }
        }, 10);

        // 2. Crinkled Gold + Copper Kapton MLI Foil (512x512)
        const kaptonBump = makeTex(512, 512, (ctx, w, h) => {
            ctx.fillStyle = '#808080';
            ctx.fillRect(0, 0, w, h);
            for (let i = 0; i < 1100; i++) {
                ctx.strokeStyle = rng() > 0.5 ? 'rgba(245,245,245,0.34)' : 'rgba(22,22,22,0.36)';
                ctx.lineWidth = 1 + rng() * 2.2;
                ctx.beginPath();
                const x = rng() * w;
                const y = rng() * h;
                ctx.moveTo(x, y);
                ctx.lineTo(x + (rng() - 0.5) * 48, y + (rng() - 0.5) * 48);
                ctx.stroke();
            }
        }, 2);

        const kaptonMap = makeTex(512, 512, (ctx, w, h) => {
            ctx.fillStyle = '#d69c36';
            ctx.fillRect(0, 0, w, h);
            for (let i = 0; i < 320; i++) {
                ctx.fillStyle = rng() > 0.5 ? 'rgba(242,195,92,0.22)' : 'rgba(148,92,24,0.24)';
                ctx.beginPath();
                const x = rng() * w;
                const y = rng() * h;
                ctx.moveTo(x, y);
                ctx.lineTo(x + (rng() - 0.5) * 52, y + (rng() - 0.5) * 52);
                ctx.lineTo(x + (rng() - 0.5) * 52, y + (rng() - 0.5) * 52);
                ctx.closePath();
                ctx.fill();
            }
            ctx.strokeStyle = 'rgba(28,24,18,0.45)';
            ctx.lineWidth = 2;
            for (let k = 0; k < w; k += 128) {
                ctx.strokeRect(k, 0, 128, h);
            }
        }, 2);
        kaptonMap.encoding = THREE.sRGBEncoding;

        // 3. Photovoltaic Silicon Solar Array Grid (512x512)
        const solarMap = makeTex(512, 512, (ctx, w, h) => {
            ctx.fillStyle = '#0e203d';
            ctx.fillRect(0, 0, w, h);
            ctx.strokeStyle = '#3d74b0';
            ctx.lineWidth = 1.5;
            for (let x = 0; x <= w; x += 64) {
                ctx.beginPath();
                ctx.moveTo(x, 0);
                ctx.lineTo(x, h);
                ctx.stroke();
            }
            for (let y = 0; y <= h; y += 32) {
                ctx.beginPath();
                ctx.moveTo(0, y);
                ctx.lineTo(w, y);
                ctx.stroke();
            }
            ctx.strokeStyle = 'rgba(215,234,255,0.34)';
            ctx.lineWidth = 1;
            for (let x = 32; x < w; x += 64) {
                ctx.beginPath();
                ctx.moveTo(x, 0);
                ctx.lineTo(x, h);
                ctx.stroke();
            }
        }, 2);
        solarMap.encoding = THREE.sRGBEncoding;

        // 4. 3D-Printed Sintered Basalt Concrete Stratification (512x512)
        const sinteredBump = makeTex(512, 512, (ctx, w, h) => {
            ctx.fillStyle = '#808080';
            ctx.fillRect(0, 0, w, h);
            for (let y = 0; y < h; y += 8) {
                ctx.fillStyle = '#c2c2c2';
                ctx.fillRect(0, y, w, 4);
                ctx.fillStyle = '#404040';
                ctx.fillRect(0, y + 4, w, 4);
            }
        }, 4);

        // 5. Spacecraft Hull Titanium / Thermal Panel Seams (512x512)
        const hullMap = makeTex(512, 512, (ctx, w, h) => {
            ctx.fillStyle = '#dde2ea';
            ctx.fillRect(0, 0, w, h);
            ctx.strokeStyle = '#9aa3b2';
            ctx.lineWidth = 2;
            for (let x = 0; x <= w; x += 128) {
                ctx.strokeRect(x, 0, 128, h);
            }
            for (let y = 0; y <= h; y += 128) {
                ctx.beginPath();
                ctx.moveTo(0, y);
                ctx.lineTo(w, y);
                ctx.stroke();
            }
            ctx.fillStyle = 'rgba(130,140,156,0.28)';
            for (let y = 16; y < h; y += 128) {
                for (let x = 16; x < w; x += 128) {
                    ctx.fillRect(x, y, 4, 4);
                    ctx.fillRect(x + 92, y, 4, 4);
                }
            }
        }, 1);
        hullMap.encoding = THREE.sRGBEncoding;

        // 6. Emissive City Tower Window Grid (256x256)
        const windowGridMap = makeTex(256, 256, (ctx, w, h) => {
            ctx.fillStyle = '#1b2029';
            ctx.fillRect(0, 0, w, h);
            for (let y = 10; y < h - 10; y += 18) {
                for (let x = 8; x < w - 8; x += 14) {
                    if (rng() > 0.22) {
                        ctx.fillStyle = rng() > 0.2 ? '#ffcf7d' : '#a8d5ff';
                        ctx.fillRect(x, y, 8, 10);
                    }
                }
            }
        }, 1);
        windowGridMap.encoding = THREE.sRGBEncoding;

        // 7. Sunlit Earth Map (512x256)
        const earthMap = makeTex(512, 256, (ctx, w, h) => {
            const g = ctx.createLinearGradient(0, 0, 0, h);
            g.addColorStop(0, '#d6e7fa');
            g.addColorStop(0.13, '#1d5699');
            g.addColorStop(0.5, '#123e75');
            g.addColorStop(0.87, '#1d5699');
            g.addColorStop(1, '#dcebf9');
            ctx.fillStyle = g;
            ctx.fillRect(0, 0, w, h);
            ctx.fillStyle = '#3c6e4e';
            for (let i = 0; i < 34; i++) {
                ctx.beginPath();
                ctx.ellipse(rng() * w, 40 + rng() * (h - 80), 16 + rng() * 44, 10 + rng() * 24, rng() * 3, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.fillStyle = 'rgba(246,250,255,0.48)';
            for (let i = 0; i < 70; i++) {
                ctx.beginPath();
                ctx.ellipse(rng() * w, rng() * h, 20 + rng() * 56, 4 + rng() * 10, rng() * 0.5, 0, Math.PI * 2);
                ctx.fill();
            }
        }, 1);
        earthMap.encoding = THREE.sRGBEncoding;

        // 8. Optical Solar Lens Flare & Corona Sprite (256x256)
        const glowMap = makeTex(256, 256, (ctx, w, h) => {
            const cx = w * 0.5;
            const cy = h * 0.5;
            const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, w * 0.48);
            g.addColorStop(0, 'rgba(255,255,255,1)');
            g.addColorStop(0.18, 'rgba(255,244,214,0.68)');
            g.addColorStop(0.55, 'rgba(255,220,160,0.14)');
            g.addColorStop(1, 'rgba(255,255,255,0)');
            ctx.fillStyle = g;
            ctx.fillRect(0, 0, w, h);
        }, 1);

        // 9. Apollo US Flag Texture (128x80)
        const flagMap = makeTex(128, 80, (ctx, w, h) => {
            const sh = h / 13;
            for (let i = 0; i < 13; i++) {
                ctx.fillStyle = i % 2 === 0 ? '#b22234' : '#eceef2';
                ctx.fillRect(0, i * sh, w, sh + 0.5);
            }
            ctx.fillStyle = '#3c3b6e';
            ctx.fillRect(0, 0, w * 0.44, sh * 7);
            ctx.fillStyle = '#ffffff';
            for (let r = 0; r < 5; r++) {
                for (let c = 0; c < 6; c++) {
                    ctx.fillRect(4 + c * 8, 4 + r * 8, 2, 2);
                }
            }
        }, 1);
        flagMap.encoding = THREE.sRGBEncoding;

        const mats = {
            regolith: new THREE.MeshStandardMaterial({
                map: regolithMap,
                bumpMap: regolithBump,
                bumpScale: 0.28,
                roughnessMap: regolithRough,
                roughness: 0.96,
                metalness: 0.02,
                vertexColors: true
            }),
            regolithLimb: new THREE.MeshStandardMaterial({
                map: regolithMap,
                bumpMap: regolithBump,
                bumpScale: 0.24,
                roughness: 0.94,
                metalness: 0.02
            }),
            regolithIce: new THREE.MeshStandardMaterial({
                map: regolithMap,
                bumpMap: regolithBump,
                bumpScale: 0.26,
                color: 0x8cc8e6,
                roughness: 0.72,
                metalness: 0.08,
                vertexColors: true
            }),
            boulder: new THREE.MeshStandardMaterial({
                map: regolithMap,
                bumpMap: regolithBump,
                bumpScale: 0.18,
                color: 0x5c616c,
                roughness: 0.92,
                metalness: 0.04
            }),
            cobble: new THREE.MeshStandardMaterial({
                map: regolithMap,
                bumpMap: regolithBump,
                bumpScale: 0.14,
                color: 0x6a6f7a,
                roughness: 0.94,
                metalness: 0.03
            }),
            kaptonGold: new THREE.MeshStandardMaterial({
                map: kaptonMap,
                bumpMap: kaptonBump,
                bumpScale: 0.14,
                roughness: 0.24,
                metalness: 0.90
            }),
            hullWhite: new THREE.MeshStandardMaterial({
                map: hullMap,
                color: 0xe8ecf2,
                roughness: 0.40,
                metalness: 0.28
            }),
            titanium: new THREE.MeshStandardMaterial({
                color: 0x9aa3b2,
                roughness: 0.30,
                metalness: 0.85
            }),
            darkMetal: new THREE.MeshStandardMaterial({
                color: 0x22262f,
                roughness: 0.42,
                metalness: 0.78
            }),
            solarPanel: new THREE.MeshStandardMaterial({
                map: solarMap,
                roughness: 0.20,
                metalness: 0.65
            }),
            sintered: new THREE.MeshStandardMaterial({
                map: regolithMap,
                bumpMap: sinteredBump,
                bumpScale: 0.16,
                color: 0x767b86,
                roughness: 0.90,
                metalness: 0.06
            }),
            glassDome: new THREE.MeshPhysicalMaterial({
                color: 0x9fd0ff,
                transparent: true,
                opacity: 0.28,
                roughness: 0.08,
                metalness: 0.12,
                side: THREE.DoubleSide
            }),
            cityTower: new THREE.MeshStandardMaterial({
                map: windowGridMap,
                emissiveMap: windowGridMap,
                emissive: 0xffc66e,
                emissiveIntensity: 0.95,
                roughness: 0.38,
                metalness: 0.45
            }),
            flag: new THREE.MeshStandardMaterial({
                map: flagMap,
                roughness: 0.72,
                metalness: 0.03,
                side: THREE.DoubleSide
            }),
            amberGlow: new THREE.MeshBasicMaterial({ color: 0xffc46b }),
            cyanGlow: new THREE.MeshBasicMaterial({ color: 0x4cc9ff }),
            emeraldGlow: new THREE.MeshBasicMaterial({ color: 0x34d399 })
        };

        return { textures, mats, glowMap, earthMap };
    }

    /**
     * Builds high-detail 128x128 displaced cratered terrain with baked vertex colors
     * (darkened crater floors, blast-scoured pad streaks, wheel ruts, & distant mountain peaks).
     */
    function buildLunarTerrain(THREE, mats, opts) {
        const o = opts || {};
        const size = o.size || 118;
        const segs = o.segs || 124;
        const geo = new THREE.PlaneGeometry(size, size, segs, segs);
        geo.rotateX(-Math.PI * 0.5);

        const pos = geo.attributes.position;
        const colors = new Float32Array(pos.count * 3);
        const seed = o.seed || 42;
        const flatRadius = o.flatRadius !== undefined ? o.flatRadius : 4.2;
        const mainCrater = !!o.mainCrater;
        const scrollWrap = !!o.scrollWrap;
        const roverRuts = !!o.roverRuts;
        const blastPad = !!o.blastPad;

        const craters = [];
        const rng = createRng(seed);
        for (let i = 0; i < 48; i++) {
            const angle = rng() * Math.PI * 2;
            const dist = flatRadius + 2.4 + rng() * (size * 0.40);
            craters.push({
                x: Math.cos(angle) * dist,
                z: Math.sin(angle) * dist,
                r: 0.9 + rng() * 5.6,
                d: 0.24 + rng() * 1.25,
                rim: 0.10 + rng() * 0.46
            });
        }

        function sampleHeight(x, z) {
            let y =
                Math.sin(x * 0.13 + 0.5) * Math.cos(z * 0.12) * 0.52 +
                Math.sin(x * 0.38 - z * 0.33) * 0.18 +
                Math.cos(x * 0.85 + z * 0.75) * 0.05;

            if (mainCrater) {
                y += craterDisp(x, z, 12.2, 4.8, 1.55);
            }

            for (let i = 0; i < craters.length; i++) {
                const c = craters[i];
                y += craterDisp(x - c.x, z - c.z, c.r, c.d, c.rim);
            }

            if (roverRuts && Math.abs(Math.abs(x) - 0.82) < 0.36) {
                y -= 0.095;
            }

            if (!scrollWrap) {
                const rDist = Math.hypot(x, z);
                if (rDist > 24) {
                    const rimT = clamp((rDist - 24) / 26, 0, 1);
                    const ang = Math.atan2(z, x);
                    const ridge =
                        0.62 +
                        0.25 * Math.sin(ang * 7 + x * 0.07) +
                        0.16 * Math.cos(ang * 13 - z * 0.09);
                    y += rimT * rimT * 8.6 * ridge;
                }
            }

            if (flatRadius > 0) {
                const d = Math.hypot(x, z);
                if (d < flatRadius + 2.2) {
                    const blend = clamp((d - flatRadius) / 2.2, 0, 1);
                    const s = blend * blend * (3 - 2 * blend);
                    y *= s;
                }
            }
            return y;
        }

        for (let i = 0; i < pos.count; i++) {
            const x = pos.getX(i);
            const z = pos.getZ(i);
            const y = sampleHeight(x, z);
            pos.setY(i, y);

            // Baked natural albedo shading: darker crater basins, brighter ridges, pad blast scour
            let shade = clamp(0.84 + y * 0.06, 0.56, 1.15);
            if (blastPad) {
                const d = Math.hypot(x, z);
                if (d < 4.5) {
                    const ray = 0.5 + 0.5 * Math.sin(Math.atan2(z, x) * 14);
                    shade *= lerp(0.76, 1.0, clamp(d / 4.5, 0, 1)) * (0.9 + 0.1 * ray);
                }
            }
            if (roverRuts && Math.abs(Math.abs(x) - 0.82) < 0.38) {
                shade *= 0.48;
            }
            colors[i * 3] = shade;
            colors[i * 3 + 1] = shade;
            colors[i * 3 + 2] = shade;
        }
        geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        geo.computeVertexNormals();

        const mesh = new THREE.Mesh(geo, o.iceFloor ? mats.regolithIce : mats.regolith);
        mesh.receiveShadow = true;
        return { mesh, sampleHeight };
    }

    /**
     * Scatters 2-tier instanced angular basalt boulders + cobbles across terrain.
     * When opts.corridorHalfWidth is set, scatters across a scrolling tile while
     * keeping the rover's driving corridor (|x| < corridorHalfWidth) clear.
     */
    function buildBoulderField(THREE, mats, sampleHeight, clearRadius, seed, opts) {
        const container = new THREE.Group();
        const rng = createRng(seed || 909);
        const o = opts || {};
        const corridor = o.corridorHalfWidth || 0;
        const tileSize = o.tileSize || 0;

        function pickXZ(minR, maxR) {
            if (corridor > 0 && tileSize > 0) {
                const side = rng() < 0.5 ? -1 : 1;
                const x = side * (corridor + rng() * 26);
                const z = (rng() - 0.5) * tileSize;
                return [x, z];
            }
            const a = rng() * Math.PI * 2;
            const d = minR + rng() * maxR;
            return [Math.cos(a) * d, Math.sin(a) * d];
        }

        // Tier 1: 85 angular fractured basalt boulders
        const boulderGeo = new THREE.DodecahedronGeometry(0.36, 1);
        const bp = boulderGeo.attributes.position;
        for (let i = 0; i < bp.count; i++) {
            const vx = bp.getX(i);
            const vy = bp.getY(i);
            const vz = bp.getZ(i);
            const warp = 0.74 + Math.sin(vx * 9 + vy * 6) * 0.18 + Math.cos(vz * 11) * 0.14;
            bp.setXYZ(i, vx * warp, vy * warp * 0.68, vz * warp);
        }
        boulderGeo.computeVertexNormals();

        const bCount = 85;
        const bInst = new THREE.InstancedMesh(boulderGeo, mats.boulder, bCount);
        bInst.castShadow = true;
        bInst.receiveShadow = true;
        const dummy = new THREE.Object3D();

        for (let i = 0; i < bCount; i++) {
            const [x, z] = pickXZ(clearRadius || 3.6, 28);
            const y = sampleHeight(x, z);
            const s = 0.45 + Math.pow(rng(), 2.0) * 2.2;
            dummy.position.set(x, y + s * 0.08, z);
            dummy.rotation.set(rng() * 3, rng() * 3, rng() * 3);
            dummy.scale.set(s * (0.85 + rng() * 0.5), s * (0.52 + rng() * 0.42), s * (0.85 + rng() * 0.5));
            dummy.updateMatrix();
            bInst.setMatrixAt(i, dummy.matrix);
        }
        bInst.instanceMatrix.needsUpdate = true;
        container.add(bInst);

        // Tier 2: 180 smaller foreground & crater-rim cobbles
        const cobbleGeo = new THREE.DodecahedronGeometry(0.14, 0);
        const cCount = 180;
        const cInst = new THREE.InstancedMesh(cobbleGeo, mats.cobble, cCount);
        cInst.castShadow = true;
        cInst.receiveShadow = true;
        for (let i = 0; i < cCount; i++) {
            const [x, z] = pickXZ(Math.max(1.8, (clearRadius || 3.6) - 1.2), 20);
            const y = sampleHeight(x, z);
            const s = 0.5 + rng() * 1.3;
            dummy.position.set(x, y + s * 0.04, z);
            dummy.rotation.set(rng() * 3, rng() * 3, rng() * 3);
            dummy.scale.set(s, s * 0.65, s * 0.9);
            dummy.updateMatrix();
            cInst.setMatrixAt(i, dummy.matrix);
        }
        cInst.instanceMatrix.needsUpdate = true;
        container.add(cInst);

        return container;
    }

    function enableShadows(obj, cast, receive) {
        obj.traverse((child) => {
            if (child.isMesh) {
                if (cast !== undefined) child.castShadow = cast;
                if (receive !== undefined) child.receiveShadow = receive;
            }
        });
    }

    class SiteDiorama3D {
        constructor() {
            this.THREE = global.THREE || null;
            this.canvas = null;
            this.renderer = null;
            this.scene = null;
            this.camera = null;
            this.shared = null;

            this.hotspot = null;
            this.siteGroup = null;
            this.skyGroup = null;
            this.sunLight = null;
            this.hemiLight = null;
            this.bounceLight = null;
            this.animUpdater = null;

            this.width = 1280;
            this.height = 800;
            this.isDossierOpen = true;
            this.reducedMotion = false;
            this.autoOrbit = true;
            this.focusZoom = 0;

            this.yaw = 0.62;
            this.pitch = 0.30;
            this.distance = 10.6;
            this.targetYaw = 0.62;
            this.targetPitch = 0.30;
            this.targetDistance = 10.6;
            this.targetCenter = [0, 0.9, 0];
            this.time = 0;
        }

        mount(canvas) {
            if (!this.THREE || !canvas || this.renderer) return false;
            const THREE = this.THREE;
            this.canvas = canvas;

            try {
                this.renderer = new THREE.WebGLRenderer({
                    canvas,
                    antialias: true,
                    alpha: true,
                    powerPreference: 'high-performance'
                });
            } catch (_) {
                return false;
            }

            this.renderer.shadowMap.enabled = true;
            this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
            this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
            this.renderer.toneMappingExposure = 1.16;
            this.renderer.outputEncoding = THREE.sRGBEncoding;

            this.scene = new THREE.Scene();
            this.scene.background = new THREE.Color(0x06070a);
            this.scene.fog = new THREE.FogExp2(0x06070a, 0.010);

            this.camera = new THREE.PerspectiveCamera(40, 16 / 9, 0.2, 280);
            this.shared = buildSharedAssets(THREE);

            // Authentic high-contrast airless lunar lighting
            this.hemiLight = new THREE.HemisphereLight(0x20304d, 0x07080b, 0.18);
            this.scene.add(this.hemiLight);

            this.bounceLight = new THREE.DirectionalLight(0x4a463f, 0.16);
            this.bounceLight.position.set(-14, -8, -10);
            this.scene.add(this.bounceLight);

            this.sunLight = new THREE.DirectionalLight(0xfff6e8, 3.6);
            this.sunLight.position.set(24, 9.5, 14);
            this.sunLight.castShadow = true;
            this.sunLight.shadow.mapSize.set(2048, 2048);
            this.sunLight.shadow.camera.near = 2;
            this.sunLight.shadow.camera.far = 72;
            const d = 15;
            this.sunLight.shadow.camera.left = -d;
            this.sunLight.shadow.camera.right = d;
            this.sunLight.shadow.camera.top = d;
            this.sunLight.shadow.camera.bottom = -d;
            this.sunLight.shadow.bias = -0.0003;
            this.sunLight.shadow.normalBias = 0.02;
            this.scene.add(this.sunLight);

            // 2,200-star spectral sky dome + visible sunlit Earth + optical sun flare
            this.skyGroup = new THREE.Group();
            const starGeo = new THREE.BufferGeometry();
            const starCount = 2200;
            const starPos = new Float32Array(starCount * 3);
            const starCol = new Float32Array(starCount * 3);
            const rng = createRng(20701969);
            const palette = [
                [0.95, 0.97, 1.0],
                [0.78, 0.88, 1.0],
                [1.0, 0.93, 0.82],
                [1.0, 0.84, 0.68]
            ];
            for (let i = 0; i < starCount; i++) {
                const u = rng();
                const v = rng();
                const theta = u * Math.PI * 2;
                const phi = Math.acos(2 * v - 1);
                const r = 115 + rng() * 35;
                starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
                starPos[i * 3 + 1] = Math.abs(r * Math.cos(phi)) * 0.92 + 3;
                starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

                const col = palette[Math.floor(rng() * palette.length)];
                const mag = 0.45 + rng() * 0.55;
                starCol[i * 3] = col[0] * mag;
                starCol[i * 3 + 1] = col[1] * mag;
                starCol[i * 3 + 2] = col[2] * mag;
            }
            starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
            starGeo.setAttribute('color', new THREE.BufferAttribute(starCol, 3));
            const starMat = new THREE.PointsMaterial({
                size: 0.46,
                sizeAttenuation: true,
                vertexColors: true
            });
            this.skyGroup.add(new THREE.Points(starGeo, starMat));

            // Sunlit Earth suspended visibly in the lunar sky
            const earthMesh = new THREE.Mesh(
                new THREE.SphereGeometry(3.8, 36, 28),
                new THREE.MeshStandardMaterial({
                    map: this.shared.earthMap,
                    roughness: 0.55,
                    metalness: 0.08
                })
            );
            earthMesh.position.set(-22, 13, -44);
            this.skyGroup.add(earthMesh);

            const earthHalo = new THREE.Sprite(
                new THREE.SpriteMaterial({
                    map: this.shared.glowMap,
                    color: 0x4ca6ff,
                    transparent: true,
                    opacity: 0.36,
                    blending: THREE.AdditiveBlending
                })
            );
            earthHalo.scale.set(13, 13, 1);
            earthHalo.position.copy(earthMesh.position);
            this.skyGroup.add(earthHalo);

            // Optical Sun Corona Flare
            const sunFlare = new THREE.Sprite(
                new THREE.SpriteMaterial({
                    map: this.shared.glowMap,
                    color: 0xffe8ba,
                    transparent: true,
                    opacity: 0.65,
                    blending: THREE.AdditiveBlending
                })
            );
            sunFlare.scale.set(24, 24, 1);
            sunFlare.position.set(82, 34, 48);
            this.skyGroup.add(sunFlare);

            this.scene.add(this.skyGroup);

            if (this.hotspot) {
                this._rebuildHotspotScene();
            }
            return true;
        }

        resize(width, height, isDossierOpen) {
            this.width = Math.max(320, width);
            this.height = Math.max(320, height);
            if (typeof isDossierOpen === 'boolean') {
                this.isDossierOpen = isDossierOpen;
            }
            if (!this.renderer || !this.camera) return;

            this.renderer.setPixelRatio(Math.min(global.devicePixelRatio || 1, 2));
            this.renderer.setSize(this.width, this.height, false);
            this.camera.aspect = this.width / this.height;

            const isDockedSide = this.width >= 900;
            const dossierW = this.width >= 1160 ? 360 : 320;
            if (isDockedSide && this.isDossierOpen) {
                this.camera.setViewOffset(this.width, this.height, dossierW * 0.45, 0, this.width, this.height);
            } else if (!isDockedSide && this.isDossierOpen) {
                this.camera.setViewOffset(this.width, this.height, 0, Math.round(this.height * 0.22), this.width, this.height);
            } else {
                this.camera.clearViewOffset();
            }
            this.camera.updateProjectionMatrix();
        }

        setHotspot(hotspot) {
            if (!hotspot) {
                this.hotspot = null;
                return;
            }
            if (this.hotspot && this.hotspot.id === hotspot.id) return;
            this.hotspot = hotspot;
            this.resetCamera();
            if (this.scene) {
                this._rebuildHotspotScene();
            }
        }

        setAutoOrbit(enabled) {
            this.autoOrbit = !!enabled;
        }

        resetCamera() {
            const type = this.hotspot ? this.hotspot.siteType : 'lander';
            this.targetYaw = 0.62;
            this.targetPitch = type === 'orbiter-csm' || type === 'orbiter-lidar' ? 0.40 : 0.28;
            this.targetDistance = type === 'metropolis' || type === 'mass-driver' ? 14.5 : 10.6;
        }

        drag(dx, dy) {
            this.targetYaw -= dx * 0.0075;
            this.targetPitch = clamp(this.targetPitch + dy * 0.0055, 0.08, 1.15);
        }

        wheelZoom(deltaY) {
            this.targetDistance = clamp(this.targetDistance + deltaY * 0.009, 4.8, 22.0);
        }

        _clearSiteGroup() {
            if (!this.siteGroup || !this.scene) return;
            this.scene.remove(this.siteGroup);
            this.siteGroup.traverse((child) => {
                if (child.geometry) child.geometry.dispose();
                if (child.material && !this._isSharedMat(child.material)) {
                    if (Array.isArray(child.material)) {
                        child.material.forEach((m) => m.dispose());
                    } else {
                        child.material.dispose();
                    }
                }
            });
            this.siteGroup = null;
            this.animUpdater = null;
        }

        _isSharedMat(mat) {
            if (!this.shared) return false;
            return Object.values(this.shared.mats).indexOf(mat) !== -1;
        }

        _rebuildHotspotScene() {
            const THREE = this.THREE;
            this._clearSiteGroup();
            const group = new THREE.Group();
            const hs = this.hotspot || {};
            const type = hs.siteType || 'lander';
            const variant = hs.variant || '';
            const m = this.shared.mats;
            const upVec = new THREE.Vector3(0, 1, 0);

            function addStrutBetween(parent, pA, pB, radius, mat) {
                const dir = new THREE.Vector3().subVectors(pB, pA);
                const len = dir.length();
                const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, len, 8), mat);
                mesh.position.copy(pA).add(pB).multiplyScalar(0.5);
                mesh.quaternion.setFromUnitVectors(upVec, dir.normalize());
                parent.add(mesh);
                return mesh;
            }

            this.sunLight.position.set(24, 9.5, 14);
            this.sunLight.intensity = 3.6;
            this.targetCenter = [0, 0.9, 0];

            if (type === 'lander') {
                // Apollo 11 Tranquility Base: Blast-scoured pad, bootprints, LM-5 Eagle, ALSEP, LRRR, Flag
                const { mesh: terrain, sampleHeight } = buildLunarTerrain(THREE, m, {
                    flatRadius: 4.0,
                    blastPad: true,
                    seed: 1969
                });
                group.add(terrain);
                group.add(buildBoulderField(THREE, m, sampleHeight, 3.8, 111));

                const eagle = new THREE.Group();
                // Octagonal Gold & Black Kapton Descent Stage
                const desc = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.18, 0.92, 8), m.kaptonGold);
                desc.position.y = 1.18;
                const descTrim = new THREE.Mesh(new THREE.CylinderGeometry(1.20, 1.20, 0.14, 8), m.darkMetal);
                descTrim.position.y = 1.56;
                const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.52, 0.5, 18, 1, true), m.darkMetal);
                bell.position.y = 0.52;
                eagle.add(desc, descTrim, bell);

                // Forward Porch + Handrails
                const porch = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.06, 0.55), m.titanium);
                porch.position.set(0, 1.66, 1.25);
                eagle.add(porch);

                // 4 Aligned Tripod Legs, Secondary Struts, Gold Footpads & Contact Probes
                for (let i = 0; i < 4; i++) {
                    const a = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
                    const ca = Math.cos(a);
                    const sa = Math.sin(a);
                    const pFoot = new THREE.Vector3(ca * 2.08, 0.06, sa * 2.08);
                    const pUpper = new THREE.Vector3(ca * 1.12, 1.54, sa * 1.12);
                    const pLower = new THREE.Vector3(ca * 1.04, 0.74, sa * 1.04);
                    const pMidLeg = new THREE.Vector3().lerpVectors(pUpper, pFoot, 0.45);

                    addStrutBetween(eagle, pUpper, pFoot, 0.052, m.kaptonGold);
                    addStrutBetween(eagle, pLower, pMidLeg, 0.034, m.titanium);

                    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.38, 0.08, 14), m.kaptonGold);
                    pad.position.set(pFoot.x, 0.04, pFoot.z);
                    const probe = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.6, 6), m.titanium);
                    probe.position.set(pFoot.x * 1.06, 0.25, pFoot.z * 1.06);
                    probe.rotation.z = ca * 0.3;
                    eagle.add(pad, probe);
                }

                // 9-Rung Descent Ladder on Front Leg
                for (let r = 0; r < 9; r++) {
                    const t = r / 8;
                    const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.38, 6), m.titanium);
                    rung.rotation.z = Math.PI * 0.5;
                    rung.position.set(0, lerp(0.32, 1.54, t), lerp(1.66, 1.16, t));
                    eagle.add(rung);
                }

                // Faceted Ascent Cabin + Overhead Docking Hatch + Windows + 4 RCS Quads
                const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.58, 1.08, 1.42), m.hullWhite);
                cabin.position.y = 2.22;
                const bulkhead = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.74, 0.92, 8), m.darkMetal);
                bulkhead.rotation.x = Math.PI * 0.5;
                bulkhead.position.set(0, 2.26, 0.48);
                const hatch = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.16, 12), m.titanium);
                hatch.position.set(0, 2.84, 0.12);
                const visorL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.08), m.darkMetal);
                visorL.position.set(-0.34, 2.38, 0.94);
                const visorR = visorL.clone();
                visorR.position.x = 0.34;
                eagle.add(cabin, bulkhead, hatch, visorL, visorR);

                // Side Propellant Blisters + 4 Quad RCS Thruster Pods
                for (let s = -1; s <= 1; s += 2) {
                    const tank = new THREE.Mesh(new THREE.SphereGeometry(0.46, 12, 10), m.kaptonGold);
                    tank.position.set(s * 0.88, 2.02, -0.2);
                    const rcs = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.24), m.titanium);
                    rcs.position.set(s * 0.96, 2.36, 0.45);
                    eagle.add(tank, rcs);
                }

                // Steerable S-Band Mesh Dish + Rendezvous Dish + Whip Antennas
                const dishGroup = new THREE.Group();
                dishGroup.position.set(0.46, 2.98, 0.16);
                const dish = new THREE.Mesh(new THREE.ConeGeometry(0.44, 0.18, 16, 1, true), m.kaptonGold);
                dish.rotation.x = -Math.PI * 0.35;
                dishGroup.add(dish);
                eagle.add(dishGroup);

                enableShadows(eagle, true, true);
                group.add(eagle);

                // Astronaut Bootprint Trail + LRRR + Seismometer + US Flag
                for (let f = 0; f < 9; f++) {
                    const fp = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.02, 0.24), m.darkMetal);
                    fp.position.set(lerp(0.2, 2.6, f / 8), 0.01, lerp(1.75, 1.7, f / 8) + (f % 2 === 0 ? 0.12 : -0.12));
                    group.add(fp);
                }

                const lrrr = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.22, 0.42), m.titanium);
                lrrr.position.set(-3.1, 0.15, 2.1);
                const alsep = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.28, 0.42), m.kaptonGold);
                alsep.position.set(-2.3, 0.16, 2.5);
                const alsepWing = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.04, 0.34), m.solarPanel);
                alsepWing.position.set(-2.3, 0.26, 2.5);
                group.add(lrrr, alsep, alsepWing);

                const laserBeam = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.022, 0.022, 18, 8),
                    new THREE.MeshBasicMaterial({ color: 0x60a5fa, transparent: true, opacity: 0.45 })
                );
                laserBeam.position.set(-6.5, 6.5, -1.5);
                laserBeam.rotation.z = 0.55;
                laserBeam.rotation.x = -0.35;
                group.add(laserBeam);

                const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.62, 8), m.titanium);
                pole.position.set(2.8, 0.81, 1.7);
                const crossbar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.82, 6), m.titanium);
                crossbar.rotation.z = Math.PI * 0.5;
                crossbar.position.set(3.2, 1.58, 1.7);
                const flagBanner = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.48, 8, 4), m.flag);
                const fPos = flagBanner.geometry.attributes.position;
                for (let k = 0; k < fPos.count; k++) {
                    fPos.setZ(k, Math.sin(fPos.getX(k) * 7) * 0.04);
                }
                flagBanner.geometry.computeVertexNormals();
                flagBanner.position.set(3.2, 1.35, 1.7);
                group.add(pole, crossbar, flagBanner);
                enableShadows(group, true, true);

                this.animUpdater = (t) => {
                    dishGroup.rotation.y = Math.sin(t * 0.6) * 0.45;
                    laserBeam.material.opacity = 0.16 + 0.38 * Math.pow(Math.sin(t * 2.5) * 0.5 + 0.5, 2);
                };
            } else if (type === 'orbiter-csm' || type === 'orbiter-lidar') {
                // Orbital Flyover above high-res 128x128 scrolling cratered terrain
                this.targetCenter = [0, 1.4, 0];
                const { mesh: terrain } = buildLunarTerrain(THREE, m, {
                    size: 118,
                    segs: 120,
                    flatRadius: 0,
                    scrollWrap: true,
                    seed: 2009
                });
                terrain.position.y = -4.2;
                const terrain2 = terrain.clone();
                terrain2.position.z = -118;
                group.add(terrain, terrain2);

                const craft = new THREE.Group();
                craft.position.y = 1.9;
                if (type === 'orbiter-csm') {
                    const sm = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 2.15, 20), m.titanium);
                    sm.rotation.z = Math.PI * 0.5;
                    const rad = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.75, 20), m.darkMetal);
                    rad.rotation.z = Math.PI * 0.5;
                    const cm = new THREE.Mesh(new THREE.ConeGeometry(0.76, 1.1, 20), m.hullWhite);
                    cm.rotation.z = -Math.PI * 0.5;
                    cm.position.x = 1.62;
                    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.58, 0.9, 18, 1, true), m.darkMetal);
                    nozzle.rotation.z = -Math.PI * 0.5;
                    nozzle.position.x = -1.52;
                    const hgaBoom = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 6), m.titanium);
                    hgaBoom.position.set(-1.1, 0.9, 0);
                    const hgaDish = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.14, 12), m.hullWhite);
                    hgaDish.position.set(-1.1, 1.35, 0);
                    craft.add(sm, rad, cm, nozzle, hgaBoom, hgaDish);
                    // Align CSM nose (-Z) with orbital flight direction over +Z scrolling terrain
                    craft.rotation.y = Math.PI * 0.5;
                } else {
                    const bus = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.05, 1.25), m.kaptonGold);
                    const lroc = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.65, 10), m.darkMetal);
                    lroc.position.set(0.45, -0.68, 0.2);
                    const wingL = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.05, 3.6), m.solarPanel);
                    wingL.position.z = 2.45;
                    const wingR = wingL.clone();
                    wingR.position.z = -2.45;
                    const dish = new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.22, 16), m.hullWhite);
                    dish.position.set(0.7, 0.72, 0);
                    craft.add(bus, lroc, wingL, wingR, dish);

                    // 5 Discrete LOLA Cyan Laser Beams + Glowing Terrain Hit Spots
                    const scanGroup = new THREE.Group();
                    const hitSpots = [];
                    for (let b = -2; b <= 2; b++) {
                        const beam = new THREE.Mesh(
                            new THREE.CylinderGeometry(0.025, 0.025, 6.4, 8),
                            new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.62 })
                        );
                        beam.position.set(0, -3.2, b * 0.48);
                        beam.rotation.x = b * 0.14;
                        scanGroup.add(beam);

                        const spot = new THREE.Mesh(
                            new THREE.SphereGeometry(0.14, 8, 8),
                            m.cyanGlow
                        );
                        spot.position.set(0, -6.0, b * 0.95);
                        hitSpots.push(spot);
                        scanGroup.add(spot);
                    }
                    craft.add(scanGroup);
                    craft.userData.scanGroup = scanGroup;
                }
                // Orbiting spacecraft at 50-110 km altitude does not cast 1:1 close shadow onto terrain
                enableShadows(craft, false, false);
                group.add(craft);

                this.animUpdater = (t) => {
                    const zOff = (t * 7.2) % 118;
                    terrain.position.z = zOff;
                    terrain2.position.z = zOff - 118;
                    craft.position.y = 1.9 + Math.sin(t * 1.4) * 0.14;
                    if (craft.userData.scanGroup) {
                        craft.userData.scanGroup.rotation.z = Math.sin(t * 2.1) * 0.36;
                    }
                };
            } else if (type === 'rover') {
                // Scrolling Cratered Ridge with Twin Wheel Ruts, Terrain-Locked Boulders & Dust Rooster-Tails
                const { mesh: terrain, sampleHeight } = buildLunarTerrain(THREE, m, {
                    size: 112,
                    segs: 120,
                    flatRadius: 2.0,
                    scrollWrap: true,
                    roverRuts: true,
                    seed: 1973
                });
                const terrain2 = terrain.clone();

                const tile1 = new THREE.Group();
                tile1.add(terrain);
                tile1.add(buildBoulderField(THREE, m, sampleHeight, 2.8, 73, { corridorHalfWidth: 2.35, tileSize: 112 }));

                const tile2 = new THREE.Group();
                tile2.add(terrain2);
                tile2.add(buildBoulderField(THREE, m, sampleHeight, 2.8, 73, { corridorHalfWidth: 2.35, tileSize: 112 }));
                tile2.position.z = 112;

                group.add(tile1, tile2);

                const rover = new THREE.Group();
                const wheels = [];
                if (variant === 'lunokhod') {
                    const tub = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.70, 0.58, 14), m.hullWhite);
                    tub.position.y = 0.74;
                    const lid = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.06, 1.18), m.solarPanel);
                    lid.position.set(-0.36, 1.28, 0);
                    lid.rotation.z = 0.45;
                    const eyes = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.52), m.darkMetal);
                    eyes.position.set(0, 0.94, 0.78);
                    rover.add(tub, lid, eyes);
                    for (let side = -1; side <= 1; side += 2) {
                        for (let wz = -0.86; wz <= 0.87; wz += 0.57) {
                            const w = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.14, 16), m.darkMetal);
                            w.rotation.z = Math.PI * 0.5;
                            w.position.set(side * 0.82, 0.24, wz);
                            wheels.push(w);
                            rover.add(w);
                        }
                    }
                } else if (variant === 'ltv') {
                    const body = new THREE.Mesh(new THREE.BoxGeometry(1.68, 1.08, 2.65), m.hullWhite);
                    body.position.y = 0.94;
                    const visor = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.56, 0.38), m.darkMetal);
                    visor.position.set(0, 1.06, 1.34);
                    const consoleGlow = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.12, 0.12), m.amberGlow);
                    consoleGlow.position.set(0, 0.94, 1.28);
                    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.14, 1.85), m.kaptonGold);
                    roof.position.set(0, 1.54, -0.1);
                    rover.add(body, visor, consoleGlow, roof);
                    for (let side = -1; side <= 1; side += 2) {
                        for (let wz = -0.9; wz <= 0.91; wz += 0.9) {
                            const w = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.22, 16), m.darkMetal);
                            w.rotation.z = Math.PI * 0.5;
                            w.position.set(side * 0.92, 0.36, wz);
                            wheels.push(w);
                            rover.add(w);
                        }
                    }
                    const headSpot = new THREE.SpotLight(0xfff4d6, 4.2, 22, 0.52, 0.45, 1.2);
                    headSpot.position.set(0, 0.95, 1.48);
                    headSpot.target.position.set(0, 0, 9);
                    const beamCone = new THREE.Mesh(
                        new THREE.ConeGeometry(1.6, 5.5, 14, 1, true),
                        new THREE.MeshBasicMaterial({ color: 0xfff1cc, transparent: true, opacity: 0.08, side: THREE.DoubleSide })
                    );
                    beamCone.rotation.x = -Math.PI * 0.5;
                    beamCone.position.set(0, 0.72, 4.2);
                    rover.add(headSpot, headSpot.target, beamCone);
                } else {
                    const deck = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.18, 2.25), m.kaptonGold);
                    deck.position.y = 0.48;
                    const seatL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.46, 0.42), m.hullWhite);
                    seatL.position.set(-0.32, 0.78, -0.15);
                    const seatR = seatL.clone();
                    seatR.position.x = 0.32;
                    const dish = new THREE.Mesh(new THREE.ConeGeometry(0.44, 0.16, 16, 1, true), m.kaptonGold);
                    dish.position.set(0.35, 1.28, 0.75);
                    dish.rotation.x = 0.45;
                    const tvMast = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.75, 6), m.titanium);
                    tvMast.position.set(-0.35, 0.95, 0.85);
                    rover.add(deck, seatL, seatR, dish, tvMast);
                    for (let side = -1; side <= 1; side += 2) {
                        for (let wz = -0.85; wz <= 0.86; wz += 1.7) {
                            const w = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.18, 16), m.titanium);
                            w.rotation.z = Math.PI * 0.5;
                            w.position.set(side * 0.82, 0.32, wz);
                            wheels.push(w);
                            rover.add(w);
                        }
                    }
                }
                enableShadows(rover, true, true);
                group.add(rover);

                const dustCount = 160;
                const dustGeo = new THREE.BufferGeometry();
                const dustPos = new Float32Array(dustCount * 3);
                dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
                const dustPts = new THREE.Points(
                    dustGeo,
                    new THREE.PointsMaterial({
                        map: this.shared.glowMap,
                        color: 0xf4f7ff,
                        size: 0.65,
                        transparent: true,
                        opacity: 0.88,
                        depthWrite: false
                    })
                );
                group.add(dustPts);

                this.animUpdater = (t) => {
                    const zOff = -((t * 2.5) % 112);
                    tile1.position.z = zOff;
                    tile2.position.z = zOff + 112;
                    rover.position.y = Math.sin(t * 7.5) * 0.03;
                    for (let i = 0; i < wheels.length; i++) {
                        wheels[i].rotation.x += 0.1;
                    }
                    const p = dustGeo.attributes.position;
                    for (let i = 0; i < dustCount; i++) {
                        const phase = (t * 1.45 + i * 0.023) % 1;
                        const side = i % 2 === 0 ? -0.82 : 0.82;
                        p.setXYZ(i, side + Math.sin(i * 3.1) * 0.18, 0.12 + phase * (1 - phase) * 1.85, -0.9 - phase * 3.6);
                    }
                    p.needsUpdate = true;
                };
            } else if (type === 'crater-impact') {
                this.sunLight.position.set(26, 6.2, 12);
                const { mesh: terrain, sampleHeight } = buildLunarTerrain(THREE, m, {
                    flatRadius: 0,
                    mainCrater: true,
                    iceFloor: variant === 'lcross',
                    seed: 20090
                });
                group.add(terrain);
                group.add(buildBoulderField(THREE, m, sampleHeight, 4.5, 209));
                this.targetCenter = [0, 0.2, 0];

                if (variant === 'lcross') {
                    const plumeCount = 340;
                    const pGeo = new THREE.BufferGeometry();
                    const pArr = new Float32Array(plumeCount * 3);
                    pGeo.setAttribute('position', new THREE.BufferAttribute(pArr, 3));
                    const plume = new THREE.Points(
                        pGeo,
                        new THREE.PointsMaterial({
                            map: this.shared.glowMap,
                            color: 0x67d4ff,
                            size: 0.82,
                            transparent: true,
                            opacity: 0.72,
                            depthWrite: false,
                            blending: THREE.AdditiveBlending
                        })
                    );
                    group.add(plume);
                    const impactGlow = new THREE.PointLight(0x38bdf8, 4.5, 16);
                    impactGlow.position.set(0, -3.4, 0);
                    group.add(impactGlow);

                    this.animUpdater = (t) => {
                        const pos = pGeo.attributes.position;
                        for (let i = 0; i < plumeCount; i++) {
                            const ph = (t * 0.38 + i / plumeCount) % 1;
                            const ang = i * 2.399;
                            const spread = ph * 3.1;
                            pos.setXYZ(i, Math.cos(ang) * spread, -4.1 + ph * 9.2, Math.sin(ang) * spread);
                        }
                        pos.needsUpdate = true;
                        impactGlow.intensity = 2.6 + Math.sin(t * 4) * 1.3;
                    };
                } else {
                    const peak = new THREE.Mesh(new THREE.ConeGeometry(3.1, 4.4, 14), m.regolithLimb);
                    peak.position.y = -2.4;
                    peak.castShadow = true;
                    peak.receiveShadow = true;
                    group.add(peak);
                }
            } else if (type === 'gateway') {
                // NRHO Lunar Gateway + Docked Orion + Canadarm3 + Curved Cratered Lunar Limb
                this.targetCenter = [0, 0.4, 0];
                const limb = new THREE.Mesh(new THREE.SphereGeometry(32, 64, 48), m.regolithLimb);
                limb.position.set(0, -35.5, -4);
                limb.receiveShadow = true;
                group.add(limb);

                const station = new THREE.Group();
                const ppe = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 1.5, 14), m.kaptonGold);
                ppe.rotation.z = Math.PI * 0.5;
                ppe.position.x = -1.6;
                const halo = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 1.75, 14), m.hullWhite);
                halo.rotation.z = Math.PI * 0.5;
                const ihab = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 1.65, 14), m.titanium);
                ihab.rotation.z = Math.PI * 0.5;
                ihab.position.x = 1.75;
                const orion = new THREE.Mesh(new THREE.ConeGeometry(0.65, 0.95, 14), m.hullWhite);
                orion.rotation.z = Math.PI * 0.5;
                orion.position.x = 3.05;
                const cupola = new THREE.Mesh(new THREE.SphereGeometry(0.38, 12, 10), m.glassDome);
                cupola.position.set(0, 0.85, 0);
                station.add(ppe, halo, ihab, orion, cupola);

                // Multi-Bay ROSA Solar Wings
                const solarGroup = new THREE.Group();
                solarGroup.position.set(-1.6, 0, 0);
                const wingL = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.05, 4.8), m.solarPanel);
                wingL.position.z = 3.1;
                const wingR = wingL.clone();
                wingR.position.z = -3.1;
                solarGroup.add(wingL, wingR);
                station.add(solarGroup);

                // 3 Xenon Hall Thrusters + Glow
                const plume = new THREE.Mesh(
                    new THREE.ConeGeometry(0.48, 2.4, 16, 1, true),
                    new THREE.MeshBasicMaterial({
                        color: 0x38bdf8,
                        transparent: true,
                        opacity: 0.62,
                        side: THREE.DoubleSide,
                        blending: THREE.AdditiveBlending
                    })
                );
                plume.rotation.z = -Math.PI * 0.5;
                plume.position.set(-3.55, 0, 0);
                station.add(plume);
                const ionLight = new THREE.PointLight(0x38bdf8, 3.0, 9);
                ionLight.position.set(-2.6, 0, 0);
                station.add(ionLight);

                enableShadows(station, true, true);
                group.add(station);

                this.animUpdater = (t) => {
                    station.position.y = 0.6 + Math.sin(t * 0.8) * 0.12;
                    solarGroup.rotation.x = Math.sin(t * 0.35) * 0.35;
                    plume.scale.set(1, 0.9 + Math.sin(t * 10) * 0.14, 1);
                };
            } else if (type === 'moonbase') {
                // Ultra-low 9° South Pole Raking Sunlight
                this.sunLight.position.set(28, 5.4, 14);
                const { mesh: terrain, sampleHeight } = buildLunarTerrain(THREE, m, {
                    flatRadius: 5.2,
                    blastPad: variant === 'hls',
                    seed: 2033
                });
                group.add(terrain);
                group.add(buildBoulderField(THREE, m, sampleHeight, 5.0, 330));

                if (variant === 'hls') {
                    const hls = new THREE.Group();
                    const hull = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.08, 5.4, 20), m.hullWhite);
                    hull.position.y = 3.3;
                    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.95, 1.5, 20), m.hullWhite);
                    nose.position.y = 6.75;
                    const solarBand = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.95, 20), m.solarPanel);
                    solarBand.position.y = 4.3;
                    const crewBand = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 0.98, 0.25, 20), m.amberGlow);
                    crewBand.position.y = 5.25;
                    hls.add(hull, nose, solarBand, crewBand);
                    for (let i = 0; i < 4; i++) {
                        const a = (i / 4) * Math.PI * 2 + 0.4;
                        addStrutBetween(
                            hls,
                            new THREE.Vector3(Math.cos(a) * 0.95, 1.35, Math.sin(a) * 0.95),
                            new THREE.Vector3(Math.cos(a) * 1.65, 0.05, Math.sin(a) * 1.65),
                            0.065,
                            m.darkMetal
                        );
                    }
                    const elev = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.38, 0.48), m.kaptonGold);
                    elev.position.set(1.22, 1.2, 0);
                    hls.add(elev);
                    enableShadows(hls, true, true);
                    group.add(hls);
                    this.targetCenter = [0, 2.2, 0];
                    this.animUpdater = (t) => {
                        elev.position.y = 0.4 + ((Math.sin(t * 0.85) + 1) * 0.5) * 4.5;
                    };
                } else if (variant === 'relay') {
                    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.40, 4.9, 8), m.titanium);
                    mast.position.y = 2.45;
                    const base = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.72, 1.65), m.kaptonGold);
                    base.position.y = 0.36;
                    const dish = new THREE.Mesh(new THREE.ConeGeometry(0.98, 0.38, 18, 1, true), m.hullWhite);
                    dish.position.set(0, 5.05, 0.2);
                    dish.rotation.x = 0.65;
                    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), m.amberGlow);
                    beacon.position.y = 5.4;
                    group.add(mast, base, dish, beacon);
                    enableShadows(group, true, true);
                    this.animUpdater = (t) => {
                        dish.rotation.y = Math.sin(t * 0.5) * 0.4;
                    };
                } else {
                    const hab = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.18, 3.3, 18), m.hullWhite);
                    hab.rotation.z = Math.PI * 0.5;
                    hab.position.set(-1.1, 1.08, 0);
                    const airlock = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.92, 0.88), m.kaptonGold);
                    airlock.position.set(0.88, 0.56, 0);
                    const winStrip = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.16, 2.4), m.amberGlow);
                    winStrip.position.set(-1.1, 1.16, 0);
                    group.add(hab, airlock, winStrip);

                    const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 4.8, 8), m.titanium);
                    tower.position.set(2.9, 2.4, -1.8);
                    const panel = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.2, 0.06), m.solarPanel);
                    panel.position.set(2.9, 3.6, -1.8);
                    group.add(tower, panel);

                    const reactor = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.56, 1.35, 12), m.darkMetal);
                    reactor.position.set(2.5, 0.68, 2.1);
                    const finMat = variant === 'fission'
                        ? new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 1.05, roughness: 0.4 })
                        : m.titanium;
                    const finA = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.72, 0.05), finMat);
                    finA.position.set(2.5, 1.25, 2.1);
                    const finB = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.72, 2.0), finMat);
                    finB.position.set(2.5, 1.25, 2.1);
                    group.add(reactor, finA, finB);

                    const campLight = new THREE.PointLight(0xffb454, 3.0, 14);
                    campLight.position.set(0.5, 1.8, 1.2);
                    group.add(campLight);

                    const patrol = new THREE.Group();
                    const pBody = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.56, 1.55), m.hullWhite);
                    pBody.position.y = 0.46;
                    const pVisor = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.28, 0.22), m.amberGlow);
                    pVisor.position.set(0, 0.52, 0.74);
                    const pRoof = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.12, 1.12), m.kaptonGold);
                    pRoof.position.y = 0.78;
                    for (let ws = -1; ws <= 1; ws += 2) {
                        for (let wz = -0.52; wz <= 0.53; wz += 1.04) {
                            const pw = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.15, 12), m.darkMetal);
                            pw.rotation.z = Math.PI * 0.5;
                            pw.position.set(ws * 0.64, 0.22, wz);
                            patrol.add(pw);
                        }
                    }
                    const pLight = new THREE.SpotLight(0xfff1cc, 4.2, 14, 0.55, 0.4);
                    pLight.position.set(0, 0.48, 0.78);
                    pLight.target.position.set(0, 0, 5.2);
                    patrol.add(pBody, pVisor, pRoof, pLight, pLight.target);
                    group.add(patrol);

                    enableShadows(group, true, true);
                    this.animUpdater = (t) => {
                        const a = Math.PI * 0.72 + t * 0.42;
                        patrol.position.set(Math.cos(a) * 3.85, 0, Math.sin(a) * 3.85);
                        patrol.rotation.y = -a;
                    };
                }
            } else if (type === 'isru-mining') {
                const { mesh: terrain, sampleHeight } = buildLunarTerrain(THREE, m, {
                    flatRadius: 5.4,
                    blastPad: variant === 'pad',
                    seed: 2042
                });
                group.add(terrain);
                group.add(buildBoulderField(THREE, m, sampleHeight, 5.2, 420));

                const vault1 = new THREE.Mesh(
                    new THREE.SphereGeometry(1.72, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.5),
                    m.sintered
                );
                vault1.position.set(-2.4, 0, -0.8);
                // Structural 3D-printed concrete ribs wrapping over vault1
                for (let rb = 0; rb < 4; rb++) {
                    const rib = new THREE.Mesh(new THREE.TorusGeometry(1.74, 0.055, 8, 22, Math.PI), m.darkMetal);
                    rib.position.set(-2.4, 0, -1.5 + rb * 0.5);
                    group.add(rib);
                }
                const vault2 = new THREE.Mesh(
                    new THREE.SphereGeometry(1.28, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
                    m.sintered
                );
                vault2.position.set(-2.4, 0, 1.9);
                group.add(vault1, vault2);

                for (let tz = -1.6; tz <= 0.2; tz += 1.6) {
                    const tank = new THREE.Mesh(new THREE.SphereGeometry(0.88, 20, 16), m.hullWhite);
                    tank.position.set(2.1, 1.18, tz);
                    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.74, 0.52, 10), m.darkMetal);
                    leg.position.set(2.1, 0.26, tz);
                    group.add(tank, leg);
                }

                if (variant === 'pad') {
                    const pad = new THREE.Mesh(new THREE.CylinderGeometry(1.85, 2.05, 0.18, 6), m.sintered);
                    pad.position.set(1.6, 0.09, 2.2);
                    const rocket = new THREE.Group();
                    rocket.position.set(1.6, 0.9, 2.2);
                    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.54, 2.2, 18), m.hullWhite);
                    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.44, 0.74, 18), m.kaptonGold);
                    nose.position.y = 1.44;
                    const exhaust = new THREE.Mesh(
                        new THREE.ConeGeometry(0.55, 1.8, 14),
                        new THREE.MeshBasicMaterial({ color: 0x60a5fa, transparent: true, opacity: 0.78 })
                    );
                    exhaust.rotation.x = Math.PI;
                    exhaust.position.y = -1.7;
                    const exLight = new THREE.PointLight(0x60a5fa, 3.8, 14);
                    exLight.position.y = -1.2;
                    rocket.add(body, nose, exhaust, exLight);
                    group.add(pad, rocket);
                    enableShadows(group, true, true);
                    this.animUpdater = (t) => {
                        const cyc = (t * 0.28) % 1;
                        rocket.position.y = cyc < 0.35 ? 1.1 : 1.1 + Math.pow((cyc - 0.35) * 1.54, 2) * 12;
                        exhaust.visible = cyc >= 0.3;
                        exLight.intensity = cyc >= 0.3 ? 4.2 : 0.4;
                    };
                } else {
                    // Overhead Twin-Leg Steel Gantry Bridge + Moving Sintering Laser Carriage
                    const postL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.6, 0.22), m.titanium);
                    postL.position.set(-1.55, 1.3, 1.6);
                    const postR = postL.clone();
                    postR.position.set(1.95, 1.3, 1.6);
                    const bridge = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.22, 0.28), m.titanium);
                    bridge.position.set(0.2, 2.55, 1.6);
                    const carriage = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.36, 0.42), m.kaptonGold);
                    carriage.position.set(0.2, 2.32, 1.6);
                    const laser = new THREE.Mesh(
                        new THREE.CylinderGeometry(0.035, 0.08, 2.25, 8),
                        new THREE.MeshBasicMaterial({ color: 0xff7a18 })
                    );
                    laser.position.set(0.2, 1.15, 1.6);
                    const sparkLight = new THREE.PointLight(0xf97316, 4.4, 9);
                    sparkLight.position.set(0.2, 0.25, 1.6);
                    group.add(postL, postR, bridge, carriage, laser, sparkLight);
                    enableShadows(group, true, true);
                    this.animUpdater = (t) => {
                        const x = 0.2 + Math.sin(t * 1.1) * 1.25;
                        carriage.position.x = x;
                        laser.position.x = x;
                        sparkLight.position.x = x;
                        sparkLight.intensity = 3.2 + Math.sin(t * 18) * 1.4;
                    };
                }
            } else if (type === 'mass-driver') {
                const { mesh: terrain, sampleHeight } = buildLunarTerrain(THREE, m, { flatRadius: 6.4, seed: 2056 });
                group.add(terrain);
                group.add(buildBoulderField(THREE, m, sampleHeight, 6.2, 560));

                if (variant === 'solar') {
                    for (let gx = -4.2; gx <= 4.21; gx += 2.1) {
                        for (let gz = -3.2; gz <= 3.21; gz += 2.1) {
                            const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.8, 6), m.titanium);
                            post.position.set(gx, 0.4, gz);
                            const pv = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.05, 1.45), m.solarPanel);
                            pv.position.set(gx, 0.85, gz);
                            pv.rotation.x = 0.28;
                            group.add(post, pv);
                        }
                    }
                    enableShadows(group, true, true);
                } else if (variant === 'maglev') {
                    const track = new THREE.Mesh(new THREE.BoxGeometry(19, 0.24, 0.9), m.titanium);
                    track.position.y = 1.05;
                    group.add(track);
                    for (let px = -7.5; px <= 7.51; px += 2.5) {
                        const pylon = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 1.05, 8), m.sintered);
                        pylon.position.set(px, 0.52, 0);
                        group.add(pylon);
                    }
                    const train = new THREE.Group();
                    for (let c = 0; c < 4; c++) {
                        const car = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.48, 0.68), c === 0 ? m.kaptonGold : m.hullWhite);
                        car.position.x = -c * 1.72;
                        train.add(car);
                    }
                    train.position.y = 1.44;
                    group.add(train);
                    enableShadows(group, true, true);
                    this.animUpdater = (t) => {
                        train.position.x = ((t * 5.2) % 19) - 7.5;
                    };
                } else {
                    const coils = [];
                    const coilCount = 16;
                    const pulseLight = new THREE.PointLight(0xffb84d, 5.2, 11);
                    group.add(pulseLight);

                    // Central elevated guideway rail running cleanly through the center of all 16 coils
                    addStrutBetween(
                        group,
                        new THREE.Vector3(-6.8, 0.78, 0),
                        new THREE.Vector3(6.2, 3.88, 0),
                        0.08,
                        m.titanium
                    );

                    for (let i = 0; i < coilCount; i++) {
                        const f = i / (coilCount - 1);
                        const x = lerp(-6.6, 5.8, f);
                        const y = lerp(0.85, 3.8, f);
                        const pylon = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.22, y, 8), m.sintered);
                        pylon.position.set(x, y * 0.5, 0);
                        const cMat = new THREE.MeshStandardMaterial({
                            color: 0x64748b,
                            emissive: 0xf59e0b,
                            emissiveIntensity: 0.08,
                            metalness: 0.82,
                            roughness: 0.28
                        });
                        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.09, 10, 24), cMat);
                        ring.position.set(x, y, 0);
                        ring.rotation.order = 'ZYX';
                        ring.rotation.y = Math.PI * 0.5;
                        ring.rotation.z = 0.233;
                        coils.push(ring);
                        group.add(pylon, ring);
                    }
                    const ingotGroup = new THREE.Group();
                    const ingot = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.42, 0.42), m.amberGlow);
                    const ingotHalo = new THREE.Sprite(
                        new THREE.SpriteMaterial({
                            map: this.shared.glowMap,
                            color: 0xffd470,
                            transparent: true,
                            opacity: 0.92,
                            blending: THREE.AdditiveBlending
                        })
                    );
                    ingotHalo.scale.set(2.4, 2.4, 1);
                    ingotGroup.add(ingot, ingotHalo);
                    ingotGroup.rotation.z = 0.233;
                    group.add(ingotGroup);
                    enableShadows(group, true, true);
                    this.targetCenter = [0, 1.8, 0];

                    this.animUpdater = (t) => {
                        const ph = (t * 0.55) % 1;
                        const activeIdx = ph * (coilCount + 5);
                        for (let i = 0; i < coilCount; i++) {
                            const d = Math.abs(activeIdx - i);
                            coils[i].material.emissiveIntensity = d < 1.3 ? 3.0 * (1 - d / 1.3) : 0.08;
                        }
                        const ix = lerp(-6.6, 12.2, ph);
                        const iy = lerp(0.85, 5.32, ph);
                        ingotGroup.position.set(ix, iy, 0);
                        pulseLight.position.set(ix, iy, 0);
                    };
                }
            } else if (type === 'metropolis') {
                this.sunLight.position.set(24, 7.5, 16);
                const { mesh: terrain, sampleHeight } = buildLunarTerrain(THREE, m, { flatRadius: 6.8, seed: 2070 });
                group.add(terrain);
                group.add(buildBoulderField(THREE, m, sampleHeight, 6.6, 700));

                const domeSpecs = variant === 'lavatube'
                    ? [{ x: 0, z: 0, r: 4.5 }]
                    : [{ x: 0, z: 0, r: 3.0 }, { x: -3.8, z: 1.8, r: 1.85 }, { x: 3.6, z: -1.6, r: 1.7 }];

                for (let i = 0; i < domeSpecs.length; i++) {
                    const ds = domeSpecs[i];
                    const glass = new THREE.Mesh(
                        new THREE.SphereGeometry(ds.r, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.5),
                        m.glassDome
                    );
                    glass.position.set(ds.x, 0, ds.z);
                    const frame = new THREE.Mesh(
                        new THREE.SphereGeometry(ds.r + 0.03, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.5),
                        new THREE.MeshBasicMaterial({ color: 0x94a3b8, wireframe: true, transparent: true, opacity: 0.34 })
                    );
                    frame.position.set(ds.x, 0, ds.z);
                    const ringBase = new THREE.Mesh(new THREE.TorusGeometry(ds.r, 0.16, 10, 32), m.sintered);
                    ringBase.rotation.x = Math.PI * 0.5;
                    ringBase.position.set(ds.x, 0.08, ds.z);
                    group.add(glass, frame, ringBase);

                    const cityGlow = new THREE.PointLight(0xffb454, 3.0, ds.r * 3.6);
                    cityGlow.position.set(ds.x, ds.r * 0.48, ds.z);
                    group.add(cityGlow);
                }

                // Illuminated Multi-Story Civic Towers with Window Grids
                const towers = [
                    [0, 0, 0.68, 2.15], [-0.98, 0.78, 0.50, 1.50], [0.98, -0.62, 0.52, 1.72],
                    [-3.8, 1.8, 0.56, 1.18], [3.6, -1.6, 0.52, 1.08]
                ];
                for (let i = 0; i < towers.length; i++) {
                    const tw = towers[i];
                    const tMesh = new THREE.Mesh(new THREE.BoxGeometry(tw[2], tw[3], tw[2]), m.cityTower);
                    tMesh.position.set(tw[0], tw[3] * 0.5, tw[1]);
                    group.add(tMesh);
                }
                const parkRing = new THREE.Mesh(
                    new THREE.RingGeometry(1.25, 2.3, 28),
                    new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.85, side: THREE.DoubleSide })
                );
                parkRing.rotation.x = -Math.PI * 0.5;
                parkRing.position.y = 0.04;
                group.add(parkRing);

                const pod = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.26, 0.36), m.amberGlow);
                const shuttle = new THREE.Mesh(new THREE.ConeGeometry(0.30, 0.90, 14), m.hullWhite);
                shuttle.position.set(4.6, 0.6, 3.2);
                group.add(pod, shuttle);
                enableShadows(group, true, true);
                this.targetCenter = [0, 1.2, 0];

                this.animUpdater = (t) => {
                    const pT = (t * 0.28) % 1;
                    pod.position.set(lerp(-6.8, 6.8, pT), 0.35, lerp(2.8, -2.8, pT));
                    shuttle.position.y = 0.5 + ((t * 0.22) % 1) * 7.8;
                };
            } else {
                // Selene Orbital Shipyard Drydock over curved cratered lunar limb
                this.targetCenter = [0, 0.3, 0];
                const limb = new THREE.Mesh(new THREE.SphereGeometry(32, 64, 48), m.regolithLimb);
                limb.position.set(0, -35.8, -4);
                limb.receiveShadow = true;
                group.add(limb);

                const yard = new THREE.Group();
                const ring = new THREE.Mesh(new THREE.TorusGeometry(3.9, 0.16, 12, 40), m.titanium);
                ring.rotation.x = Math.PI * 0.5;
                const spineA = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.22, 0.26), m.darkMetal);
                const spineB = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.22, 7.8), m.darkMetal);
                const liner = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.54, 4.4, 18), m.hullWhite);
                liner.rotation.z = Math.PI * 0.5;
                const nose = new THREE.Mesh(new THREE.ConeGeometry(0.54, 1.15, 18), m.kaptonGold);
                nose.rotation.z = -Math.PI * 0.5;
                nose.position.x = 2.78;
                yard.add(ring, spineA, spineB, liner, nose);

                const tug = new THREE.Group();
                const tugHull = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.50, 0.72), m.kaptonGold);
                const tugCab = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.36, 0.42), m.hullWhite);
                tugCab.position.set(0, 0.14, 0.48);
                const tugArm = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.35, 8), m.titanium);
                tugArm.rotation.x = Math.PI * 0.5;
                tugArm.position.z = 0.95;
                const weldArc = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.05, 0.05, 0.9, 8),
                    new THREE.MeshBasicMaterial({ color: 0xe0f2fe })
                );
                weldArc.rotation.x = Math.PI * 0.5;
                weldArc.position.z = 1.65;
                const weldSprite = new THREE.Sprite(
                    new THREE.SpriteMaterial({
                        map: this.shared.glowMap,
                        color: 0x7dd3fc,
                        transparent: true,
                        opacity: 0.95,
                        blending: THREE.AdditiveBlending
                    })
                );
                weldSprite.scale.set(1.9, 1.9, 1);
                weldSprite.position.z = 1.95;
                tug.add(tugHull, tugCab, tugArm, weldArc, weldSprite);
                const weldFlash = new THREE.PointLight(0x93c5fd, 4.5, 10);
                yard.add(tug, weldFlash);
                enableShadows(yard, true, true);
                group.add(yard);

                this.animUpdater = (t) => {
                    yard.rotation.y = t * 0.06;
                    const ta = 0.85 + t * 0.55;
                    tug.position.set(Math.cos(ta) * 2.45, 0.92, Math.sin(ta) * 2.45);
                    tug.lookAt(0, 0.1, 0);
                    const flashOn = Math.sin(t * 10) > -0.25;
                    weldArc.visible = flashOn;
                    weldSprite.visible = flashOn;
                    weldFlash.position.copy(tug.position);
                    weldFlash.intensity = flashOn ? 6.5 : 0.8;
                };
            }

            this.scene.add(group);
            this.siteGroup = group;
            if (this.animUpdater) {
                this.animUpdater(0.38);
            }
        }

        setFocusProgress(focusZoom) {
            this.focusZoom = clamp(focusZoom, 0, 1);
        }

        renderFrame(dt) {
            if (!this.renderer || !this.scene || !this.camera || this.focusZoom <= 0.32) return;

            this.time += dt;
            if (this.autoOrbit && !this.reducedMotion) {
                this.targetYaw += dt * 0.16;
            }
            if (this.animUpdater) {
                this.animUpdater(this.time);
            }

            this.yaw = lerp(this.yaw, this.targetYaw, 0.14);
            this.pitch = lerp(this.pitch, this.targetPitch, 0.14);
            this.distance = lerp(this.distance, this.targetDistance, 0.14);

            const dolly = lerp(1.55, 1.0, clamp((this.focusZoom - 0.32) / 0.68, 0, 1));
            const r = this.distance * dolly;
            const cx = this.targetCenter[0];
            const cy = this.targetCenter[1];
            const cz = this.targetCenter[2];

            this.camera.position.set(
                cx + r * Math.cos(this.pitch) * Math.sin(this.yaw),
                cy + r * Math.sin(this.pitch),
                cz + r * Math.cos(this.pitch) * Math.cos(this.yaw)
            );
            this.camera.lookAt(cx, cy, cz);

            this.renderer.render(this.scene, this.camera);
        }

        destroy() {
            this._clearSiteGroup();
            if (this.shared) {
                this.shared.textures.forEach((t) => t.dispose());
                Object.values(this.shared.mats).forEach((m) => m.dispose());
                this.shared = null;
            }
            if (this.renderer) {
                this.renderer.dispose();
                this.renderer = null;
            }
            this.scene = null;
            this.camera = null;
        }
    }

    global.LunarApp.SiteDiorama3D = SiteDiorama3D;
})(window);
