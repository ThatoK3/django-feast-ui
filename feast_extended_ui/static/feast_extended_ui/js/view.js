/**
 * View Module
 * Canvas view controls and node highlighting
 */

const View = {
    /**
     * Highlight a specific node
     */
    highlightNode(nodeId) {
        State.clearHighlights();
        State.addHighlight(nodeId);
        
        // Also highlight parent if it's a feature
        if (nodeId.includes('.')) {
            State.addHighlight(nodeId.split('.')[0]);
        }
        
        Parser.parseAndRender();
        
        // Try to scroll to node
        try {
            const canvas = State.bpmnModeler.get('canvas');
            const targetId = nodeId.includes('.') ? nodeId.split('.')[0] : nodeId;
            canvas.scrollToElement(targetId);
        } catch(e) {
            // Node might not exist yet
        }
    },
    
    /**
     * Zoom in/out
     */
    zoom(direction) {
        State.bpmnModeler.get('zoomScroll').stepZoom(direction);
    },
    
    /**
     * Fit to viewport
     */
    fit() {
        State.bpmnModeler.get('canvas').zoom('fit-viewport', 'auto');
    },
    
    /**
     * Reset view and state
     */
    reset() {
        State.reset();
        $('searchInput').value = '';
        
        DOM.getFilterTabs().forEach(t => t.classList.remove('active'));
        document.querySelector('[data-filter="all"]').classList.add('active');
        
        Parser.parseAndRender();
        Search.updateResults();
    },
    
    /**
     * Toggle flow animation
     */
    toggleAnimation() {
        State.animationEnabled = !State.animationEnabled;
        $('animBtn').innerHTML = State.animationEnabled ? 
            '⏸ Pause' : '▶ Animate Flow';
        Parser.parseAndRender();
    }
};
