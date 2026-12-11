/**
 * SELENE 2070 — EraDossier Component (Pro-Tool Right Inspector)
 * Stratified charcoal inspector with 1px hairline dividers, compact spec tables,
 * direction-aware date transitions, and quick site switching.
 */
(function (global) {
    'use strict';

    global.LunarApp = global.LunarApp || {};

    global.LunarApp.EraDossier = {
        name: 'EraDossier',
        props: {
            era: {
                type: Object,
                required: true
            },
            isOpen: {
                type: Boolean,
                required: true
            },
            selectedHotspot: {
                type: Object,
                default: null
            },
            transitionDirection: {
                type: String,
                default: 'forward'
            }
        },
        emits: ['close', 'clear-hotspot', 'select-hotspot'],
        data() {
            return {
                activeTab: 'briefing',
                tabs: [
                    { id: 'briefing', label: 'Briefing' },
                    { id: 'infrastructure', label: 'Systems' },
                    { id: 'milestones', label: 'Milestones' }
                ]
            };
        },
        computed: {
            transitionName() {
                return this.transitionDirection === 'backward' ? 'era-backward' : 'era-forward';
            },
            selectedHotspotIndex() {
                if (!this.selectedHotspot || !this.era.hotspots) return -1;
                return this.era.hotspots.findIndex((h) => h.id === this.selectedHotspot.id);
            }
        },
        methods: {
            stepHotspot(delta) {
                const list = this.era.hotspots || [];
                if (list.length === 0) return;
                const idx = this.selectedHotspotIndex;
                const next = idx < 0 ? 0 : (idx + delta + list.length) % list.length;
                this.$emit('select-hotspot', list[next]);
            }
        },
        template: `
            <aside
                v-show="isOpen"
                class="era-dossier"
                aria-label="Lunar Era Inspector"
            >
                <div class="dossier-header">
                    <div class="dossier-header-meta">
                        <span class="dossier-era-tag">{{ era.yearLabel }}</span>
                        <span class="dossier-phase-text">{{ era.phaseLabel }}</span>
                    </div>
                    <button
                        type="button"
                        class="icon-close-btn"
                        @click="$emit('close')"
                        aria-label="Close Inspector"
                        title="Close Inspector"
                    >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <line x1="18" y1="6" x2="6" y2="18"/>
                            <line x1="6" y1="6" x2="18" y2="18"/>
                        </svg>
                    </button>
                </div>

                <!-- 3D Site Inspector Panel (Active when a Moon site is clicked) -->
                <div v-if="selectedHotspot" :key="selectedHotspot.id" class="site-inspector">
                    <div class="site-inspector-head">
                        <div class="site-title-wrap">
                            <div class="site-eyebrow">3D SITE INSPECTOR</div>
                            <h3 class="site-title">{{ selectedHotspot.label }}</h3>
                        </div>
                        <div class="site-nav-actions">
                            <button
                                type="button"
                                class="tool-btn tool-btn-xs"
                                @click="stepHotspot(-1)"
                                title="Previous Site in Era"
                                aria-label="Previous Site"
                            >
                                &lsaquo;
                            </button>
                            <button
                                type="button"
                                class="tool-btn tool-btn-xs"
                                @click="stepHotspot(1)"
                                title="Next Site in Era"
                                aria-label="Next Site"
                            >
                                &rsaquo;
                            </button>
                            <button
                                type="button"
                                class="tool-btn tool-btn-xs"
                                @click="$emit('clear-hotspot')"
                            >
                                Orbit
                            </button>
                        </div>
                    </div>

                    <p class="site-desc">{{ selectedHotspot.description }}</p>

                    <dl v-if="selectedHotspot.specs && selectedHotspot.specs.length" class="spec-grid">
                        <div v-for="sp in selectedHotspot.specs" :key="sp.label" class="spec-row">
                            <dt class="spec-label">{{ sp.label }}</dt>
                            <dd class="spec-val">{{ sp.value }}</dd>
                        </div>
                    </dl>
                </div>

                <!-- Segmented Tab Navigation -->
                <div class="dossier-tabs" role="tablist">
                    <button
                        v-for="tab in tabs"
                        :key="tab.id"
                        type="button"
                        role="tab"
                        class="dossier-tab-btn"
                        :class="{ 'is-active': activeTab === tab.id }"
                        :aria-selected="activeTab === tab.id"
                        @click="activeTab = tab.id"
                    >
                        {{ tab.label }}
                    </button>
                </div>

                <!-- Animated Era Content -->
                <div class="dossier-scroll">
                    <Transition :name="transitionName" mode="out-in">
                        <div :key="era.id + '-' + activeTab" class="dossier-body">
                            <h2 class="dossier-title">{{ era.title }}</h2>

                            <!-- TAB 1: BRIEFING -->
                            <template v-if="activeTab === 'briefing'">
                                <p class="dossier-summary">{{ era.summary }}</p>

                                <div class="dossier-section">
                                    <h3 class="section-heading">Participating Agencies</h3>
                                    <div class="agency-list">
                                        <span
                                            v-for="agency in era.agencies"
                                            :key="agency"
                                            class="agency-chip"
                                        >
                                            {{ agency }}
                                        </span>
                                    </div>
                                </div>

                                <div class="dossier-section">
                                    <h3 class="section-heading">3D Sites in Era</h3>
                                    <div class="site-list-table">
                                        <button
                                            v-for="spot in era.hotspots"
                                            :key="spot.id"
                                            type="button"
                                            class="site-list-row"
                                            :class="{ 'is-selected': selectedHotspot && selectedHotspot.id === spot.id }"
                                            @click="$emit('select-hotspot', spot)"
                                        >
                                            <span class="site-row-main">
                                                <span class="hq-name">{{ spot.label }}</span>
                                                <span class="hq-sub">{{ spot.subtitle }}</span>
                                            </span>
                                            <span class="site-row-action">3D &rarr;</span>
                                        </button>
                                    </div>
                                </div>
                            </template>

                            <!-- TAB 2: SYSTEMS / INFRASTRUCTURE -->
                            <template v-else-if="activeTab === 'infrastructure'">
                                <div class="infra-table">
                                    <div
                                        v-for="item in era.infrastructure"
                                        :key="item.name"
                                        class="infra-row"
                                    >
                                        <div class="infra-top">
                                            <span class="infra-name">{{ item.name }}</span>
                                            <span class="infra-cat">{{ item.category }}</span>
                                        </div>
                                        <div class="infra-meta-row">
                                            <span class="infra-status">{{ item.status }}</span>
                                            <span class="infra-pct">{{ item.capacity }}%</span>
                                        </div>
                                        <div class="infra-bar-track">
                                            <div
                                                class="infra-bar-fill"
                                                :style="{ width: item.capacity + '%' }"
                                            ></div>
                                        </div>
                                    </div>
                                </div>
                            </template>

                            <!-- TAB 3: MILESTONES -->
                            <template v-else>
                                <ol class="milestone-list">
                                    <li
                                        v-for="ev in era.keyEvents"
                                        :key="ev.year + '-' + ev.title"
                                        class="milestone-item"
                                    >
                                        <div class="milestone-dot"></div>
                                        <div class="milestone-year">{{ ev.year }}</div>
                                        <div class="milestone-title">{{ ev.title }}</div>
                                        <p class="milestone-detail">{{ ev.detail }}</p>
                                    </li>
                                </ol>
                            </template>

                            <div class="dossier-footer">
                                <a
                                    :href="era.sourceUrl"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    class="source-link"
                                >
                                    <span>Reference: {{ era.sourceLabel }}</span>
                                    <span aria-hidden="true">&nearr;</span>
                                </a>
                            </div>
                        </div>
                    </Transition>
                </div>
            </aside>
        `
    };
})(window);
