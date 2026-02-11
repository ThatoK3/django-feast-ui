/**
 * Tooltip Module
 * Enhanced tooltips showing feature details
 */

const Tooltip = {
    show(element, event) {
        const meta = State.nodeMetadata.get(element.id);
        if (!meta) return;
        
        // Don't show tooltip for sources (they're not on diagram)
        if (element.id.startsWith('source:')) return;
        
        const config = CONFIG.NODE_TYPES[meta.type] || {};
        const tooltip = $('tooltip');
        
        this.renderContent(meta, config, element.id);
        this.positionTooltip(event);
        
        tooltip.style.display = 'block';
        tooltip.style.visibility = 'visible';
        tooltip.style.opacity = '1';
        tooltip.style.zIndex = '2147483647';
        tooltip.classList.add('show');
    },
    
    renderContent(meta, config, elementId) {
        $('tooltipType').textContent = config.label || meta.type;
        $('tooltipType').style.background = Utils.hexToRgba(config.color || '#666', 0.2);
        $('tooltipType').style.color = config.color || '#fff';
        $('tooltipTitle').textContent = elementId.split(':')[1];
        
        let content = '';
        
        // Description
        if (meta.notes?.length > 0) {
            content += `
                <div class="tooltip-section">
                    <div style="color: #cbd5e1; font-size: 12px; line-height: 1.5; margin-bottom: 12px;">
                        ${meta.notes[0]}
                    </div>
                </div>`;
        }
        
        // Features for FVs
        if (meta.features?.length > 0) {
            content += this.renderFeatureList(meta.features);
        }
        
        // Entity join info
        if (meta.entities?.length > 0) {
            content += `
                <div class="tooltip-section">
                    <div class="tooltip-section-title">Join Keys</div>
                    <div style="display: flex; flex-wrap: wrap; gap: 4px;">
                        ${meta.entities.map(e => `
                            <span style="background: rgba(139, 92, 246, 0.2); color: #a78bfa; padding: 2px 6px; border-radius: 4px; font-size: 11px;">
                                ${e.entity}.${e.column}
                            </span>
                        `).join('')}
                    </div>
                </div>`;
        }
        
        // Quick code hint
        if (meta.type === 'service') {
            content += `
                <div class="tooltip-section">
                    <div style="background: rgba(0,0,0,0.3); padding: 8px; border-radius: 4px; font-family: monospace; font-size: 11px; color: #34d399;">
                        store.get_online_features(
                            feature_service="${elementId.split(':')[1]}", ...
                        )
                    </div>
                </div>`;
        }
        
        $('tooltipContent').innerHTML = content;
    },
    
    renderFeatureList(features) {
        const tags = features.slice(0, 5).map(f => {
            const name = f.split(':')[0].trim();
            const type = f.split(':')[1]?.split(' ')[0] || '';
            return `
                <span style="background: rgba(16, 185, 129, 0.2); color: #34d399; padding: 2px 6px; border-radius: 4px; font-size: 11px; font-family: monospace;">
                    ${name}${type ? `<span style="opacity: 0.7;">:${type}</span>` : ''}
                </span>`;
        }).join('');
        
        const more = features.length > 5 ? 
            `<span style="color: #64748b; font-size: 11px;">+${features.length - 5} more</span>` : '';
        
        return `
            <div class="tooltip-section">
                <div class="tooltip-section-title">Features (${features.length})</div>
                <div style="display: flex; flex-wrap: wrap; gap: 4px;">
                    ${tags}${more}
                </div>
            </div>`;
    },
    
    positionTooltip(event) {
        const tooltip = $('tooltip');
        const rect = event.target ? event.target.getBoundingClientRect() : 
                     { left: event.clientX, top: event.clientY, width: 0, height: 0 };
        
        let left = (event.clientX || rect.right) + 15;
        let top = (event.clientY || rect.top);
        
        const tooltipRect = tooltip.getBoundingClientRect();
        const viewportWidth = window.innerWidth;
        const viewportHeight = window.innerHeight;
        
        if (left + 350 > viewportWidth) {
            left = (event.clientX || rect.left) - 365;
        }
        
        if (top + tooltipRect.height > viewportHeight) {
            top = viewportHeight - tooltipRect.height - 20;
        }
        
        tooltip.style.left = `${left}px`;
        tooltip.style.top = `${top}px`;
        tooltip.style.position = 'fixed';
    },
    
    hide() {
        const tooltip = $('tooltip');
        tooltip.classList.remove('show');
        tooltip.style.opacity = '0';
        
        setTimeout(() => {
            if (!tooltip.classList.contains('show')) {
                tooltip.style.visibility = 'hidden';
                tooltip.style.display = 'none';
            }
        }, 200);
    }
};
