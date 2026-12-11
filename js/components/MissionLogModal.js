/**
 * SELENE 2070 — MissionLogModal Component (Pro-Tool Dark-First + Full A11y States)
 * Covers Vue Mastery Lessons 10 & 11 ($emit + v-model) plus empty-filter reset
 * and inline Undo toast for custom entry deletion.
 */
(function (global) {
    'use strict';

    global.LunarApp = global.LunarApp || {};

    global.LunarApp.MissionLogModal = {
        name: 'MissionLogModal',
        props: {
            isOpen: {
                type: Boolean,
                required: true
            },
            entries: {
                type: Array,
                required: true
            },
            currentYear: {
                type: Number,
                required: true
            },
            lastDeletedLog: {
                type: Object,
                default: null
            }
        },
        emits: ['close', 'add-entry', 'delete-entry', 'restore-entry', 'jump-to-year'],
        data() {
            return {
                author: '',
                title: '',
                year: 2050,
                category: 'Energy',
                confidence: 80,
                includeInTimeline: true,
                notes: '',
                filterCategory: 'All',
                formError: ''
            };
        },
        computed: {
            filteredEntries() {
                if (this.filterCategory === 'All') return this.entries;
                return this.entries.filter((e) => e.category === this.filterCategory);
            }
        },
        watch: {
            isOpen(open) {
                if (open) {
                    this.year = Math.max(1969, Math.min(2070, Math.round(this.currentYear)));
                    this.formError = '';
                }
            }
        },
        methods: {
            handleSubmit() {
                if (!this.author || !this.title || !this.notes) {
                    this.formError = 'Complete Callsign, Milestone Title, and Technical Notes before saving.';
                    return;
                }
                if (this.year < 1969 || this.year > 2070) {
                    this.formError = 'Target Year must fall between 1969 and 2070.';
                    return;
                }

                this.$emit('add-entry', {
                    id: 'user-' + Date.now(),
                    author: this.author,
                    title: this.title,
                    year: this.year,
                    category: this.category,
                    confidence: this.confidence,
                    includeInTimeline: this.includeInTimeline,
                    notes: this.notes,
                    createdAt: new Date().toISOString().slice(0, 10),
                    isPreset: false
                });

                this.title = '';
                this.notes = '';
                this.formError = '';
            }
        },
        template: `
            <Transition name="modal-fade">
                <div
                    v-show="isOpen"
                    class="modal-backdrop"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="mission-log-heading"
                    @click.self="$emit('close')"
                >
                    <div class="mission-modal">
                        <div class="modal-header">
                            <div>
                                <div class="modal-eyebrow">ARCHIVE &amp; PROJECTION FORM (V-MODEL)</div>
                                <h2 id="mission-log-heading" class="modal-title">
                                    Lunar Archive &amp; 2070 Vision Log
                                </h2>
                            </div>
                            <button
                                type="button"
                                class="icon-close-btn"
                                @click="$emit('close')"
                                aria-label="Close Vision Log"
                            >
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                    <line x1="18" y1="6" x2="6" y2="18"/>
                                    <line x1="6" y1="6" x2="18" y2="18"/>
                                </svg>
                            </button>
                        </div>

                        <div class="modal-grid">
                            <!-- Form Column -->
                            <form class="log-form" @submit.prevent="handleSubmit">
                                <h3 class="section-heading">Log a Prediction or Milestone</h3>

                                <div v-if="formError" class="form-error" role="alert">{{ formError }}</div>

                                <div class="form-row-2">
                                    <label class="form-field">
                                        <span>Author / Callsign</span>
                                        <input
                                            type="text"
                                            v-model.trim="author"
                                            placeholder="e.g. Cmdr. Elena Vance"
                                            maxlength="40"
                                        />
                                    </label>
                                    <label class="form-field">
                                        <span>Sector</span>
                                        <select v-model="category">
                                            <option value="Habitat">Habitat</option>
                                            <option value="Energy">Energy</option>
                                            <option value="Mining">Mining</option>
                                            <option value="Transport">Transport</option>
                                            <option value="Science">Science</option>
                                        </select>
                                    </label>
                                </div>

                                <label class="form-field">
                                    <span>Milestone Title</span>
                                    <input
                                        type="text"
                                        v-model.trim="title"
                                        placeholder="e.g. First Lunar He-3 Pilot Reactor"
                                        maxlength="70"
                                    />
                                </label>

                                <div class="form-row-2">
                                    <label class="form-field">
                                        <span>Target Year: <strong class="mono-num">{{ year }}</strong></span>
                                        <input
                                            type="range"
                                            min="1969"
                                            max="2070"
                                            v-model.number="year"
                                        />
                                    </label>
                                    <label class="form-field">
                                        <span>Confidence: <strong class="mono-num">{{ confidence }}%</strong></span>
                                        <input
                                            type="range"
                                            min="10"
                                            max="100"
                                            step="5"
                                            v-model.number="confidence"
                                        />
                                    </label>
                                </div>

                                <label class="form-field">
                                    <span>Technical Notes</span>
                                    <textarea
                                        rows="3"
                                        v-model.trim="notes"
                                        placeholder="Describe the engineering milestone, power budget, or orbital impact..."
                                        maxlength="240"
                                    ></textarea>
                                </label>

                                <label class="form-checkbox">
                                    <input type="checkbox" v-model="includeInTimeline" />
                                    <span>Enable quick-jump to this year on timeline</span>
                                </label>

                                <button type="submit" class="submit-log-btn">
                                    Save to Lunar Log
                                </button>
                            </form>

                            <!-- Entries Column -->
                            <div class="log-entries-col">
                                <div class="entries-head">
                                    <h3 class="section-heading">Recorded Entries ({{ filteredEntries.length }})</h3>
                                    <select v-model="filterCategory" class="filter-select" aria-label="Filter entries by sector">
                                        <option value="All">All Sectors</option>
                                        <option value="Habitat">Habitat</option>
                                        <option value="Energy">Energy</option>
                                        <option value="Mining">Mining</option>
                                        <option value="Transport">Transport</option>
                                        <option value="Science">Science</option>
                                    </select>
                                </div>

                                <!-- Undo Banner for Deleted Custom Entry -->
                                <div v-if="lastDeletedLog" class="undo-banner" role="status" aria-live="polite">
                                    <span>Removed "{{ lastDeletedLog.title }}"</span>
                                    <button type="button" class="tool-btn tool-btn-xs" @click="$emit('restore-entry')">
                                        Undo
                                    </button>
                                </div>

                                <!-- Empty Filter State -->
                                <div v-if="filteredEntries.length === 0" class="empty-state">
                                    <p class="empty-state-title">No entries in {{ filterCategory }} sector</p>
                                    <p class="empty-state-sub">Create a milestone using the form or clear the active filter.</p>
                                    <button
                                        v-if="filterCategory !== 'All'"
                                        type="button"
                                        class="tool-btn"
                                        @click="filterCategory = 'All'"
                                    >
                                        Reset Filter
                                    </button>
                                </div>

                                <div v-else class="log-entries-list">
                                    <article
                                        v-for="entry in filteredEntries"
                                        :key="entry.id"
                                        class="log-entry-row"
                                    >
                                        <div class="log-entry-top">
                                            <span class="log-year-badge">{{ entry.year }}</span>
                                            <span class="log-cat-badge">{{ entry.category }}</span>
                                            <span class="log-conf">{{ entry.confidence }}% conf.</span>
                                        </div>
                                        <h4 class="log-entry-title">{{ entry.title }}</h4>
                                        <p class="log-entry-notes">{{ entry.notes }}</p>
                                        <div class="log-entry-foot">
                                            <span class="log-author">By {{ entry.author }}</span>
                                            <div class="log-entry-actions">
                                                <button
                                                    v-if="entry.includeInTimeline"
                                                    type="button"
                                                    class="tool-btn tool-btn-xs"
                                                    @click="$emit('jump-to-year', entry.year)"
                                                >
                                                    Jump {{ entry.year }} &rarr;
                                                </button>
                                                <button
                                                    v-if="!entry.isPreset"
                                                    type="button"
                                                    class="tool-btn tool-btn-xs tool-btn-danger"
                                                    @click="$emit('delete-entry', entry.id)"
                                                    title="Delete custom entry"
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </div>
                                    </article>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </Transition>
        `
    };
})(window);
