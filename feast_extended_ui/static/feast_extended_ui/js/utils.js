/**
 * Utility Functions
 * Helper methods used across the application
 */

const Utils = {
    /**
     * Debounce function execution
     */
    debounce(fn, delay) {
        let timeout;
        return function(...args) {
            clearTimeout(timeout);
            timeout = setTimeout(() => fn.apply(this, args), delay);
        };
    },
    
    /**
     * Convert hex color to rgba
     */
    hexToRgba(hex, alpha) {
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    },
    
    /**
     * Escape HTML special characters
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    },
    
    /**
     * Get type config safely
     */
    getTypeConfig(type) {
        return CONFIG.NODE_TYPES[type] || CONFIG.NODE_TYPES.source;
    },
    
    /**
     * Parse type from node ID
     */
    parseNodeId(fullId) {
        const [type, id] = fullId.split(':');
        return { type, id, fullId };
    },
    
    /**
     * Format feature string
     */
    parseFeature(featureStr) {
        const parts = featureStr.split(':').map(s => s.trim());
        return {
            name: parts[0],
            type: parts[1] || 'Unknown'
        };
    }
};
