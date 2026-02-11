/**
 * Global State Management
 * Single source of truth for application state
 */

const State = {
    // BPMN instances
    bpmnModeler: null,
    fullscreenModeler: null,
    
    // UI State
    animationEnabled: false,
    currentFilter: 'all',
    searchQuery: '',
    highlightedNodes: new Set(),
    
    // Data
    feastData: {
        entities: [],
        sources: [],
        featureViews: [],
        streamViews: [],
        onDemandViews: [],
        services: [],
        features: []
    },
    
    // Metadata storage
    nodeMetadata: new Map(),
    
    // Helper methods
    isHighlighted(nodeId) {
        return this.highlightedNodes.has(nodeId);
    },
    
    addHighlight(nodeId) {
        this.highlightedNodes.add(nodeId);
    },
    
    clearHighlights() {
        this.highlightedNodes.clear();
    },
    
    reset() {
        this.clearHighlights();
        this.searchQuery = '';
        this.currentFilter = 'all';
        this.animationEnabled = false;
    }
};
