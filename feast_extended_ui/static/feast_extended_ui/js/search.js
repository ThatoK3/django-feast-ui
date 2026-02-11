/**
 * Search Module
 * Search functionality and results rendering
 */

const Search = {
    /**
     * Handle search input
     */
    handleInput(e) {
        State.searchQuery = e.target.value.toLowerCase();
        this.updateResults();
    },

    /**
     * Handle filter tab click
     */
    handleFilter(tab) {
        DOM.getFilterTabs().forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        State.currentFilter = tab.dataset.filter;
        this.updateResults();
    },

    /**
     * Update results display
     */
    updateResults() {
        const container = $('resultsContainer');
        const hasQuery = State.searchQuery || State.currentFilter !== 'all';

        if (!hasQuery) {
            this.showEmptyState(container);
            return;
        }

        let results = this.gatherResults();

        if (State.searchQuery) {
            results = this.filterResults(results);
        }

        $('resultCount').textContent = results.length;

        if (results.length === 0) {
            this.showNoResults(container);
            return;
        }

        container.innerHTML = results.map(r => this.renderResult(r)).join('');
        this.bindResultClicks();
    },

    /**
     * Show initial empty state
     */
    showEmptyState(container) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">🔍</div>
                <p>Type to search your feature store</p>
            </div>`;
        $('resultCount').textContent = '0';
    },

    /**
     * Show no results message
     */
    showNoResults(container) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">😕</div>
                <p>No results found</p>
            </div>`;
    },

    /**
     * Filter results by search query
     */
    filterResults(results) {
        const q = State.searchQuery;
        return results.filter(r => {
            // For individual features, also search by parent name and data type
            if (r.type === 'feature') {
                return r.name.toLowerCase().includes(q) ||
                       r.parentName.toLowerCase().includes(q) ||
                       r.dataType.toLowerCase().includes(q);
            }
            return r.name.toLowerCase().includes(q) ||
                   (r.label && r.label.toLowerCase().includes(q)) ||
                   (r.features && r.features.some(f => f.toLowerCase().includes(q)));
        });
    },

    /**
     * Gather results based on current filter
     */
    gatherResults() {
        const results = [];
        const { currentFilter } = State;

        if (currentFilter === 'all' || currentFilter === 'entity') {
            results.push(...State.feastData.entities);
        }
        if (currentFilter === 'all' || currentFilter === 'source') {
            results.push(...State.feastData.sources);
        }
        if (currentFilter === 'all' || currentFilter === 'feature_view') {
            results.push(
                ...State.feastData.featureViews,
                ...State.feastData.streamViews,
                ...State.feastData.onDemandViews
            );
        }
        if (currentFilter === 'all' || currentFilter === 'service') {
            results.push(...State.feastData.services);
        }
        // IMPORTANT: Include individual features
        if (currentFilter === 'all' || currentFilter === 'feature') {
            results.push(...State.feastData.features);
        }

        return results;
    },

    /**
     * Render single result item - FIXED to handle features
     */
    renderResult(item) {
        const config = this.getTypeConfig(item.type);
        const isHighlighted = State.isHighlighted(item.id);

        // CRITICAL FIX: Handle individual features specially
        if (item.type === 'feature') {
            return this.renderFeatureResult(item, isHighlighted);
        }

        const featuresHtml = this.renderFeatures(item.features);
        const metaHtml = this.renderMeta(item);

        return `
            <div class="result-item ${isHighlighted ? 'highlighted' : ''}" data-id="${item.id}">
                <div class="result-type ${config.class}">${config.label}</div>
                <div class="result-title">${item.icon || '•'} ${item.name}</div>
                <div class="result-meta">${metaHtml}</div>
                ${featuresHtml}
            </div>`;
    },

    /**
     * NEW: Render individual feature result
     */
    renderFeatureResult(item, isHighlighted) {
        return `
            <div class="result-item ${isHighlighted ? 'highlighted' : ''}" data-id="${item.id}">
                <div class="result-type type-feature">Feature</div>
                <div class="result-title">📌 ${item.name}</div>
                <div class="result-meta">
                    <span>📦 ${item.parentName}</span>
                    <span class="feature-type-badge">${item.dataType}</span>
                </div>
            </div>`;
    },

    /**
     * Get type configuration
     */
    getTypeConfig(type) {
        const configs = {
            entity: { class: 'type-entity', label: 'Entity' },
            source: { class: 'type-source', label: 'Source' },
            fv: { class: 'type-view', label: 'Batch View' },
            streamfv: { class: 'type-view', label: 'Stream View' },
            odfv: { class: 'type-view', label: 'On-Demand' },
            service: { class: 'type-service', label: 'Service' },
            feature: { class: 'type-feature', label: 'Feature' }
        };
        return configs[type] || configs.source;
    },

    /**
     * Render features preview (for feature views)
     */
    renderFeatures(features) {
        if (!features || features.length === 0) return '';

        const displayFeats = features.slice(0, 3).map(f => {
            const parts = f.split(':').map(s => s.trim());
            const name = parts[0];
            const type = parts[1]?.split(' ')[0] || '';

            const display = type ? `${name}:${type}` : name;
            return `<span class="feature-tag">${display}</span>`;
        }).join('');

        const more = features.length > 3 ?
            `<span>+${features.length - 3}</span>` : '';

        return `
            <div class="result-features-preview">
                ${displayFeats}${more}
            </div>`;
    },

    /**
     * Render metadata line - FIXED for entities
     */
    renderMeta(item) {
        // For individual features, show parent info
        if (item.type === 'feature') {
            return `
                <span>📦 ${item.parentName}</span>
                <span class="feature-type-badge">${item.dataType}</span>`;
        }
        
        // For entities, show linked feature views count
        if (item.type === 'entity') {
            const fvCount = item.linkedFeatureViews?.length || 0;
            return `<span>${fvCount} linked view${fvCount !== 1 ? 's' : ''}</span>`;
        }
        
        // For feature views, show feature count
        const count = item.features ? item.features.length : 0;
        return `<span>${count} features</span>`;
    },

    /**
     * Bind click handlers to results
     */
    bindResultClicks() {
        DOM.getResultItems().forEach(item => {
            item.addEventListener('click', () => {
                const nodeId = item.dataset.id;
                View.highlightNode(nodeId);
                Panel.open(nodeId);
            });
        });
    }
};
