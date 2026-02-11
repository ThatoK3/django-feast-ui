/**
 * Stats Module
 * Status bar updates
 */

const Stats = {
    /**
     * Update status bar with current counts
     */
    update() {
        const totalFeatures = State.feastData.features.length;
        const totalViews = 
            State.feastData.featureViews.length + 
            State.feastData.streamViews.length + 
            State.feastData.onDemandViews.length;
        
        const text = [
            `${State.feastData.entities.length} entities`,
            `${totalViews} views`,
            `${totalFeatures} features`
        ].join(', ');
        
        $('componentStats').textContent = text;
    }
};
