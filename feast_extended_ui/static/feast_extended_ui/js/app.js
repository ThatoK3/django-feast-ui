/**
 * Application Entry Point
 * Initializes all modules and starts the app
 */

const App = {
    /**
     * Initialize application
     */
    init() {
        // Cache DOM elements first
        DOM.cache();
        
        // Initialize BPMN modeler
        this.initModeler();
        
        // Initialize editor with default content
        Editor.init();
        
        // Bind all events
        Events.bindAll();
        
        // Initial render
        Parser.parseAndRender();
        
        console.log('Feast Explorer initialized');
    },
    
    /**
     * Initialize BPMN.js modeler
     */
    initModeler() {
        State.bpmnModeler = new BpmnJS({
            container: '#canvas',
            keyboard: { bindTo: document }
        });
        
        const eventBus = State.bpmnModeler.get('eventBus');
        
        // Click to open panel
        eventBus.on('element.click', (e) => {
            if (e.element.type !== 'bpmn:SequenceFlow' && 
                e.element.type !== 'bpmn:Process') {
                Panel.open(e.element.id);
            }
        });
        
        // Hover for tooltip
        eventBus.on('element.hover', (e) => {
            if (e.element.type === 'bpmn:SequenceFlow' || 
                e.element.type === 'bpmn:Process') return;
            Tooltip.show(e.element, e.originalEvent);
        });
        
        eventBus.on('element.out', () => {
            Tooltip.hide();
        });
        
        // Hide BPMN.io branding
        this.hideBranding();
    },
    
    /**
     * Hide BPMN.io branding
     */
    hideBranding() {
        const style = document.createElement('style');
        style.textContent = '.bjs-powered-by { display: none !important; }';
        document.head.appendChild(style);
    }
};

// Start when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => App.init());
} else {
    App.init();
}
