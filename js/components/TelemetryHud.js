/**
 * SELENE 2070 — TelemetryHud Component (Pro-Tool Dark-First)
 * Docked 48px topbar with hairline dividers, tabular-nums telemetry,
 * subtle 6px phase indicator dot (v-if/v-else-if/v-else), and matte dark controls.
 */
(function (global) {
    'use strict';

    global.LunarApp = global.LunarApp || {};

    global.LunarApp.TelemetryHud = {
        name: 'TelemetryHud',
        props: {
            formattedYear: {
                type: [Number, String],
                required: true
            },
            currentEra: {
                type: Object,
                required: true
            },
            metrics: {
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
            logCount: {
                type: Number,
                default: 0
            }
        },
        emits: ['toggle-dossier', 'toggle-cinema', 'open-log'],
        data() {
            return {
                mobileStatsExpanded: false
            };
        },
        computed: {
            formattedPower() {
                const mw = this.metrics.powerMW;
                if (mw < 0.05) return Math.round(mw * 1000) + ' kW';
                if (mw < 10) return mw.toFixed(2) + ' MW';
                if (mw < 1000) return Math.round(mw) + ' MW';
                return (mw / 1000).toFixed(2) + ' GW';
            },
            formattedOutput() {
                const tons = this.metrics.outputTons;
                if (tons <= 0.1) return '0 t/yr';
                if (tons < 10) return tons.toFixed(1) + ' t/yr';
                return Math.round(tons).toLocaleString('en-US') + ' t/yr';
            }
        },
        template: `
            <header class="telemetry-hud" :class="{ 'hud-cinema': cinemaMode }">
                <div class="hud-brand-group">
                    <div class="hud-brand-mark" aria-hidden="true">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>
                        </svg>
                    </div>
                    <span class="hud-year">{{ formattedYear }}</span>

                    <span v-if="currentEra.phase === 'historical'" class="phase-indicator">
                        <span class="phase-dot dot-muted" aria-hidden="true"></span>
                        <span class="phase-text">{{ currentEra.phaseLabel }}</span>
                    </span>
                    <span v-else-if="currentEra.phase === 'active'" class="phase-indicator">
                        <span class="phase-dot dot-accent" aria-hidden="true"></span>
                        <span class="phase-text">{{ currentEra.phaseLabel }}</span>
                    </span>
                    <span v-else-if="currentEra.phase === 'roadmap' || currentEra.phase === 'expansion'" class="phase-indicator">
                        <span class="phase-dot dot-emerald" aria-hidden="true"></span>
                        <span class="phase-text">{{ currentEra.phaseLabel }}</span>
                    </span>
                    <span v-else class="phase-indicator">
                        <span class="phase-dot dot-accent" aria-hidden="true"></span>
                        <span class="phase-text">{{ currentEra.phaseLabel }}</span>
                    </span>
                </div>

                <div class="hud-metrics" :class="{ 'mobile-open': mobileStatsExpanded }">
                    <div class="metric-cell">
                        <span class="metric-label">Crew</span>
                        <span class="metric-value">{{ metrics.crew.toLocaleString('en-US') }}</span>
                    </div>
                    <div class="metric-cell">
                        <span class="metric-label">Power</span>
                        <span class="metric-value">{{ formattedPower }}</span>
                    </div>
                    <div class="metric-cell">
                        <span class="metric-label">Assets</span>
                        <span class="metric-value">{{ metrics.assets.toLocaleString('en-US') }}</span>
                    </div>
                    <div class="metric-cell">
                        <span class="metric-label">ISRU</span>
                        <span class="metric-value">{{ formattedOutput }}</span>
                    </div>
                    <div class="metric-cell metric-progress-cell">
                        <span class="metric-label">Index</span>
                        <div class="metric-index-wrap">
                            <div class="metric-progress-track">
                                <div class="metric-progress-fill" :style="{ width: metrics.index + '%' }"></div>
                            </div>
                            <span class="metric-value">{{ metrics.index }}%</span>
                        </div>
                    </div>
                </div>

                <div class="hud-actions">
                    <button
                        type="button"
                        class="tool-btn mobile-stats-toggle"
                        :class="{ 'is-active': mobileStatsExpanded }"
                        @click="mobileStatsExpanded = !mobileStatsExpanded"
                        :aria-expanded="mobileStatsExpanded"
                        title="Toggle Telemetry Strip"
                    >
                        <span>Stats</span>
                    </button>

                    <button
                        type="button"
                        class="tool-btn"
                        @click="$emit('open-log')"
                        title="Open Lunar Archive & 2070 Vision Log"
                    >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                            <polyline points="14 2 14 8 20 8"/>
                            <line x1="16" y1="13" x2="8" y2="13"/>
                            <line x1="16" y1="17" x2="8" y2="17"/>
                        </svg>
                        <span>Log</span>
                        <span class="tool-count">{{ logCount }}</span>
                    </button>

                    <button
                        type="button"
                        class="tool-btn"
                        :class="{ 'is-active': isDossierOpen }"
                        @click="$emit('toggle-dossier')"
                        :aria-pressed="isDossierOpen"
                        title="Toggle Era Dossier Panel"
                    >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <rect width="18" height="18" x="3" y="3" rx="2"/>
                            <path d="M15 3v18"/>
                        </svg>
                        <span class="btn-label-hide-xs">Dossier</span>
                    </button>

                    <button
                        type="button"
                        class="tool-btn"
                        :class="{ 'is-active': cinemaMode }"
                        @click="$emit('toggle-cinema')"
                        :title="cinemaMode ? 'Show Interface Panels' : 'Focus Viewport (Hide Panels)'"
                        :aria-label="cinemaMode ? 'Show Interface Panels' : 'Focus Viewport'"
                    >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/>
                        </svg>
                        <span class="btn-label-hide-xs">{{ cinemaMode ? 'UI' : 'Focus' }}</span>
                    </button>
                </div>
            </header>
        `
    };
})(window);
