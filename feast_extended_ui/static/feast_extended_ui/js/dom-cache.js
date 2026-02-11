/**
 * DOM Element Cache
 * Centralized DOM element references for easy access
 */

const DOM = {
    elements: {},
    
    /**
     * Cache all DOM elements by ID
     */
    cache() {
        const ids = [
            // Search
            'searchInput',
            'resultsContainer',
            'resultCount',
            
            // Editor
            'lineNumbers',
            'dslInput',
            'dslStatus',
            
            // Canvas
            'canvas',
            'canvasWrapper',
            
            // Tooltip
            'tooltip',
            'tooltipType',
            'tooltipTitle',
            'tooltipContent',
            
            // Detail Panel
            'detailPanel',
            'detailCloseBtn',
            'detailHeader',
            'detailType',
            'detailTitle',
            'detailContent',
            
            // Fullscreen
            'fullscreenModal',
            'fullscreenCanvas',
            
            // Status
            'statusMsg',
            'componentStats',
            
            // Buttons
            'resetBtn',
            'animBtn',
            'fullscreenBtn',
            'zoomInBtn',
            'zoomOutBtn',
            'fitBtn',
            'closeFullscreenBtn',
            'fsZoomIn',
            'fsZoomOut',
            'fsFit'
        ];
        
        ids.forEach(id => {
            const element = document.getElementById(id);
            if (element) {
                this.elements[id] = element;
            } else {
                console.warn(`DOM element not found: ${id}`);
            }
        });
        
        console.log('DOM cache initialized:', Object.keys(this.elements));
    },
    
    /**
     * Get cached element
     */
    get(id) {
        if (!this.elements[id]) {
            // Try to get it directly if not cached
            this.elements[id] = document.getElementById(id);
        }
        return this.elements[id];
    },
    
    /**
     * Get all filter tabs
     */
    getFilterTabs() {
        return document.querySelectorAll('.filter-tab');
    },
    
    /**
     * Get all result items
     */
    getResultItems() {
        return document.querySelectorAll('.result-item');
    }
};

// Convenience proxy for direct access
const $ = (id) => DOM.get(id);
