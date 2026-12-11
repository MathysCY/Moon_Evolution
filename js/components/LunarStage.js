/**
 * SELENE 2070 — LunarStage Component
 * Hosts the procedural 3D Moon canvas + layered Three.js WebGL 3D lunar site
 * diorama canvas, crisp hotspot pins, and 3D camera controls when inspecting a site.
 *
 * Note: _engine and _diorama are stored directly on the instance (not in data())
 * so Vue 3 never wraps Three.js Object3D/Matrix4 instances in reactive Proxies.
 */
(function (global) {
    'use strict';

    global.LunarApp = global.LunarApp || {};

    function clamp(v, min, max) {
        return v < min ? min : v > max ? max : v;
    }

    function smoothstep(edge0, edge1, x) {
        const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
        return t * t * (3 - 2 * t);
    }

    function unwrapRaw(obj) {
        if (!obj) return null;
        return global.Vue && typeof global.Vue.toRaw === 'function' ? global.Vue.toRaw(obj) : obj;
    }

    global.LunarApp.LunarStage = {
        name: 'LunarStage',
        props: {
            eras: {
                type: Array,
                required: true
            },
            progress: {
                type: Number,
                required: true
            },
            currentEra: {
                type: Object,
                required: true
            },
            isDossierOpen: {
                type: Boolean,
                required: true
            },
            cinemaMode: {
                type: Boolean,
                required: true
            },
            selectedHotspot: {
                type: Object,
                default: null
            },
            autoOrbitSite: {
                type: Boolean,
                default: true
            },
            siteCameraResetTick: {
                type: Number,
                default: 0
            },
            reducedMotion: {
                type: Boolean,
                default: false
            }
        },
        emits: ['select-hotspot', 'clear-hotspot', 'toggle-auto-orbit', 'reset-site-camera'],
        data() {
            return {
                projectedHotspots: [],
                focusZoom: 0,
                dioramaDragging: false,
                lastDioramaPtr: { x: 0, y: 0 }
            };
        },
        computed: {
            chapterNumber() {
                const n = this.currentEra.index + 1;
                return n < 10 ? '0' + n : String(n);
            },
            totalChapters() {
                const n = this.eras.length;
                return n < 10 ? '0' + n : String(n);
            },
            selectedHotspotId() {
                return this.selectedHotspot ? this.selectedHotspot.id : null;
            },
            dioramaOpacity() {
                return smoothstep(0.32, 0.88, this.focusZoom);
            }
        },
        watch: {
            progress(val) {
                if (this._engine) {
                    this._engine.setState({ progress: val });
                }
            },
            isDossierOpen(val) {
                if (this._engine) {
                    this._engine.setState({ isDossierOpen: val });
                }
                this.syncDioramaSize();
            },
            reducedMotion(val) {
                if (this._engine) {
                    this._engine.setState({ reducedMotion: val });
                }
                if (this._diorama) {
                    this._diorama.reducedMotion = val;
                }
            },
            selectedHotspot(val) {
                const raw = unwrapRaw(val);
                if (this._engine) {
                    this._engine.setState({
                        selectedHotspotId: raw ? raw.id : null,
                        focusedHotspot: raw
                    });
                }
                if (this._diorama && raw) {
                    this._diorama.setHotspot(raw);
                    this.syncDioramaSize();
                }
            },
            autoOrbitSite(val) {
                if (this._diorama) {
                    this._diorama.setAutoOrbit(val);
                }
            },
            siteCameraResetTick() {
                if (this._diorama) {
                    this._diorama.resetCamera();
                }
            }
        },
        methods: {
            syncDioramaSize() {
                if (!this._diorama || !this.$refs.stageEl) return;
                const rect = this.$refs.stageEl.getBoundingClientRect();
                this._diorama.resize(rect.width, rect.height, this.isDossierOpen);
            },
            onDioramaPointerDown(e) {
                if (e.button !== undefined && e.button !== 0) return;
                this.dioramaDragging = true;
                this.lastDioramaPtr = { x: e.clientX, y: e.clientY };
                if (this.$refs.dioramaCanvas && this.$refs.dioramaCanvas.setPointerCapture) {
                    try {
                        this.$refs.dioramaCanvas.setPointerCapture(e.pointerId);
                    } catch (_) {}
                }
            },
            onDioramaPointerMove(e) {
                if (!this.dioramaDragging || !this._diorama) return;
                const dx = e.clientX - this.lastDioramaPtr.x;
                const dy = e.clientY - this.lastDioramaPtr.y;
                this.lastDioramaPtr = { x: e.clientX, y: e.clientY };
                this._diorama.drag(dx, dy);
            },
            onDioramaPointerUp(e) {
                if (this.dioramaDragging) {
                    this.dioramaDragging = false;
                    if (this.$refs.dioramaCanvas && this.$refs.dioramaCanvas.releasePointerCapture) {
                        try {
                            this.$refs.dioramaCanvas.releasePointerCapture(e.pointerId);
                        } catch (_) {}
                    }
                }
            },
            onDioramaWheel(e) {
                if (this._diorama && this.focusZoom > 0.55) {
                    e.preventDefault();
                    this._diorama.wheelZoom(e.deltaY);
                }
            },
            onDioramaDblClick() {
                if (this._diorama) {
                    this._diorama.resetCamera();
                }
            }
        },
        mounted() {
            const Engine = global.LunarApp.LunarEngine;
            const Diorama = global.LunarApp.SiteDiorama3D;
            if (!Engine || !this.$refs.lunarCanvas) return;

            this._diorama = null;
            this._engine = null;
            this._resizeObserver = null;
            this._resizeHandler = null;

            if (Diorama && this.$refs.dioramaCanvas) {
                this._diorama = new Diorama();
                this._diorama.mount(this.$refs.dioramaCanvas);
                this._diorama.setAutoOrbit(this.autoOrbitSite);
                this._diorama.reducedMotion = this.reducedMotion;
                this.syncDioramaSize();
            }

            const rawEras = unwrapRaw(this.eras);
            const rawHotspot = unwrapRaw(this.selectedHotspot);

            this._engine = new Engine(this.$refs.lunarCanvas, rawEras, {
                onHotspotsUpdate: (pins) => {
                    this.projectedHotspots = pins;
                },
                onFocusZoomChange: (fz, dt) => {
                    this.focusZoom = fz;
                    if (this._diorama) {
                        this._diorama.setFocusProgress(fz);
                        this._diorama.renderFrame(dt);
                    }
                }
            });

            this._engine.setState({
                progress: this.progress,
                isDossierOpen: this.isDossierOpen,
                reducedMotion: this.reducedMotion,
                selectedHotspotId: this.selectedHotspotId,
                focusedHotspot: rawHotspot
            });

            this._resizeHandler = () => {
                if (this._engine) this._engine.resize();
                this.syncDioramaSize();
            };
            global.addEventListener('resize', this._resizeHandler);
            if (typeof global.ResizeObserver === 'function' && this.$refs.stageEl) {
                this._resizeObserver = new global.ResizeObserver(() => {
                    if (this._engine) this._engine.resize();
                    this.syncDioramaSize();
                });
                this._resizeObserver.observe(this.$refs.stageEl);
            }
        },
        beforeUnmount() {
            if (this._resizeObserver) {
                this._resizeObserver.disconnect();
                this._resizeObserver = null;
            }
            if (this._resizeHandler) {
                global.removeEventListener('resize', this._resizeHandler);
                this._resizeHandler = null;
            }
            if (this._engine) {
                this._engine.destroy();
                this._engine = null;
            }
            if (this._diorama) {
                this._diorama.destroy();
                this._diorama = null;
            }
        },
        template: `
            <section
                ref="stageEl"
                class="lunar-stage"
                :class="{ 'dossier-open': isDossierOpen }"
                aria-label="Interactive 3D Lunar Viewport"
            >
                <canvas ref="lunarCanvas" class="lunar-canvas"></canvas>

                <!-- Layered WebGL Three.js 3D Lunar Site Environment -->
                <canvas
                    ref="dioramaCanvas"
                    class="diorama-canvas"
                    :style="{
                        opacity: dioramaOpacity,
                        pointerEvents: focusZoom > 0.55 ? 'auto' : 'none'
                    }"
                    @pointerdown="onDioramaPointerDown"
                    @pointermove="onDioramaPointerMove"
                    @pointerup="onDioramaPointerUp"
                    @pointercancel="onDioramaPointerUp"
                    @wheel="onDioramaWheel"
                    @dblclick="onDioramaDblClick"
                ></canvas>

                <!-- Orbit Mode: Era Chapter Watermark -->
                <div class="stage-watermark" v-show="!cinemaMode && !selectedHotspot">
                    <Transition name="era-watermark" mode="out-in">
                        <div :key="currentEra.id" class="watermark-inner">
                            <div class="watermark-index">
                                CHAPTER {{ chapterNumber }} / {{ totalChapters }} • {{ currentEra.yearLabel }}
                            </div>
                            <h1 class="watermark-title">{{ currentEra.title }}</h1>
                            <p class="watermark-caption">{{ currentEra.transitionNote }}</p>
                        </div>
                    </Transition>
                </div>

                <!-- 3D Site View Mode: Top Return Toolbar + Bottom Orbit Controls -->
                <div v-if="selectedHotspot" class="site-view-bar">
                    <button
                        type="button"
                        class="tool-btn tool-btn-primary-outline"
                        @click="$emit('clear-hotspot')"
                    >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <polyline points="15 18 9 12 15 6"/>
                        </svg>
                        <span>Return to Orbit</span>
                        <kbd class="kbd-chip">Esc</kbd>
                    </button>
                    <div class="site-view-meta">
                        <span class="site-view-badge">3D SITE VIEW</span>
                        <span class="site-view-name">{{ selectedHotspot.label }}</span>
                    </div>
                </div>

                <div v-if="selectedHotspot && !cinemaMode" class="site-3d-controls">
                    <button
                        type="button"
                        class="tool-btn"
                        :class="{ 'is-active': autoOrbitSite }"
                        @click="$emit('toggle-auto-orbit')"
                        :aria-pressed="autoOrbitSite"
                    >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/>
                            <path d="M21 3v5h-5"/>
                        </svg>
                        <span>Auto-Orbit: {{ autoOrbitSite ? 'On' : 'Off' }}</span>
                    </button>
                    <button
                        type="button"
                        class="tool-btn"
                        @click="$emit('reset-site-camera')"
                    >
                        <span>Reset Camera</span>
                    </button>
                    <span class="site-3d-hint">Drag to orbit 360° • Scroll to zoom</span>
                </div>

                <!-- 3D-Projected Interactive Lunar Hotspot Markers -->
                <div class="hotspot-layer" v-show="!cinemaMode" aria-label="Lunar Surface and Orbital Sites">
                    <button
                        v-for="pin in projectedHotspots"
                        :key="pin.id"
                        v-show="pin.visible"
                        type="button"
                        class="hotspot-pin"
                        :class="{
                            'is-selected': selectedHotspotId === pin.id,
                            'is-orbital': pin.isOrbital,
                            'is-flip-left': pin.flipLeft
                        }"
                        :style="{
                            left: pin.xPct + '%',
                            top: pin.yPct + '%'
                        }"
                        :aria-label="'Inspect 3D view of ' + pin.label"
                        @click.stop="$emit('select-hotspot', pin.hotspot)"
                    >
                        <span class="pin-reticle"></span>
                        <span class="pin-tag">
                            <span class="pin-title">{{ pin.label }}</span>
                            <span class="pin-sub">{{ pin.subtitle }}</span>
                        </span>
                    </button>
                </div>

                <div class="stage-hint" v-show="!cinemaMode && !selectedHotspot">
                    Drag Moon to pan • Click any site marker to zoom into 3D view
                </div>
            </section>
        `
    };
})(window);
