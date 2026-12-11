/**
 * SELENE 2070 — Root Vue 3 Application (Options API)
 * Orchestrates smooth era transitions, 3D site zoom-in & diorama state,
 * playback tour loop, keyboard shortcuts, and localStorage Mission Log persistence.
 */
(function (global) {
    'use strict';

    const STORAGE_KEY = 'selene2070_mission_logs_v1';
    const { ERAS, INITIAL_LOGS } = global.LunarApp;

    function clamp(v, min, max) {
        return v < min ? min : v > max ? max : v;
    }

    function lerp(a, b, t) {
        return a + (b - a) * t;
    }

    const app = Vue.createApp({
        data() {
            return {
                eras: ERAS,
                displayProgress: 0,
                targetProgress: 0,
                lastEraIndex: 0,
                transitionDirection: 'forward',

                isPlaying: false,
                playSpeed: 1,
                isDossierOpen: global.innerWidth >= 900,
                cinemaMode: false,
                isLogOpen: false,

                selectedHotspot: null,
                autoOrbitSite: true,
                siteCameraResetTick: 0,
                reducedMotion: false,

                missionLogs: [],
                lastDeletedLog: null,
                _rafId: null,
                _lastTs: 0,
                _keyHandler: null
            };
        },
        computed: {
            maxIndex() {
                return this.eras.length - 1;
            },
            currentEraIndex() {
                return clamp(Math.round(this.displayProgress), 0, this.maxIndex);
            },
            currentEra() {
                return this.eras[this.currentEraIndex];
            },
            interpolatedYear() {
                const p = clamp(this.displayProgress, 0, this.maxIndex);
                const i0 = Math.floor(p);
                const i1 = Math.min(this.maxIndex, i0 + 1);
                const frac = p - i0;
                return Math.round(lerp(this.eras[i0].year, this.eras[i1].year, frac));
            },
            interpolatedMetrics() {
                const p = clamp(this.displayProgress, 0, this.maxIndex);
                const i0 = Math.floor(p);
                const i1 = Math.min(this.maxIndex, i0 + 1);
                const t = p - i0;
                const m0 = this.eras[i0].metrics;
                const m1 = this.eras[i1].metrics;

                return {
                    crew: Math.round(lerp(m0.crew, m1.crew, t)),
                    powerMW: lerp(m0.powerMW, m1.powerMW, t),
                    assets: Math.round(lerp(m0.assets, m1.assets, t)),
                    outputTons: lerp(m0.outputTons, m1.outputTons, t),
                    index: Math.round(lerp(m0.index, m1.index, t))
                };
            }
        },
        watch: {
            currentEraIndex(newIdx, oldIdx) {
                if (newIdx !== oldIdx) {
                    this.transitionDirection = newIdx >= oldIdx ? 'forward' : 'backward';
                    this.selectedHotspot = null;
                    this.lastEraIndex = newIdx;
                }
            }
        },
        methods: {
            yearToProgress(year) {
                if (year <= this.eras[0].year) return 0;
                if (year >= this.eras[this.maxIndex].year) return this.maxIndex;
                for (let i = 0; i < this.maxIndex; i++) {
                    const y0 = this.eras[i].year;
                    const y1 = this.eras[i + 1].year;
                    if (year >= y0 && year <= y1) {
                        return i + (year - y0) / Math.max(1, y1 - y0);
                    }
                }
                return 0;
            },
            handleScrub(newProgress) {
                this.isPlaying = false;
                this.selectedHotspot = null;
                const clamped = clamp(newProgress, 0, this.maxIndex);
                this.transitionDirection = clamped >= this.displayProgress ? 'forward' : 'backward';
                this.targetProgress = clamped;
                this.displayProgress = clamped;
            },
            selectEra(idx) {
                this.isPlaying = false;
                this.selectedHotspot = null;
                const clamped = clamp(idx, 0, this.maxIndex);
                this.transitionDirection = clamped >= this.displayProgress ? 'forward' : 'backward';
                this.targetProgress = clamped;
                if (this.reducedMotion) {
                    this.displayProgress = clamped;
                }
            },
            stepEra(delta) {
                const nextIdx = clamp(this.currentEraIndex + delta, 0, this.maxIndex);
                this.selectEra(nextIdx);
            },
            togglePlay() {
                if (this.isPlaying) {
                    this.isPlaying = false;
                    return;
                }
                this.selectedHotspot = null;
                if (this.displayProgress >= this.maxIndex - 0.02) {
                    this.displayProgress = 0;
                    this.targetProgress = 0;
                }
                this.isPlaying = true;
            },
            cycleSpeed() {
                this.playSpeed = this.playSpeed === 1 ? 2 : 1;
            },
            toggleDossier() {
                this.isDossierOpen = !this.isDossierOpen;
            },
            toggleCinema() {
                this.cinemaMode = !this.cinemaMode;
            },
            selectHotspot(hotspot) {
                this.isPlaying = false;
                this.selectedHotspot = hotspot;
                if (!this.isDossierOpen && global.innerWidth >= 900) {
                    this.isDossierOpen = true;
                }
            },
            clearHotspot() {
                this.selectedHotspot = null;
            },
            toggleAutoOrbit() {
                this.autoOrbitSite = !this.autoOrbitSite;
            },
            resetSiteCamera() {
                this.siteCameraResetTick += 1;
            },
            addLogEntry(entry) {
                this.missionLogs.unshift(entry);
                this.lastDeletedLog = null;
                this.saveLogs();
            },
            deleteLogEntry(id) {
                const found = this.missionLogs.find((item) => item.id === id);
                if (found) {
                    this.lastDeletedLog = found;
                    this.missionLogs = this.missionLogs.filter((item) => item.id !== id);
                    this.saveLogs();
                }
            },
            restoreLogEntry() {
                if (!this.lastDeletedLog) return;
                this.missionLogs.unshift(this.lastDeletedLog);
                this.lastDeletedLog = null;
                this.saveLogs();
            },
            jumpToYear(year) {
                this.isLogOpen = false;
                this.isPlaying = false;
                this.selectedHotspot = null;
                const p = this.yearToProgress(year);
                this.transitionDirection = p >= this.displayProgress ? 'forward' : 'backward';
                this.targetProgress = p;
                if (this.reducedMotion) {
                    this.displayProgress = p;
                }
            },
            loadLogs() {
                try {
                    const raw = global.localStorage.getItem(STORAGE_KEY);
                    if (raw) {
                        const parsed = JSON.parse(raw);
                        if (Array.isArray(parsed) && parsed.length > 0) {
                            this.missionLogs = parsed;
                            return;
                        }
                    }
                } catch (_) {}
                this.missionLogs = INITIAL_LOGS.slice();
            },
            saveLogs() {
                try {
                    global.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.missionLogs));
                } catch (_) {}
            },
            startAnimationLoop() {
                const tick = (ts) => {
                    const dt = this._lastTs ? Math.min(0.05, (ts - this._lastTs) / 1000) : 0.016;
                    this._lastTs = ts;

                    if (this.isPlaying) {
                        const rate = 0.24 * this.playSpeed;
                        const next = this.displayProgress + rate * dt;
                        if (next >= this.maxIndex) {
                            this.displayProgress = this.maxIndex;
                            this.targetProgress = this.maxIndex;
                            this.isPlaying = false;
                        } else {
                            this.displayProgress = next;
                            this.targetProgress = next;
                        }
                    } else {
                        const diff = this.targetProgress - this.displayProgress;
                        if (Math.abs(diff) > 0.0008) {
                            const ease = 1 - Math.exp(-5.8 * dt);
                            this.displayProgress += diff * ease;
                        } else if (diff !== 0) {
                            this.displayProgress = this.targetProgress;
                        }
                    }

                    this._rafId = global.requestAnimationFrame(tick);
                };
                this._rafId = global.requestAnimationFrame(tick);
            }
        },
        mounted() {
            this.loadLogs();

            if (global.matchMedia) {
                const mq = global.matchMedia('(prefers-reduced-motion: reduce)');
                this.reducedMotion = !!mq.matches;
            }

            this._keyHandler = (e) => {
                const tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : '';
                if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

                if (e.key === 'ArrowRight') {
                    e.preventDefault();
                    this.stepEra(1);
                } else if (e.key === 'ArrowLeft') {
                    e.preventDefault();
                    this.stepEra(-1);
                } else if (e.key === ' ') {
                    e.preventDefault();
                    this.togglePlay();
                } else if (e.key === 'Escape') {
                    if (this.isLogOpen) this.isLogOpen = false;
                    else if (this.selectedHotspot) this.selectedHotspot = null;
                }
            };
            global.addEventListener('keydown', this._keyHandler);

            this.startAnimationLoop();
        },
        beforeUnmount() {
            if (this._rafId) {
                global.cancelAnimationFrame(this._rafId);
            }
            if (this._keyHandler) {
                global.removeEventListener('keydown', this._keyHandler);
            }
        }
    });

    // Register modular components (Vue Mastery Lesson 9: Components & Props)
    app.component('telemetry-hud', global.LunarApp.TelemetryHud);
    app.component('lunar-stage', global.LunarApp.LunarStage);
    app.component('era-dossier', global.LunarApp.EraDossier);
    app.component('timeline-scrubber', global.LunarApp.TimelineScrubber);
    app.component('mission-log-modal', global.LunarApp.MissionLogModal);

    app.mount('#app');
})(window);
