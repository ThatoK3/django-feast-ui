/**
 * Events Module
 * Event binding and delegation
 */

const Events = {
    /**
     * Bind all event listeners
     */
    bindAll() {
        this.bindSearch();
        this.bindEditor();
        this.bindToolbar();
        this.bindCanvas();
        this.bindPanel();
        this.bindFullscreen();
        this.bindGlobal();
    },
    
    /**
     * Search events
     */
    bindSearch() {
        const searchInput = $('searchInput');
        if (searchInput) {
            searchInput.addEventListener(
                'input', 
                Utils.debounce((e) => Search.handleInput(e), 300)
            );
        }
        
        DOM.getFilterTabs().forEach(tab => {
            tab.addEventListener('click', () => Search.handleFilter(tab));
        });
    },
    
    /**
     * Editor events
     */
    bindEditor() {
        const dslInput = $('dslInput');
        if (!dslInput) return;
        
        const debouncedRender = Utils.debounce(
            () => Parser.parseAndRender(), 
            CONFIG.DEBOUNCE_DELAY
        );
        
        dslInput.addEventListener('input', () => {
            Editor.updateLineNumbers();
            debouncedRender();
        });
        
        dslInput.addEventListener('keydown', (e) => Editor.handleTab(e));
        dslInput.addEventListener('scroll', () => Editor.syncScroll());
    },
    
    /**
     * Toolbar events
     */
    bindToolbar() {
        const resetBtn = $('resetBtn');
        const animBtn = $('animBtn');
        const fullscreenBtn = $('fullscreenBtn');
        
        if (resetBtn) resetBtn.addEventListener('click', () => View.reset());
        if (animBtn) animBtn.addEventListener('click', () => View.toggleAnimation());
        if (fullscreenBtn) fullscreenBtn.addEventListener('click', () => Fullscreen.open());
    },
    
    /**
     * Canvas control events
     */
    bindCanvas() {
        const zoomIn = $('zoomInBtn');
        const zoomOut = $('zoomOutBtn');
        const fit = $('fitBtn');
        
        if (zoomIn) zoomIn.addEventListener('click', () => View.zoom(1));
        if (zoomOut) zoomOut.addEventListener('click', () => View.zoom(-1));
        if (fit) fit.addEventListener('click', () => View.fit());
    },
    
    /**
     * Panel events - FIXED: ensure close button works
     */
    bindPanel() {
        const closeBtn = $('detailCloseBtn');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                console.log('Panel close clicked');
                Panel.close();
            });
        }
    },
    
    /**
     * Fullscreen events
     */
    bindFullscreen() {
        const closeBtn = $('closeFullscreenBtn');
        const fsZoomIn = $('fsZoomIn');
        const fsZoomOut = $('fsZoomOut');
        const fsFit = $('fsFit');
        
        if (closeBtn) closeBtn.addEventListener('click', () => Fullscreen.close());
        if (fsZoomIn) fsZoomIn.addEventListener('click', () => Fullscreen.zoom(1));
        if (fsZoomOut) fsZoomOut.addEventListener('click', () => Fullscreen.zoom(-1));
        if (fsFit) fsFit.addEventListener('click', () => Fullscreen.fit());
    },
    
    /**
     * Global events
     */
    bindGlobal() {
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                const panel = $('detailPanel');
                if (panel?.classList.contains('open')) {
                    Panel.close();
                }
            }
        });
    }
};
