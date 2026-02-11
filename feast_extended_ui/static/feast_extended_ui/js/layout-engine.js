/**
 * Layout Engine
 * Grid layout: Entities → Feature Views → On-Demand FVs → Feature Services
 */

class LayoutEngine {
    constructor() {
        this.config = CONFIG.LAYOUT;
    }
    
    calculateLayout(nodes, edges) {
        const colGroups = new Map();
        
        // Group nodes by column
        nodes.forEach(node => {
            const typeConfig = CONFIG.NODE_TYPES[node.type];
            const col = typeConfig ? typeConfig.column : 1;
            
            if (!colGroups.has(col)) colGroups.set(col, []);
            colGroups.get(col).push(node);
        });
        
        // Position nodes in columns with better spacing
        colGroups.forEach((group, col) => {
            const x = this.config.START_X + col * this.config.COL_WIDTH;
            const totalHeight = group.length * this.config.ROW_HEIGHT;
            const startY = Math.max(this.config.START_Y, 150 - totalHeight / 2);
            
            group.forEach((node, idx) => {
                const type = CONFIG.NODE_TYPES[node.type];
                const y = startY + idx * this.config.ROW_HEIGHT;
                
                node.x = x;
                node.y = y;
                node.width = type.width;
                node.height = type.height;
                node.cx = x + type.width / 2;
                node.cy = y + type.height / 2;
            });
        });
        
        return nodes;
    }
}
