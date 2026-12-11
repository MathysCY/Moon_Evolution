/**
 * SELENE 2070 — Detailed Vehicle Models (Three.js)
 *
 * High-detail multi-part rovers and rockets used by the 3D lunar site scenes:
 *  - buildApolloLRV          Apollo Lunar Roving Vehicle (tubular frame, wire-mesh wheels, umbrella HGA)
 *  - buildLunokhod           Lunokhod 1 (tub body, hinged solar lid, 8 spoked wheels, antennas)
 *  - buildPressurizedLTV     2030s pressurized rover (cabin, glass canopy, 6 tire wheels, arm, headlights)
 *  - buildStarshipVehicle    Stainless Starship-class lander / tanker (ogive nose, flaps, Raptors, legs)
 *  - buildLaunchTower        Lattice launch / umbilical tower
 *  - buildOrion              Orion capsule + European Service Module with X-wing solar arrays
 *  - buildApolloCSM          Apollo Command & Service Module (Columbia)
 *
 * All models face +Z (ground vehicles / rockets stand on +Y); spacecraft CSM / Orion lie along +X (nose +X).
 */
(function (global) {
    'use strict';

    global.LunarApp = global.LunarApp || {};

    const TAU = Math.PI * 2;
    let assetCache = null;

    function createRng(seed) {
        let s = seed >>> 0;
        return function () {
            s += 0x6d2b79f5;
            let t = Math.imul(s ^ (s >>> 15), 1 | s);
            t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }

    /** Shared procedural textures (generated once). */
    function getAssets(THREE) {
        if (assetCache) return assetCache;
        const rng = createRng(7731);

        function tex(w, h, fn, rx, ry, srgb) {
            const c = document.createElement('canvas');
            c.width = w;
            c.height = h;
            fn(c.getContext('2d'), w, h);
            const t = new THREE.CanvasTexture(c);
            t.wrapS = THREE.RepeatWrapping;
            t.wrapT = THREE.RepeatWrapping;
            t.repeat.set(rx || 1, ry || 1);
            t.anisotropy = 8;
            if (srgb) t.encoding = THREE.sRGBEncoding;
            return t;
        }

        function meshPattern(ctx, w, h) {
            ctx.clearRect(0, 0, w, h);
            ctx.strokeStyle = 'rgba(236,240,247,1)';
            ctx.lineWidth = 6;
            for (let i = -h; i <= w + h; i += 32) {
                ctx.beginPath();
                ctx.moveTo(i, 0);
                ctx.lineTo(i + h, h);
                ctx.stroke();
                ctx.beginPath();
                ctx.moveTo(i + h, 0);
                ctx.lineTo(i, h);
                ctx.stroke();
            }
        }

        function steelPattern(bump) {
            return function (ctx, w, h) {
                ctx.fillStyle = bump ? '#808080' : '#b9bfc9';
                ctx.fillRect(0, 0, w, h);
                for (let i = 0; i < 6000; i++) {
                    const v = Math.floor(bump ? 110 + rng() * 40 : 160 + rng() * 50);
                    ctx.fillStyle = `rgba(${v},${v},${v + 4},0.35)`;
                    ctx.fillRect(rng() * w, rng() * h, 1, 4 + rng() * 14);
                }
                ctx.fillStyle = bump ? '#2c2c2c' : '#5d626c';
                ctx.fillRect(0, 0, w, 5);
                ctx.fillRect(0, h / 2, w, 5);
                ctx.fillRect(0, 0, 3, h / 2);
                ctx.fillRect(w / 2, h / 2, 3, h / 2);
                ctx.fillStyle = bump ? '#bdbdbd' : '#e4e8ee';
                ctx.fillRect(0, 5, w, 2);
                ctx.fillRect(0, h / 2 + 5, w, 2);
            };
        }

        assetCache = {
            wheelMesh: tex(128, 128, meshPattern, 9, 2, false),
            dishMesh: tex(128, 128, meshPattern, 5, 3, false),
            steelMap: tex(512, 512, steelPattern(false), 3, 5, true),
            steelBump: tex(512, 512, steelPattern(true), 3, 5, false),
            noseMap: tex(512, 512, steelPattern(false), 3, 2, true),
            noseBump: tex(512, 512, steelPattern(true), 3, 2, false),
            tileMap: tex(256, 256, function (ctx, w, h) {
                ctx.fillStyle = '#101216';
                ctx.fillRect(0, 0, w, h);
                for (let y = 0; y < h; y += 32) {
                    for (let x = 0; x < w; x += 32) {
                        const v = 14 + Math.floor(rng() * 14);
                        ctx.fillStyle = `rgb(${v},${v + 1},${v + 4})`;
                        ctx.fillRect(x + 1, y + 1, 30, 30);
                    }
                }
            }, 4, 6, true)
        };
        return assetCache;
    }

    /** Small construction kit bound to a THREE namespace. */
    function kit(THREE) {
        const UPV = new THREE.Vector3(0, 1, 0);
        function mk(parent, geo, mat, x, y, z, rx, ry, rz) {
            const mesh = new THREE.Mesh(geo, mat);
            mesh.position.set(x || 0, y || 0, z || 0);
            if (rx) mesh.rotation.x = rx;
            if (ry) mesh.rotation.y = ry;
            if (rz) mesh.rotation.z = rz;
            parent.add(mesh);
            return mesh;
        }
        function box(parent, sx, sy, sz, mat, x, y, z, rx, ry, rz) {
            return mk(parent, new THREE.BoxGeometry(sx, sy, sz), mat, x, y, z, rx, ry, rz);
        }
        function strut(parent, a, b, r, mat, seg) {
            const pa = new THREE.Vector3(a[0], a[1], a[2]);
            const pb = new THREE.Vector3(b[0], b[1], b[2]);
            const dir = new THREE.Vector3().subVectors(pb, pa);
            const len = dir.length();
            const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg || 8), mat);
            mesh.position.copy(pa).add(pb).multiplyScalar(0.5);
            mesh.quaternion.setFromUnitVectors(UPV, dir.normalize());
            parent.add(mesh);
            return mesh;
        }
        return { mk, box, strut, UPV };
    }

    /** Per-build materials (shared textures, fresh materials so disposal is safe). */
    function baseMats(THREE, m, A) {
        const side = THREE.DoubleSide;
        return {
            alu: new THREE.MeshStandardMaterial({ color: 0xc4c9d2, metalness: 0.88, roughness: 0.32 }),
            fender: new THREE.MeshStandardMaterial({ color: 0xd7d9de, roughness: 0.62, metalness: 0.1, side }),
            fabric: new THREE.MeshStandardMaterial({ color: 0xd8d3c4, roughness: 0.9, metalness: 0.0 }),
            rubber: new THREE.MeshStandardMaterial({ color: 0x1b1d22, roughness: 0.88, metalness: 0.05 }),
            glass: new THREE.MeshPhysicalMaterial({
                color: 0x101c2a, roughness: 0.08, metalness: 0.25, transparent: true, opacity: 0.58,
                emissive: 0x2b1b0c, emissiveIntensity: 0.35
            }),
            wheelMesh: new THREE.MeshStandardMaterial({
                map: A.wheelMesh, alphaTest: 0.4, side, metalness: 0.75, roughness: 0.42, color: 0xdfe3ea
            }),
            dishGold: new THREE.MeshStandardMaterial({
                map: A.dishMesh, alphaTest: 0.4, side, metalness: 0.85, roughness: 0.35, color: 0xe3b14d
            }),
            dishWhite: new THREE.MeshStandardMaterial({
                map: A.dishMesh, alphaTest: 0.4, side, metalness: 0.6, roughness: 0.4, color: 0xf2f4f8
            }),
            solar: new THREE.MeshStandardMaterial({
                map: m.solarPanel.map, roughness: 0.2, metalness: 0.65, side
            }),
            lens: new THREE.MeshBasicMaterial({ color: 0xfff4d6 }),
            copper: new THREE.MeshStandardMaterial({ color: 0xb4693a, metalness: 0.9, roughness: 0.32, side }),
            engineDark: new THREE.MeshStandardMaterial({ color: 0x2a2d35, metalness: 0.85, roughness: 0.4, side }),
            kapton: m.kaptonGold,
            white: m.hullWhite,
            dark: m.darkMetal,
            titanium: m.titanium,
            amber: m.amberGlow
        };
    }

    /** Wire-mesh / spoked wheel with chevron treads. Spin the returned root about X. */
    function wireWheel(THREE, K, M, o) {
        const r = o.r;
        const w = o.w;
        const root = new THREE.Group();
        root.userData.radius = r;
        const inner = new THREE.Group();
        inner.rotation.z = Math.PI * 0.5;
        root.add(inner);

        K.mk(inner, new THREE.CylinderGeometry(r, r, w, 40, 1, true), M.wheelMesh, 0, 0, 0);
        [-1, 1].forEach(function (s) {
            K.mk(inner, new THREE.TorusGeometry(r, 0.016, 8, 40), M.alu, 0, s * w * 0.5, 0, Math.PI * 0.5);
            K.mk(inner, new THREE.CylinderGeometry(r * 0.26, r * 0.3, 0.04, 20), M.alu, 0, s * (w * 0.5 - 0.01), 0);
            K.mk(
                inner,
                new THREE.SphereGeometry(r * 0.16, 12, 8, 0, TAU, 0, Math.PI * 0.5),
                M.titanium,
                0, s * w * 0.5, 0,
                s > 0 ? 0 : Math.PI
            );
            for (let k = 0; k < o.spokes; k++) {
                const a = (k / o.spokes) * TAU;
                K.mk(
                    inner,
                    new THREE.BoxGeometry(r * 0.72, 0.012, 0.022),
                    M.alu,
                    Math.cos(a) * r * 0.6, s * (w * 0.5 - 0.01), Math.sin(a) * r * 0.6,
                    0, -a, 0
                );
            }
        });
        const n = o.chevrons || 20;
        for (let i = 0; i < n; i++) {
            const a = (i / n) * TAU;
            K.mk(
                inner,
                new THREE.BoxGeometry(0.035, w * 0.98, 0.045),
                M.titanium,
                Math.cos(a) * r, 0, Math.sin(a) * r,
                0, -a, 0
            );
        }
        return root;
    }

    /** Pressurized-rover tire wheel: rubber tire, tread blocks, rim, hub and lug nuts. */
    function tireWheel(THREE, K, M, o) {
        const r = o.r;
        const w = o.w;
        const root = new THREE.Group();
        root.userData.radius = r;
        const inner = new THREE.Group();
        inner.rotation.z = Math.PI * 0.5;
        root.add(inner);

        K.mk(inner, new THREE.CylinderGeometry(r, r, w, 40), M.rubber, 0, 0, 0);
        const blocks = 28;
        for (let i = 0; i < blocks; i++) {
            const a = (i / blocks) * TAU;
            K.mk(
                inner,
                new THREE.BoxGeometry(0.045, w * 0.92, (TAU * r) / blocks * 0.55),
                M.rubber,
                Math.cos(a) * (r + 0.015), 0, Math.sin(a) * (r + 0.015),
                0, -a, 0
            );
        }
        K.mk(inner, new THREE.CylinderGeometry(r * 0.66, r * 0.66, w * 1.02, 32), M.titanium, 0, 0, 0);
        [-1, 1].forEach(function (s) {
            K.mk(inner, new THREE.CylinderGeometry(r * 0.3, r * 0.34, 0.06, 20), M.dark, 0, s * w * 0.5, 0);
            for (let k = 0; k < 6; k++) {
                const a = (k / 6) * TAU;
                K.mk(
                    inner,
                    new THREE.CylinderGeometry(0.018, 0.018, 0.05, 6),
                    M.alu,
                    Math.cos(a) * r * 0.45, s * (w * 0.5 + 0.02), Math.sin(a) * r * 0.45
                );
            }
        });
        return root;
    }

    function dishGeo(THREE, rad, depth) {
        return new THREE.ConeGeometry(rad, depth, 28, 1, true);
    }

    /* ==================================================================
     *  Apollo Lunar Roving Vehicle
     * ================================================================== */
    function buildApolloLRV(THREE, m) {
        const A = getAssets(THREE);
        const K = kit(THREE);
        const M = baseMats(THREE, m, A);
        const g = new THREE.Group();
        const wheels = [];
        const R = 0.32;
        const W = 0.2;
        const TX = 0.86;
        const ZF = 0.98;
        const railY = 0.56;

        // Tubular aluminium frame
        [-1, 1].forEach(function (s) {
            K.strut(g, [s * 0.44, railY, -1.3], [s * 0.44, railY, 1.3], 0.028, M.alu);
            K.strut(g, [s * 0.44, railY + 0.16, -1.1], [s * 0.44, railY + 0.16, 1.1], 0.022, M.alu);
            [-1.0, -0.3, 0.3, 1.0].forEach(function (z) {
                K.strut(g, [s * 0.44, railY, z], [s * 0.44, railY + 0.16, z], 0.018, M.alu);
            });
            K.strut(g, [s * 0.44, railY, -1.0], [s * 0.44, railY + 0.16, -0.3], 0.014, M.alu);
            K.strut(g, [s * 0.44, railY, 1.0], [s * 0.44, railY + 0.16, 0.3], 0.014, M.alu);
        });
        [-1.25, -0.6, 0, 0.6, 1.25].forEach(function (z) {
            K.strut(g, [-0.44, railY, z], [0.44, railY, z], 0.024, M.alu);
        });
        K.box(g, 0.84, 0.025, 1.1, M.alu, 0, railY + 0.015, 0);
        [-1, 1].forEach(function (s) {
            K.box(g, 0.3, 0.03, 0.32, M.alu, s * 0.22, railY + 0.09, 0.5, -0.45);
        });

        // Front battery / electronics deck and rear deck with radiators
        K.box(g, 0.86, 0.16, 0.5, M.kapton, 0, railY + 0.1, 1.05);
        K.box(g, 0.8, 0.05, 0.44, M.white, 0, railY + 0.2, 1.05);
        K.box(g, 0.86, 0.18, 0.5, M.kapton, 0, railY + 0.1, -1.05);
        [-1, 1].forEach(function (s) {
            K.box(g, 0.38, 0.015, 0.4, M.white, s * 0.21, railY + 0.33, -1.05, 0.28);
            K.strut(g, [s * 0.21, railY + 0.19, -1.2], [s * 0.21, railY + 0.31, -1.2], 0.012, M.alu);
        });

        // Wheels, suspension arms, motor housings, fenders
        [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(function (p) {
            const sx = p[0];
            const wz = p[1] * ZF;
            const wx = sx * TX;
            const wh = wireWheel(THREE, K, M, { r: R, w: W, spokes: 4, chevrons: 20 });
            wh.position.set(wx, R, wz);
            g.add(wh);
            wheels.push(wh);
            K.strut(g, [sx * 0.44, railY + 0.04, wz - 0.14], [wx - sx * 0.06, R + 0.07, wz], 0.018, M.alu);
            K.strut(g, [sx * 0.44, railY + 0.04, wz + 0.14], [wx - sx * 0.06, R + 0.07, wz], 0.018, M.alu);
            K.strut(g, [sx * 0.44, railY + 0.16, wz], [wx - sx * 0.06, R + 0.14, wz], 0.016, M.alu);
            K.mk(g, new THREE.CylinderGeometry(0.07, 0.07, 0.22, 14), M.alu, wx - sx * 0.1, R, wz, 0, 0, Math.PI * 0.5);
            K.mk(
                g,
                new THREE.CylinderGeometry(R * 1.13, R * 1.13, W * 1.35, 24, 1, true, Math.PI * 0.1, Math.PI * 0.8),
                M.fender,
                wx, R, wz,
                0, 0, Math.PI * 0.5
            );
        });

        // Seats with frames, armrests, belts
        [-1, 1].forEach(function (s) {
            const sx = s * 0.21;
            K.box(g, 0.34, 0.045, 0.34, M.fabric, sx, railY + 0.2, -0.05);
            K.box(g, 0.34, 0.38, 0.04, M.fabric, sx, railY + 0.42, -0.24, -0.12);
            [-0.17, 0.17].forEach(function (dx) {
                K.strut(g, [sx + dx, railY + 0.16, -0.2], [sx + dx, railY + 0.62, -0.26], 0.012, M.alu);
                K.strut(g, [sx + dx, railY + 0.18, 0.12], [sx + dx, railY + 0.34, 0.12], 0.012, M.alu);
                K.strut(g, [sx + dx, railY + 0.34, -0.2], [sx + dx, railY + 0.34, 0.12], 0.01, M.alu);
                K.strut(g, [sx + dx, railY, -0.18], [sx + dx, railY + 0.2, -0.18], 0.012, M.alu);
            });
            K.box(g, 0.05, 0.3, 0.008, M.fabric, sx - 0.08, railY + 0.5, -0.215, -0.12);
            K.box(g, 0.05, 0.3, 0.008, M.fabric, sx + 0.08, railY + 0.5, -0.215, -0.12);
        });

        // Control console & T-handle hand controller
        const consoleG = new THREE.Group();
        consoleG.position.set(0, railY + 0.34, 0.5);
        g.add(consoleG);
        K.box(consoleG, 0.34, 0.14, 0.16, M.alu, 0, 0, 0, -0.4);
        K.box(consoleG, 0.2, 0.07, 0.01, M.amber, 0, 0.025, 0.075, -0.4);
        K.strut(g, [0, railY + 0.2, 0.2], [0, railY + 0.52, 0.2], 0.014, M.alu);
        K.mk(g, new THREE.CylinderGeometry(0.014, 0.014, 0.18, 8), M.alu, 0, railY + 0.54, 0.2, 0, 0, Math.PI * 0.5);

        // Gold-mesh umbrella high-gain antenna
        K.strut(g, [0, railY + 0.2, 1.1], [0, railY + 0.95, 1.1], 0.02, M.alu);
        const dish = K.mk(g, dishGeo(THREE, 0.42, 0.17), M.dishGold, 0, railY + 1.02, 1.1, Math.PI - 0.45);
        K.mk(g, new THREE.CylinderGeometry(0.02, 0.03, 0.1, 8), M.alu, 0, railY + 1.12, 1.18, 0.4);

        // TV camera mast, low-gain whip
        K.strut(g, [-0.34, railY + 0.2, 1.1], [-0.34, railY + 0.8, 1.1], 0.016, M.alu);
        K.box(g, 0.14, 0.1, 0.1, M.dark, -0.34, railY + 0.86, 1.1);
        K.mk(g, new THREE.CylinderGeometry(0.03, 0.03, 0.08, 10), M.glass, -0.34, railY + 0.86, 1.17, Math.PI * 0.5);
        K.strut(g, [0.32, railY + 0.2, 1.1], [0.32, railY + 0.98, 1.1], 0.006, M.alu, 6);

        // Rear tool pallet and sample bags
        K.box(g, 0.56, 0.04, 0.34, M.alu, 0, railY + 0.36, -1.2);
        K.box(g, 0.2, 0.12, 0.2, M.dark, -0.14, railY + 0.44, -1.2);
        K.box(g, 0.14, 0.1, 0.16, M.fabric, 0.12, railY + 0.43, -1.2);
        K.strut(g, [0.2, railY + 0.38, -1.34], [0.2, railY + 0.62, -1.34], 0.01, M.titanium);
        K.strut(g, [0.24, railY + 0.38, -1.34], [0.24, railY + 0.62, -1.34], 0.01, M.titanium);

        return {
            group: g,
            wheels: wheels,
            trackHalf: TX,
            update: function (t) {
                dish.rotation.z = Math.sin(t * 0.4) * 0.05;
            }
        };
    }

    /* ==================================================================
     *  Lunokhod 1
     * ================================================================== */
    function buildLunokhod(THREE, m) {
        const A = getAssets(THREE);
        const K = kit(THREE);
        const M = baseMats(THREE, m, A);
        const g = new THREE.Group();
        const wheels = [];
        const R = 0.3;
        const W = 0.24;
        const TX = 1.12;
        const zs = [-0.95, -0.32, 0.32, 0.95];

        // Frustum tub body + rim
        const tub = K.mk(g, new THREE.CylinderGeometry(0.92, 0.62, 0.62, 32), M.titanium, 0, 0.78, 0);
        tub.scale.z = 1.18;
        const rim = K.mk(g, new THREE.TorusGeometry(0.93, 0.04, 8, 40), M.alu, 0, 1.09, 0, Math.PI * 0.5);
        rim.scale.y = 1.18;
        // Instrument deck under the lid
        const deck = K.mk(g, new THREE.CylinderGeometry(0.8, 0.8, 0.12, 32), M.dark, 0, 1.1, 0);
        deck.scale.z = 1.18;
        K.mk(g, new THREE.CylinderGeometry(0.16, 0.16, 0.22, 14), M.white, -0.35, 1.26, 0.1);
        K.box(g, 0.3, 0.1, 0.26, M.kapton, 0.35, 1.22, -0.1);
        // Cameras (stereo "eyes") and front portholes
        [-1, 1].forEach(function (s) {
            K.box(g, 0.16, 0.14, 0.14, M.dark, s * 0.38, 1.22, 0.92);
            K.mk(g, new THREE.CylinderGeometry(0.04, 0.04, 0.08, 10), M.glass, s * 0.38, 1.22, 1.01, Math.PI * 0.5);
            K.mk(g, new THREE.CylinderGeometry(0.1, 0.1, 0.06, 16), M.dark, s * 0.3, 0.86, 1.02, Math.PI * 0.5 - 0.25);
            K.mk(g, new THREE.CylinderGeometry(0.075, 0.075, 0.07, 16), M.glass, s * 0.3, 0.86, 1.04, Math.PI * 0.5 - 0.25);
        });

        // Hinged solar lid, opened ~100 degrees
        const lidPivot = new THREE.Group();
        lidPivot.position.set(0, 1.12, -1.06);
        lidPivot.rotation.x = -1.75;
        g.add(lidPivot);
        const lid = K.mk(lidPivot, new THREE.SphereGeometry(1.55, 28, 10, 0, TAU, 0, 0.62), M.white, 0, -1.26, 1.06);
        lid.scale.z = 1.18;
        const panel = K.mk(lidPivot, new THREE.CircleGeometry(0.88, 36), M.solar, 0, 0.01, 1.06, Math.PI * 0.5);
        panel.scale.y = 1.18;

        // Antennas: conical helical LGA and steerable HGA dish
        K.strut(g, [0.55, 1.1, -0.7], [0.55, 1.5, -0.7], 0.015, M.alu);
        K.mk(g, new THREE.ConeGeometry(0.16, 0.5, 16, 1, true), M.dishWhite, 0.55, 1.72, -0.7);
        K.strut(g, [-0.5, 1.1, -0.7], [-0.5, 1.7, -0.7], 0.015, M.alu);
        const hga = K.mk(g, dishGeo(THREE, 0.3, 0.08), M.dishGold, -0.5, 1.74, -0.7, Math.PI - 0.55);

        // Front instrument arm and laser reflector
        K.strut(g, [0, 0.62, 1.0], [0, 0.42, 1.32], 0.025, M.alu);
        K.box(g, 0.28, 0.14, 0.2, M.dark, 0, 0.38, 1.38);
        K.box(g, 0.3, 0.2, 0.05, M.alu, 0.55, 0.9, 1.0, 0, 0.2);

        // Odometer wheel on a trailing arm
        K.strut(g, [0, 0.72, -0.95], [0, 0.34, -1.4], 0.02, M.alu);
        const odo = wireWheel(THREE, K, M, { r: 0.2, w: 0.1, spokes: 4, chevrons: 12 });
        odo.position.set(0, 0.2, -1.42);
        g.add(odo);
        wheels.push(odo);

        // Eight spoked wheels with gearbox housings and suspension arms
        [-1, 1].forEach(function (sx) {
            zs.forEach(function (z) {
                const wh = wireWheel(THREE, K, M, { r: R, w: W, spokes: 6, chevrons: 18 });
                wh.position.set(sx * TX, R, z);
                g.add(wh);
                wheels.push(wh);
                K.strut(g, [sx * 0.72, 0.7, z], [sx * TX, R + 0.18, z], 0.03, M.alu);
                K.strut(g, [sx * 0.68, 0.55, z], [sx * TX, R + 0.04, z], 0.024, M.alu);
                K.mk(g, new THREE.CylinderGeometry(0.1, 0.1, 0.16, 14), M.dark, sx * (TX + 0.14), R, z, 0, 0, Math.PI * 0.5);
            });
        });

        return {
            group: g,
            wheels: wheels,
            trackHalf: TX,
            update: function (t) {
                hga.rotation.z = Math.sin(t * 0.35) * 0.08;
            }
        };
    }

    /* ==================================================================
     *  Pressurized Lunar Terrain Vehicle
     * ================================================================== */
    function buildPressurizedLTV(THREE, m, opts) {
        const o = opts || {};
        const A = getAssets(THREE);
        const K = kit(THREE);
        const M = baseMats(THREE, m, A);
        const g = new THREE.Group();
        const wheels = [];
        const R = 0.4;
        const W = 0.3;
        const TX = 1.02;
        const zs = [-1.15, 0, 1.15];

        // Chassis and sills
        K.box(g, 1.46, 0.18, 3.2, M.dark, 0, 0.62, 0);
        [-1, 1].forEach(function (s) {
            K.box(g, 0.1, 0.14, 3.0, M.alu, s * 0.8, 0.7, 0);
        });

        // Cabin
        const cab = new THREE.Group();
        cab.position.set(0, 0.72, -0.1);
        g.add(cab);
        K.box(cab, 1.7, 1.0, 2.1, M.white, 0, 0.55, 0);
        K.box(cab, 1.5, 0.1, 1.9, M.kapton, 0, 1.08, -0.02);
        K.box(cab, 1.6, 0.45, 0.55, M.white, 0, 0.22, 1.33);
        K.box(cab, 1.4, 0.05, 0.8, M.glass, 0, 0.8, 1.2, 0.8);
        [-1, 1].forEach(function (s) {
            K.box(cab, 0.06, 0.06, 0.9, M.dark, s * 0.7, 0.8, 1.2, 0.8);
            K.box(cab, 0.04, 0.4, 0.9, M.glass, s * 0.865, 0.68, 0.35);
            K.box(cab, 0.04, 0.34, 0.6, M.glass, s * 0.865, 0.68, -0.6);
        });
        [-0.85, -0.45, -0.05, 0.35, 0.75].forEach(function (z) {
            K.box(cab, 1.74, 1.02, 0.03, M.alu, 0, 0.55, z);
        });
        // Interior glow and visible seats / console
        K.box(cab, 1.1, 0.1, 0.02, M.amber, 0, 0.62, 1.0);
        [-0.35, 0.35].forEach(function (x) {
            K.box(cab, 0.4, 0.5, 0.4, M.dark, x, 0.4, 0.45);
        });
        const cabinLight = new THREE.PointLight(0xffb454, 1.2, 3);
        cabinLight.position.set(0, 0.7, 0.4);
        cab.add(cabinLight);

        // Rear docking hatch
        K.mk(cab, new THREE.TorusGeometry(0.36, 0.05, 10, 28), M.alu, 0, 0.5, -1.07);
        K.mk(cab, new THREE.CylinderGeometry(0.32, 0.32, 0.06, 28), M.dark, 0, 0.5, -1.1, Math.PI * 0.5);

        // Roof solar array on posts, radiator, HGA
        [[-0.55, -0.6], [0.55, -0.6], [-0.55, 0.5], [0.55, 0.5]].forEach(function (p) {
            K.strut(cab, [p[0], 1.1, p[1]], [p[0], 1.34, p[1]], 0.02, M.alu);
        });
        K.box(cab, 1.4, 0.04, 1.4, M.solar, 0, 1.36, -0.05);
        K.strut(cab, [0.55, 1.1, 0.8], [0.55, 1.7, 0.8], 0.02, M.alu);
        const hga = K.mk(cab, dishGeo(THREE, 0.3, 0.1), M.dishWhite, 0.55, 1.75, 0.8, Math.PI - 0.5);

        // Aft propellant / water tanks
        [-1, 1].forEach(function (s) {
            K.mk(g, new THREE.CylinderGeometry(0.17, 0.17, 1.2, 20), M.white, s * 0.4, 0.98, -1.5, 0, 0, Math.PI * 0.5);
        });
        [-1, 1].forEach(function (s) {
            K.box(g, 0.05, 0.14, 0.14, M.kapton, s * 0.9, 0.98, -1.5);
        });

        // Front lights and robotic arm
        K.box(g, 1.2, 0.06, 0.04, M.lens, 0, 0.5, 1.62);
        const lights = [];
        [-1, 1].forEach(function (s) {
            K.mk(g, new THREE.CylinderGeometry(0.1, 0.1, 0.06, 18), M.lens, s * 0.6, 0.98, 1.62, Math.PI * 0.5);
            if (o.headlights) {
                const spot = new THREE.SpotLight(0xfff4d6, 3.4, 22, 0.52, 0.45, 1.2);
                spot.position.set(s * 0.6, 0.98, 1.6);
                spot.target.position.set(s * 0.6, 0, 10);
                g.add(spot, spot.target);
                lights.push(spot);
            }
        });
        K.mk(g, new THREE.CylinderGeometry(0.1, 0.12, 0.14, 14), M.alu, 0.7, 0.8, 1.55);
        K.strut(g, [0.7, 0.86, 1.55], [0.8, 1.12, 1.7], 0.04, M.alu);
        K.strut(g, [0.8, 1.12, 1.7], [0.8, 0.92, 2.05], 0.035, M.alu);
        K.box(g, 0.12, 0.05, 0.1, M.dark, 0.8, 0.88, 2.1);

        // Six tire wheels with swing arms, dampers and fenders
        [-1, 1].forEach(function (sx) {
            zs.forEach(function (z) {
                const wh = tireWheel(THREE, K, M, { r: R, w: W });
                wh.position.set(sx * TX, R, z);
                g.add(wh);
                wheels.push(wh);
                K.strut(g, [sx * 0.7, 0.62, z], [sx * TX, R + 0.04, z], 0.05, M.alu);
                K.strut(g, [sx * 0.8, 0.9, z], [sx * (TX - 0.04), R + 0.16, z], 0.03, M.titanium);
                K.mk(
                    g,
                    new THREE.CylinderGeometry(R * 1.12, R * 1.12, W * 1.25, 28, 1, true, Math.PI * 0.1, Math.PI * 0.8),
                    M.fender,
                    sx * TX, R, z,
                    0, 0, Math.PI * 0.5
                );
            });
        });

        return {
            group: g,
            wheels: wheels,
            lights: lights,
            trackHalf: TX,
            update: function (t) {
                hga.rotation.z = Math.sin(t * 0.3) * 0.06;
            }
        };
    }

    /* ==================================================================
     *  Starship-class lander / tanker
     * ================================================================== */
    function bellGeo(THREE, rExit, h, rThroat) {
        const pts = [];
        for (let i = 0; i <= 10; i++) {
            const t = i / 10;
            pts.push(new THREE.Vector2(rThroat + (rExit - rThroat) * Math.pow(t, 0.55), -h * t));
        }
        return new THREE.LatheGeometry(pts, 28);
    }

    function buildStarshipVehicle(THREE, m, opts) {
        const o = Object.assign({ R: 0.95, H: 5.4, nose: 1.7, legH: 1.55, hls: true, tiles: true }, opts || {});
        const A = getAssets(THREE);
        const K = kit(THREE);
        const M = baseMats(THREE, m, A);
        const s = o.R / 0.95;
        const R = o.R;
        const H = o.H;
        const y0 = o.legH;
        const g = new THREE.Group();

        const steel = new THREE.MeshStandardMaterial({
            map: A.steelMap, bumpMap: A.steelBump, bumpScale: 0.05, color: 0xe2e6ed, metalness: 0.92, roughness: 0.34
        });
        const steelNose = new THREE.MeshStandardMaterial({
            map: A.noseMap, bumpMap: A.noseBump, bumpScale: 0.05, color: 0xe2e6ed, metalness: 0.92, roughness: 0.34
        });
        const steelFlap = new THREE.MeshStandardMaterial({
            color: 0xcfd4dc, metalness: 0.9, roughness: 0.38, side: THREE.DoubleSide
        });
        const tiles = new THREE.MeshStandardMaterial({
            map: A.tileMap, color: 0xffffff, metalness: 0.2, roughness: 0.85, side: THREE.DoubleSide
        });

        // Body, ogive nose, tail plate
        K.mk(g, new THREE.CylinderGeometry(R, R, H, 56, 1, true), steel, 0, y0 + H / 2, 0);
        const pts = [];
        const NP = 16;
        for (let i = 0; i <= NP; i++) {
            const t = i / NP;
            pts.push(new THREE.Vector2(R * Math.pow(1 - Math.pow(t, 1.8), 0.62), t * o.nose));
        }
        K.mk(g, new THREE.LatheGeometry(pts, 56), steelNose, 0, y0 + H, 0);
        K.mk(g, new THREE.CylinderGeometry(R * 0.98, R * 0.98, 0.1, 40), M.dark, 0, y0 + 0.05, 0);

        // Heat-shield tile strip on the windward (-X) side
        if (o.tiles) {
            const start = -Math.PI / 2 - 0.95;
            K.mk(g, new THREE.CylinderGeometry(R + 0.012, R + 0.012, H * 0.98, 40, 1, true, start, 1.9), tiles, 0, y0 + H / 2, 0);
            const tp = pts.map(function (p) { return new THREE.Vector2(p.x + 0.012, p.y); });
            K.mk(g, new THREE.LatheGeometry(tp, 32, start, 1.9), tiles, 0, y0 + H, 0);
        }

        // Flaps (forward + aft) with hinge barrels
        function flapGeo(root, span, tip, chordTip) {
            const sh = new THREE.Shape();
            sh.moveTo(0, 0);
            sh.lineTo(span, root * 0.1);
            sh.lineTo(span, root * 0.1 + chordTip);
            sh.lineTo(0, root);
            sh.closePath();
            const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.06 * s, bevelEnabled: false });
            return geo;
        }
        [-1, 1].forEach(function (sd) {
            const fwd = K.mk(g, flapGeo(0.95 * s, 0.85 * s, 0, 0.5 * s), steelFlap, sd * (R - 0.02), y0 + H - 1.15 * s, -0.03, 0, 0, sd * -0.18);
            fwd.scale.x = sd;
            K.mk(g, new THREE.CylinderGeometry(0.05 * s, 0.05 * s, 0.95 * s, 10), M.dark, sd * (R - 0.02), y0 + H - 0.68 * s, 0);
            const aft = K.mk(g, flapGeo(1.9 * s, 1.4 * s, 0, 1.0 * s), steelFlap, sd * (R - 0.02), y0 + 0.3 * s, -0.03, 0, 0, sd * -0.12);
            aft.scale.x = sd;
            K.mk(g, new THREE.CylinderGeometry(0.07 * s, 0.07 * s, 1.9 * s, 10), M.dark, sd * (R - 0.02), y0 + 1.25 * s, 0);
        });

        const result = {
            group: g,
            elevator: null,
            elevatorMinY: 0,
            elevatorMaxY: 0,
            engineExitY: y0 - 0.85 * s,
            topY: y0 + H + o.nose,
            legH: y0
        };

        if (o.hls) {
            // Crew windows, airlock hatch, elevator rails & platform
            for (let i = 0; i < 7; i++) {
                const a = (i - 3) * 0.13;
                K.box(g, 0.07, 0.1, 0.02, M.amber, R * Math.sin(a) * 1.005, y0 + H * 0.8, R * Math.cos(a) * 1.005, 0, a, 0);
            }
            K.box(g, 0.5, 0.7, 0.04, M.dark, 0, y0 + H * 0.58, R + 0.01);
            K.box(g, 0.44, 0.62, 0.02, M.alu, 0, y0 + H * 0.58, R + 0.035);
            const lo = 0.35;
            const hi = y0 + H * 0.58;
            [-0.34, 0.34].forEach(function (x) {
                K.strut(g, [x, lo - 0.1, R + 0.08], [x, hi + 0.5, R + 0.08], 0.03, M.titanium);
            });
            for (let y = lo; y < hi + 0.4; y += 0.5) {
                K.box(g, 0.7, 0.025, 0.03, M.titanium, 0, y, R + 0.08);
            }
            const elev = new THREE.Group();
            K.box(elev, 0.78, 0.05, 0.5, M.alu, 0, 0, R + 0.3);
            [-0.38, 0.38].forEach(function (x) {
                K.strut(elev, [x, 0, R + 0.52], [x, 0.4, R + 0.52], 0.012, M.titanium);
                K.strut(elev, [x, 0, R + 0.06], [x, 0.4, R + 0.06], 0.012, M.titanium);
            });
            K.strut(elev, [-0.38, 0.4, R + 0.52], [0.38, 0.4, R + 0.52], 0.012, M.titanium);
            K.box(elev, 0.3, 0.2, 0.3, M.kapton, 0.12, 0.13, R + 0.3);
            elev.position.y = lo;
            g.add(elev);
            result.elevator = elev;
            result.elevatorMinY = lo;
            result.elevatorMaxY = hi - 0.35;

            // RCS pods ring + solar band
            for (let i = 0; i < 8; i++) {
                const a = (i / 8) * TAU + 0.2;
                const pod = K.mk(g, new THREE.CylinderGeometry(0.035, 0.05, 0.16, 8), M.dark, R * Math.sin(a), y0 + H * 0.74, R * Math.cos(a));
                pod.quaternion.setFromUnitVectors(K.UPV, new THREE.Vector3(Math.sin(a), 0, Math.cos(a)));
            }
            K.mk(
                g,
                new THREE.CylinderGeometry(R + 0.008, R + 0.008, 0.7, 40, 1, true, 1.0, TAU - 2.0),
                M.solar,
                0, y0 + H * 0.46, 0
            );
        } else {
            K.box(g, 0.34, 0.4, 0.03, M.dark, 0, y0 + H * 0.5, R + 0.01);
            for (let i = 0; i < 6; i++) {
                const a = (i / 6) * TAU;
                const pod = K.mk(g, new THREE.CylinderGeometry(0.03, 0.045, 0.14, 8), M.dark, R * Math.sin(a), y0 + H * 0.82, R * Math.cos(a));
                pod.quaternion.setFromUnitVectors(K.UPV, new THREE.Vector3(Math.sin(a), 0, Math.cos(a)));
            }
        }

        // Raptor engines: 3 sea-level (centre) + 3 vacuum (outer)
        function raptor(x, z, vac) {
            const rE = (vac ? 0.4 : 0.25) * s;
            const hE = (vac ? 0.85 : 0.55) * s;
            K.mk(g, bellGeo(THREE, rE, hE, 0.06 * s), vac ? M.copper : M.engineDark, x, y0 - 0.02, z);
            K.mk(g, new THREE.SphereGeometry(0.13 * s, 12, 8, 0, TAU, 0, Math.PI * 0.5), M.titanium, x, y0 - 0.02, z);
            K.mk(g, new THREE.CylinderGeometry(0.06 * s, 0.07 * s, 0.22 * s, 10), M.dark, x + 0.12 * s, y0 - 0.14 * s, z);
        }
        for (let i = 0; i < 3; i++) {
            const a = (i / 3) * TAU + Math.PI * 0.5;
            raptor(Math.cos(a) * 0.3 * s, Math.sin(a) * 0.3 * s, false);
            const b = (i / 3) * TAU + Math.PI / 6;
            raptor(Math.cos(b) * 0.64 * s, Math.sin(b) * 0.64 * s, true);
        }

        // Landing legs: main strut, brace, piston and foot pad
        for (let i = 0; i < 4; i++) {
            const a = (i / 4) * TAU + Math.PI * 0.25;
            const ca = Math.cos(a);
            const sa = Math.sin(a);
            const top = [ca * R, y0 + 1.5 * s, sa * R];
            const foot = [ca * (R + 1.05 * s), 0.12, sa * (R + 1.05 * s)];
            K.strut(g, top, foot, 0.055 * s, steelFlap);
            K.strut(g, [ca * R, y0 + 0.35 * s, sa * R], [
                top[0] + (foot[0] - top[0]) * 0.55,
                top[1] + (foot[1] - top[1]) * 0.55,
                top[2] + (foot[2] - top[2]) * 0.55
            ], 0.035 * s, M.titanium);
            K.strut(g, [
                top[0] + (foot[0] - top[0]) * 0.4,
                top[1] + (foot[1] - top[1]) * 0.4,
                top[2] + (foot[2] - top[2]) * 0.4
            ], foot, 0.075 * s, M.dark);
            K.box(g, 0.2 * s, 0.3 * s, 0.2 * s, M.dark, ca * R, y0 + 1.5 * s, sa * R, 0, -a, 0);
            K.mk(g, new THREE.CylinderGeometry(0.34 * s, 0.38 * s, 0.09, 18), M.dark, foot[0], 0.05, foot[2]);
        }
        return result;
    }

    /* ==================================================================
     *  Launch / umbilical tower
     * ================================================================== */
    function buildLaunchTower(THREE, m, height, armY, armLen) {
        const K = kit(THREE);
        const g = new THREE.Group();
        const post = m.titanium;
        const brace = m.darkMetal;
        const hw = 0.3;
        [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (c) {
            K.box(g, 0.09, height, 0.09, post, c[0] * hw, height / 2, c[1] * hw);
        });
        const levels = Math.max(3, Math.round(height / 0.9));
        for (let i = 0; i <= levels; i++) {
            const y = (i / levels) * height;
            K.box(g, hw * 2, 0.05, 0.05, brace, 0, y, hw);
            K.box(g, hw * 2, 0.05, 0.05, brace, 0, y, -hw);
            K.box(g, 0.05, 0.05, hw * 2, brace, hw, y, 0);
            K.box(g, 0.05, 0.05, hw * 2, brace, -hw, y, 0);
            if (i < levels) {
                const y2 = ((i + 1) / levels) * height;
                K.strut(g, [-hw, y, hw], [hw, y2, hw], 0.016, brace, 6);
                K.strut(g, [hw, y, -hw], [-hw, y2, -hw], 0.016, brace, 6);
                K.strut(g, [hw, y, hw], [hw, y2, -hw], 0.016, brace, 6);
                K.strut(g, [-hw, y, -hw], [-hw, y2, hw], 0.016, brace, 6);
            }
        }
        K.mk(g, new THREE.CylinderGeometry(0.03, 0.03, 0.6, 6), post, 0, height + 0.3, 0);
        K.mk(g, new THREE.SphereGeometry(0.06, 8, 6), m.amberGlow, 0, height + 0.62, 0);
        // Umbilical arm toward the rocket (-X)
        K.box(g, armLen, 0.14, 0.2, post, -armLen / 2 - hw, armY, 0);
        K.box(g, 0.25, 0.22, 0.26, brace, -armLen - hw, armY, 0);
        K.strut(g, [-hw, armY + 0.5, 0], [-armLen - hw + 0.1, armY + 0.1, 0], 0.014, brace, 6);
        return g;
    }

    /* ==================================================================
     *  Orion capsule + European Service Module (nose toward +X)
     * ================================================================== */
    function buildOrion(THREE, m) {
        const A = getAssets(THREE);
        const K = kit(THREE);
        const M = baseMats(THREE, m, A);
        const g = new THREE.Group();

        // Crew module (frustum), heat shield, docking adapter
        K.mk(g, new THREE.CylinderGeometry(0.2, 0.62, 0.7, 32), M.white, 0.35, 0, 0, 0, 0, -Math.PI * 0.5);
        K.mk(g, new THREE.CylinderGeometry(0.64, 0.6, 0.06, 32), new THREE.MeshStandardMaterial({ color: 0x3b2a22, roughness: 0.9 }), -0.0, 0, 0, 0, 0, -Math.PI * 0.5);
        K.mk(g, new THREE.CylinderGeometry(0.17, 0.2, 0.12, 16), M.titanium, 0.76, 0, 0, 0, 0, -Math.PI * 0.5);
        K.box(g, 0.08, 0.1, 0.12, M.glass, 0.4, 0.28, 0.1, 0, 0, 0);

        // European Service Module
        K.mk(g, new THREE.CylinderGeometry(0.62, 0.62, 0.95, 32), M.kapton, -0.55, 0, 0, 0, 0, Math.PI * 0.5);
        K.mk(g, new THREE.CylinderGeometry(0.64, 0.64, 0.08, 32), M.dark, -0.07, 0, 0, 0, 0, Math.PI * 0.5);
        K.mk(g, new THREE.CylinderGeometry(0.64, 0.64, 0.08, 32), M.dark, -1.02, 0, 0, 0, 0, Math.PI * 0.5);
        for (let i = 0; i < 4; i++) {
            const a = (i / 4) * TAU + Math.PI / 4;
            K.box(g, 0.5, 0.05, 0.28, M.white, -0.55, 0.64 * Math.sin(a), 0.64 * Math.cos(a), -a, 0, 0);
        }
        // Main engine bell
        const pts = [];
        for (let i = 0; i <= 8; i++) {
            const t = i / 8;
            pts.push(new THREE.Vector2(0.07 + 0.3 * Math.pow(t, 0.6), 0.5 * t));
        }
        K.mk(g, new THREE.LatheGeometry(pts, 24), M.engineDark, -1.06, 0, 0, 0, 0, Math.PI * 0.5);

        // Four X-wing solar arrays (3 panels each)
        for (let i = 0; i < 4; i++) {
            const a = (i / 4) * TAU + Math.PI / 4;
            const wing = new THREE.Group();
            wing.position.set(-0.55, 0, 0);
            wing.rotation.x = a;
            for (let k = 0; k < 3; k++) {
                K.box(wing, 0.58, 0.02, 0.62, M.solar, 0, 0.95 + k * 0.66, 0);
            }
            K.strut(wing, [0.0, 0.6, 0], [0.0, 2.6, 0], 0.012, M.alu);
            g.add(wing);
        }
        return { group: g };
    }

    /* ==================================================================
     *  Apollo Command & Service Module (Columbia), nose toward +X
     * ================================================================== */
    function buildApolloCSM(THREE, m) {
        const A = getAssets(THREE);
        const K = kit(THREE);
        const M = baseMats(THREE, m, A);
        const g = new THREE.Group();
        const SR = 0.76;
        const SL = 2.15;

        K.mk(g, new THREE.CylinderGeometry(SR, SR, SL, 40), M.white, 0, 0, 0, 0, 0, Math.PI * 0.5);
        // Radiator panels
        for (let k = 0; k < 4; k++) {
            K.mk(
                g,
                new THREE.CylinderGeometry(SR + 0.012, SR + 0.012, 1.3, 20, 1, true, (k * Math.PI) / 2 - 0.375, 0.75),
                M.alu,
                -0.3, 0, 0, 0, 0, Math.PI * 0.5
            );
        }
        // Gold lower bay band and structural rings
        K.mk(g, new THREE.CylinderGeometry(SR + 0.01, SR + 0.01, 0.4, 40), M.kapton, -0.85, 0, 0, 0, 0, Math.PI * 0.5);
        [0.5, -0.1].forEach(function (x) {
            K.mk(g, new THREE.CylinderGeometry(SR + 0.02, SR + 0.02, 0.05, 40), M.dark, x, 0, 0, 0, 0, Math.PI * 0.5);
        });

        // Four RCS quads at the diagonals
        for (let k = 0; k < 4; k++) {
            const th = (k * Math.PI) / 2 + Math.PI / 4;
            const quad = new THREE.Group();
            quad.position.set(0.25, SR * Math.sin(th), SR * Math.cos(th));
            quad.rotation.x = -th;
            K.box(quad, 0.36, 0.22, 0.1, M.alu, 0, 0, 0.05);
            [[-0.12, -0.07], [0.12, -0.07], [-0.12, 0.07], [0.12, 0.07]].forEach(function (p) {
                K.mk(quad, new THREE.CylinderGeometry(0.02, 0.04, 0.1, 8), M.dark, p[0], p[1], 0.13, Math.PI * 0.5);
            });
            g.add(quad);
        }

        // SPS engine bell
        const pts = [];
        for (let i = 0; i <= 10; i++) {
            const t = i / 10;
            pts.push(new THREE.Vector2(0.12 + 0.38 * Math.pow(t, 0.6), 0.95 * t));
        }
        K.mk(g, new THREE.LatheGeometry(pts, 28), M.engineDark, -SL / 2, 0, 0, 0, 0, Math.PI * 0.5);
        K.mk(g, new THREE.CylinderGeometry(0.2, 0.28, 0.14, 20), M.dark, -SL / 2 - 0.05, 0, 0, 0, 0, Math.PI * 0.5);

        // High-gain antenna boom with four-dish cluster
        K.strut(g, [-0.9, SR - 0.04, 0], [-0.9, SR + 0.55, 0], 0.025, M.alu);
        [[-0.12, 0.12], [0.12, 0.12], [-0.12, -0.12], [0.12, -0.12]].forEach(function (p) {
            K.mk(g, dishGeo(THREE, 0.15, 0.1), M.dishWhite, -0.9 + 0.0, SR + 0.7 + p[0], p[1] * 1.4, 0, 0, Math.PI * 0.5);
        });

        // Command module: conical shell, heat shield, windows, docking probe
        const cm = new THREE.Group();
        cm.position.set(SL / 2 + 0.55, 0, 0);
        g.add(cm);
        K.mk(cm, new THREE.CylinderGeometry(0.2, SR, 1.1, 40), M.white, 0, 0, 0, 0, 0, -Math.PI * 0.5);
        K.mk(cm, new THREE.CylinderGeometry(SR + 0.02, SR, 0.1, 40), new THREE.MeshStandardMaterial({ color: 0x4a3a30, roughness: 0.9 }), -0.55, 0, 0, 0, 0, -Math.PI * 0.5);
        [[0.0, 0.0], [0.7, 0.9], [-0.7, 0.9], [0.5, -2.2], [-0.5, -2.2]].forEach(function (w) {
            // radial window boxes around the cone
            const th = w[0] === 0.0 ? 0 : (w[1] > 0 ? Math.PI * 0.5 * Math.sign(w[0]) : Math.PI + 0.5 * Math.sign(w[0]));
            const rr = 0.46;
            K.box(cm, 0.12, 0.09, 0.02, M.glass, 0.12, rr * Math.sin(th), rr * Math.cos(th), -th, 0, 0);
        });
        K.mk(cm, new THREE.CylinderGeometry(0.2, 0.2, 0.12, 20), M.titanium, 0.58, 0, 0, 0, 0, -Math.PI * 0.5);
        K.strut(cm, [0.62, 0, 0], [1.05, 0, 0], 0.03, M.alu);
        K.mk(cm, new THREE.ConeGeometry(0.12, 0.12, 14, 1, true), M.alu, 1.07, 0, 0, 0, 0, -Math.PI * 0.5);
        [0, 1, 2].forEach(function (i) {
            const a = (i / 3) * TAU;
            K.strut(cm, [0.62, 0, 0], [0.98, 0.1 * Math.sin(a), 0.1 * Math.cos(a)], 0.012, M.alu, 6);
        });
        // Gold umbilical strip along the service module
        K.box(g, 1.7, 0.03, 0.09, M.kapton, 0.25, SR + 0.02, 0.0);

        return { group: g };
    }

    global.LunarApp.VehicleModels = {
        buildApolloLRV: buildApolloLRV,
        buildLunokhod: buildLunokhod,
        buildPressurizedLTV: buildPressurizedLTV,
        buildStarshipVehicle: buildStarshipVehicle,
        buildLaunchTower: buildLaunchTower,
        buildOrion: buildOrion,
        buildApolloCSM: buildApolloCSM
    };
})(window);
