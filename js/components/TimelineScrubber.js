/**
 * SELENE 2070 — TimelineScrubber Component (Docked Pro-Tool Bottom Console)
 * Left-to-right 1969 -> 2070 date cursor with matte charcoal playback controls,
 * consistent 14px SVG icons, keyboard hints, single technical accent trail, and crisp tick stops.
 */
(function (global) {
    'use strict';

    global.LunarApp = global.LunarApp || {};

    global.LunarApp.TimelineScrubber = {
        name: 'TimelineScrubber',
        props: {
            eras: {
                type: Array,
                required: true
            },
            progress: {
                type: Number,
                required: true
            },
            formattedYear: {
                type: [Number, String],
                required: true
            },
            currentEra: {
                type: Object,
                required: true
            },
            isPlaying: {
                type: Boolean,
                required: true
            },
            playSpeed: {
                type: Number,
                default: 1
            },
            cinemaMode: {
                type: Boolean,
                required: true
            }
        },
        emits: ['scrub', 'select-era', 'step-era', 'toggle-play', 'cycle-speed'],
        data() {
            return {
                isDragging: false,
                hoverPercent: null,
                hoverInfo: null
            };
        },
        computed: {
            maxIndex() {
                return Math.max(1, this.eras.length - 1);
            },
            cursorPercent() {
                return Math.max(0, Math.min(100, (this.progress / this.maxIndex) * 100));
            }
        },
        methods: {
            pointerEventToProgress(e) {
                const track = this.$refs.trackEl;
                if (!track) return 0;
                const rect = track.getBoundingClientRect();
                const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
                return ratio * this.maxIndex;
            },
            onTrackPointerDown(e) {
                if (e.button !== undefined && e.button !== 0) return;
                this.isDragging = true;
                if (this.$refs.trackEl && this.$refs.trackEl.setPointerCapture) {
                    try {
                        this.$refs.trackEl.setPointerCapture(e.pointerId);
                    } catch (_) {}
                }
                const nextProgress = this.pointerEventToProgress(e);
                this.$emit('scrub', nextProgress);
            },
            onTrackPointerMove(e) {
                const p = this.pointerEventToProgress(e);
                const pct = (p / this.maxIndex) * 100;
                this.hoverPercent = pct;

                const idx = Math.floor(p);
                const nextIdx = Math.min(this.maxIndex, idx + 1);
                const frac = p - idx;
                const yr = Math.round(
                    this.eras[idx].year + (this.eras[nextIdx].year - this.eras[idx].year) * frac
                );
                const nearest = this.eras[Math.round(p)];
                this.hoverInfo = {
                    year: yr,
                    title: nearest ? nearest.shortTitle : ''
                };

                if (this.isDragging) {
                    this.$emit('scrub', p);
                }
            },
            onTrackPointerUp(e) {
                if (this.isDragging) {
                    this.isDragging = false;
                    if (this.$refs.trackEl && this.$refs.trackEl.releasePointerCapture) {
                        try {
                            this.$refs.trackEl.releasePointerCapture(e.pointerId);
                        } catch (_) {}
                    }
                }
            },
            onTrackLeave() {
                this.hoverPercent = null;
                this.hoverInfo = null;
            },
            onRangeInput(e) {
                this.$emit('scrub', parseFloat(e.target.value));
            }
        },
        template: `
            <nav
                class="timeline-dock"
                :class="{ 'dock-cinema': cinemaMode }"
                aria-label="Lunar Industrialization Timeline Cursor 1969 to 2070"
            >
                <div class="timeline-controls-row">
                    <div class="playback-group">
                        <button
                            type="button"
                            class="tool-btn"
                            :disabled="currentEra.index <= 0"
                            @click="$emit('step-era', -1)"
                            aria-label="Previous Era"
                            title="Previous Era (Left Arrow)"
                        >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                <polyline points="15 18 9 12 15 6"/>
                            </svg>
                            <span>Prev</span>
                        </button>

                        <button
                            type="button"
                            class="tool-btn tool-btn-play"
                            :class="{ 'is-playing': isPlaying }"
                            @click="$emit('toggle-play')"
                            :aria-pressed="isPlaying"
                            title="Play / Pause Tour (Space)"
                        >
                            <svg v-if="!isPlaying" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                <polygon points="6 3 20 12 6 21 6 3"/>
                            </svg>
                            <svg v-else width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                <rect x="6" y="4" width="4" height="16"/>
                                <rect x="14" y="4" width="4" height="16"/>
                            </svg>
                            <span>{{ isPlaying ? 'Pause' : 'Play Tour' }}</span>
                            <kbd class="kbd-chip kbd-hide-sm">Space</kbd>
                        </button>

                        <button
                            type="button"
                            class="tool-btn"
                            :disabled="currentEra.index >= maxIndex"
                            @click="$emit('step-era', 1)"
                            aria-label="Next Era"
                            title="Next Era (Right Arrow)"
                        >
                            <span>Next</span>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                <polyline points="9 18 15 12 9 6"/>
                            </svg>
                        </button>

                        <button
                            type="button"
                            class="tool-btn tool-btn-mono"
                            @click="$emit('cycle-speed')"
                            title="Cycle Playback Speed"
                        >
                            {{ playSpeed }}x
                        </button>
                    </div>

                    <div class="era-readout-group">
                        <span class="era-readout-title">{{ currentEra.shortTitle }}</span>
                        <span class="hud-sep" aria-hidden="true">•</span>
                        <span class="era-readout-year">{{ formattedYear }}</span>
                        <kbd class="kbd-chip kbd-hide-sm">&larr;/&rarr;</kbd>
                    </div>
                </div>

                <div class="scrubber-shell">
                    <div
                        ref="trackEl"
                        class="scrubber-track"
                        :class="{ 'is-dragging': isDragging }"
                        @pointerdown="onTrackPointerDown"
                        @pointermove="onTrackPointerMove"
                        @pointerup="onTrackPointerUp"
                        @pointercancel="onTrackPointerUp"
                        @mouseleave="onTrackLeave"
                    >
                        <div class="scrubber-rail"></div>
                        <div class="scrubber-fill" :style="{ width: cursorPercent + '%' }"></div>

                        <!-- Hover Preview Tooltip -->
                        <div
                            v-if="hoverInfo && !isDragging"
                            class="scrubber-hover-tip"
                            :style="{ left: hoverPercent + '%' }"
                        >
                            {{ hoverInfo.year }} • {{ hoverInfo.title }}
                        </div>

                        <!-- Era Milestone Tick Dots -->
                        <button
                            v-for="(era, idx) in eras"
                            :key="era.id"
                            type="button"
                            class="scrubber-tick"
                            :class="{
                                'is-passed': progress >= idx - 0.15,
                                'is-current': currentEra.index === idx
                            }"
                            :style="{ left: ((idx / maxIndex) * 100) + '%' }"
                            :title="era.yearLabel + ' — ' + era.shortTitle"
                            :aria-label="'Jump to ' + era.yearLabel + ': ' + era.title"
                            @pointerdown.stop
                            @click.stop="$emit('select-era', idx)"
                        >
                            <span class="tick-dot"></span>
                        </button>

                        <!-- Draggable Matte Cursor Handle -->
                        <div class="scrubber-cursor" :style="{ left: cursorPercent + '%' }">
                            <span class="cursor-year-pill">{{ formattedYear }}</span>
                            <span class="cursor-thumb"></span>
                        </div>
                    </div>

                    <input
                        type="range"
                        class="sr-range-input"
                        min="0"
                        :max="maxIndex"
                        step="0.01"
                        :value="progress"
                        aria-label="Lunar Industrialization Date Slider"
                        @input="onRangeInput"
                    />

                    <!-- Era Labels Below Track -->
                    <div class="scrubber-labels">
                        <button
                            v-for="(era, idx) in eras"
                            :key="era.id + '-lbl'"
                            type="button"
                            class="era-label-btn"
                            :class="{
                                'is-active': currentEra.index === idx,
                                'is-passed': progress >= idx - 0.15
                            }"
                            :style="{ left: ((idx / maxIndex) * 100) + '%' }"
                            @click="$emit('select-era', idx)"
                        >
                            <span class="era-lbl-year">{{ era.year }}</span>
                            <span class="era-lbl-name">{{ era.shortTitle }}</span>
                        </button>
                    </div>
                </div>
            </nav>
        `
    };
})(window);
