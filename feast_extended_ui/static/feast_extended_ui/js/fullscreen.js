/**
 * Fullscreen Module
 * Fullscreen canvas modal functionality
 */

const Fullscreen = {
    /**
     * Open fullscreen modal
     */
    open() {
        // Move tooltip to body to escape stacking context issues
        this.moveTooltipToBody();
        
        // Show modal first so container has dimensions
        $('fullscreenModal').classList.add('active');
        
        // Initialize modeler after modal is visible
        if (!State.fullscreenModeler) {
            setTimeout(() => {
                this.initModeler();
                this.renderDiagram();
            }, 50);
        } else {
            setTimeout(() => {
                this.renderDiagram();
            }, 50);
        }
    },
    
    /**
     * Move tooltip to body to avoid z-index stacking issues
     */
    moveTooltipToBody() {
        const tooltip = $('tooltip');
        if (tooltip && tooltip.parentElement !== document.body) {
            document.body.appendChild(tooltip);
        }
    },
    
    /**
     * Initialize BPMN modeler
     */
    initModeler() {
        State.fullscreenModeler = new BpmnJS({
            container: '#fullscreenCanvas',
            keyboard: { bindTo: document }
        });
        
        // Bind events after modeler is ready
        this.bindEvents();
    },
    
    /**
     * Bind all modeler events
     */
    bindEvents() {
        const eventBus = State.fullscreenModeler.get('eventBus');
        
        // Use both element.hover AND shape.hover for compatibility
        eventBus.on('element.hover', (e) => {
            if (e.element.type === 'bpmn:SequenceFlow' || 
                e.element.type === 'bpmn:Process') return;
            
            const element = e.element;
            const gfx = State.fullscreenModeler.get('canvas').getGraphics(element);
            const rect = gfx.getBoundingClientRect();
            
            const syntheticEvent = {
                target: gfx,
                clientX: rect.left + rect.width / 2,
                clientY: rect.top
            };
            
            Tooltip.show(element, syntheticEvent);
        });
        
        eventBus.on('element.out', () => {
            Tooltip.hide();
        });
        
        eventBus.on('element.click', (e) => {
            if (e.element.type !== 'bpmn:SequenceFlow' && 
                e.element.type !== 'bpmn:Process') {
                Panel.open(e.element.id);
            }
        });
    },
    
    /**
     * Check if element type is interactive
     */
    isInteractive(type) {
        return type !== 'bpmn:SequenceFlow' && 
               type !== 'bpmn:Process';
    },
    
    /**
     * Render diagram in fullscreen
     */
    renderDiagram() {
        const container = $('fullscreenCanvas');
        if (!container.offsetWidth || !container.offsetHeight) {
            console.warn('Fullscreen container has no dimensions');
            return;
        }
        
        const { nodes, edges } = Parser.parse();
        const router = new EdgeRouter(nodes);
        const routedEdges = router.routeAllEdges(edges);
        const xml = Parser.generateBPMNXML(nodes, routedEdges);
        
        State.fullscreenModeler.importXML(xml).then(() => {
            this.centerAndFitViewport();
            this.applyStyling(nodes);
            
            // Re-apply animation if it was enabled in main view
            if (State.animationEnabled) {
                // Use setTimeout to ensure DOM is ready
                setTimeout(() => {
                    this.applyAnimation();
                }, 100);
            }
        }).catch(err => {
            console.error('Fullscreen render error:', err);
        });
    },
    
    /**
     * Apply flow animation to edges
     */
    applyAnimation() {
        // Query for connection elements in the fullscreen canvas
        const fullscreenCanvas = document.getElementById('fullscreenCanvas');
        if (!fullscreenCanvas) return;
        
        const connections = fullscreenCanvas.querySelectorAll('.djs-connection');
        console.log('Applying animation to', connections.length, 'connections');
        
        connections.forEach(el => {
            el.classList.add('flow-animated');
        });
        
        // Also try to apply via SVG path styling for better compatibility
        const paths = fullscreenCanvas.querySelectorAll('.djs-connection path');
        paths.forEach(path => {
            if (!path.classList.contains('djs-hit')) {
                path.style.strokeDasharray = '8, 4';
                path.style.animation = 'flowAnimation 1s linear infinite';
            }
        });
    },
    
    /**
     * Center diagram and fit to viewport
     */
    centerAndFitViewport() {
        const canvas = State.fullscreenModeler.get('canvas');
        const viewbox = canvas.viewbox();
        
        if (!viewbox.inner) {
            canvas.zoom('fit-viewport');
            return;
        }
        
        const center = {
            x: viewbox.inner.x + viewbox.inner.width / 2,
            y: viewbox.inner.y + viewbox.inner.height / 2
        };
        
        canvas.zoom('fit-viewport', center);
    },
    
    /**
     * Apply custom styling
     */
    applyStyling(nodes) {
        const canvas = State.fullscreenModeler.get('canvas');
        const registry = State.fullscreenModeler.get('elementRegistry');
        
        // Style nodes
        nodes.forEach(n => {
            const gfx = canvas.getGraphics(n.id);
            if (!gfx) return;
            
            const shape = gfx.querySelector('rect, circle, path, polygon');
            if (shape) {
                shape.style.stroke = n.color;
                shape.style.strokeWidth = '2px';
                shape.style.fill = 'white';
            }
        });
        
        // Style edges
        registry.forEach(el => {
            if (el.type !== 'bpmn:SequenceFlow') return;
            
            const gfx = canvas.getGraphics(el);
            if (!gfx) return;
            
            gfx.querySelectorAll('path:not(.djs-hit)').forEach(path => {
                path.style.stroke = CONFIG.EDGE_COLOR;
                path.style.strokeWidth = '2px';
                path.style.fill = 'none';
            });
            
            gfx.querySelectorAll('polygon').forEach(marker => {
                marker.style.fill = CONFIG.EDGE_COLOR;
                marker.style.stroke = CONFIG.EDGE_COLOR;
            });
        });
    },
    
    /**
     * Close fullscreen
     */
    close() {
        $('fullscreenModal').classList.remove('active');
        Tooltip.hide();
    },
    
    /**
     * Zoom controls
     */
    zoom(direction) {
        if (!State.fullscreenModeler) return;
        State.fullscreenModeler.get('zoomScroll').stepZoom(direction);
    },
    
    /**
     * Fit to viewport
     */
    fit() {
        if (!State.fullscreenModeler) return;
        this.centerAndFitViewport();
    }
};
