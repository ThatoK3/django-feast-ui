/**
 * Manhattan Edge Router
 * Orthogonal path finding with obstacle avoidance
 */

class EdgeRouter {
    constructor(nodes) {
        this.nodes = nodes;
        this.nodeMap = new Map(nodes.map(n => [n.id, n]));
        this.obstacles = nodes.map(n => ({
            id: n.id,
            left: n.x - 20,
            right: n.x + n.width + 20,
            top: n.y - 20,
            bottom: n.y + n.height + 20,
            cx: n.cx,
            cy: n.cy
        }));
    }
    
    getAnchor(node, side) {
        switch(side) {
            case 'right': return { x: node.x + node.width, y: node.cy, side: 'right' };
            case 'left': return { x: node.x, y: node.cy, side: 'left' };
            case 'top': return { x: node.cx, y: node.y, side: 'top' };
            case 'bottom': return { x: node.cx, y: node.y + node.height, side: 'bottom' };
            default: return { x: node.cx, y: node.cy, side: 'right' };
        }
    }
    
    routeEdge(edge) {
        const source = this.nodeMap.get(edge.from);
        const target = this.nodeMap.get(edge.to);
        
        if (!source || !target) return [];
        
        const start = this.getAnchor(source, 'right');
        const end = this.getAnchor(target, 'left');
        
        return this.routeManhattan(start, end, source, target);
    }
    
    routeManhattan(start, end, sourceNode, targetNode) {
        const waypoints = [start];
        
        // Try direct horizontal
        if (Math.abs(start.y - end.y) < 2) {
            if (this.isHorizontalClear(start.y, start.x, end.x, sourceNode.id, targetNode.id)) {
                waypoints.push(end);
                return waypoints;
            }
        }
        
        // Try direct vertical
        if (Math.abs(start.x - end.x) < 2) {
            if (this.isVerticalClear(start.x, start.y, end.y, sourceNode.id, targetNode.id)) {
                waypoints.push(end);
                return waypoints;
            }
        }
        
        // Try L-shapes
        const route1 = this.tryLShape(start, end, 'h_first', sourceNode, targetNode);
        const route2 = this.tryLShape(start, end, 'v_first', sourceNode, targetNode);
        
        let bestRoute = null;
        let bestLength = Infinity;
        
        [route1, route2].forEach(route => {
            if (route && route.valid) {
                const len = this.calculatePathLength(route.points);
                if (len < bestLength) {
                    bestLength = len;
                    bestRoute = route.points;
                }
            }
        });
        
        if (!bestRoute) {
            bestRoute = this.routeZShape(start, end, sourceNode, targetNode);
        }
        
        return bestRoute;
    }
    
    tryLShape(start, end, mode, sourceNode, targetNode) {
        let p1;
        
        if (mode === 'h_first') {
            p1 = { x: end.x, y: start.y };
            const hClear = this.isHorizontalClear(start.y, start.x, end.x, sourceNode.id, targetNode.id);
            const vClear = this.isVerticalClear(end.x, start.y, end.y, sourceNode.id, targetNode.id);
            
            if (hClear && vClear) {
                return { valid: true, points: [start, p1, end] };
            }
        } else {
            p1 = { x: start.x, y: end.y };
            const vClear = this.isVerticalClear(start.x, start.y, end.y, sourceNode.id, targetNode.id);
            const hClear = this.isHorizontalClear(end.y, start.x, end.x, sourceNode.id, targetNode.id);
            
            if (vClear && hClear) {
                return { valid: true, points: [start, p1, end] };
            }
        }
        
        return { valid: false, points: null };
    }
    
    routeZShape(start, end, sourceNode, targetNode) {
        const waypoints = [start];
        
        const midX = this.findClearChannelX(start.y, end.y, start.x, end.x, sourceNode.id, targetNode.id);
        const midY = this.findClearChannelY(start.x, end.x, start.y, end.y, sourceNode.id, targetNode.id);
        
        const hDist = Math.abs(start.x - midX) + Math.abs(end.x - midX);
        const vDist = Math.abs(start.y - midY) + Math.abs(end.y - midY);
        
        if (hDist <= vDist) {
            const p1 = { x: midX, y: start.y };
            const p2 = { x: midX, y: end.y };
            
            if (this.isHorizontalClear(start.y, start.x, midX, sourceNode.id, targetNode.id) &&
                this.isVerticalClear(midX, start.y, end.y, sourceNode.id, targetNode.id) &&
                this.isHorizontalClear(end.y, midX, end.x, sourceNode.id, targetNode.id)) {
                waypoints.push(p1, p2, end);
                return waypoints;
            }
        } else {
            const p1 = { x: start.x, y: midY };
            const p2 = { x: end.x, y: midY };
            
            if (this.isVerticalClear(start.x, start.y, midY, sourceNode.id, targetNode.id) &&
                this.isHorizontalClear(midY, start.x, end.x, sourceNode.id, targetNode.id) &&
                this.isVerticalClear(end.x, midY, end.y, sourceNode.id, targetNode.id)) {
                waypoints.push(p1, p2, end);
                return waypoints;
            }
        }
        
        // Fallback
        const midXf = start.x + (end.x - start.x) / 2;
        waypoints.push(
            { x: midXf, y: start.y },
            { x: midXf, y: end.y },
            end
        );
        
        return waypoints;
    }
    
    findClearChannelX(y1, y2, x1, x2, exclude1, exclude2) {
        const minY = Math.min(y1, y2);
        const maxY = Math.max(y1, y2);
        const midX = (x1 + x2) / 2;
        
        const candidates = [midX];
        for (let offset = 30; offset < 300; offset += 30) {
            candidates.push(midX + offset, midX - offset);
        }
        
        for (const x of candidates) {
            if (this.isVerticalClear(x, minY, maxY, exclude1, exclude2)) {
                return x;
            }
        }
        
        return midX;
    }
    
    findClearChannelY(x1, x2, y1, y2, exclude1, exclude2) {
        const minX = Math.min(x1, x2);
        const maxX = Math.max(x1, x2);
        const midY = (y1 + y2) / 2;
        
        const candidates = [midY];
        for (let offset = 30; offset < 300; offset += 30) {
            candidates.push(midY + offset, midY - offset);
        }
        
        for (const y of candidates) {
            if (this.isHorizontalClear(y, minX, maxX, exclude1, exclude2)) {
                return y;
            }
        }
        
        return midY;
    }
    
    isHorizontalClear(y, x1, x2, exclude1, exclude2) {
        const minX = Math.min(x1, x2);
        const maxX = Math.max(x1, x2);
        
        for (const obs of this.obstacles) {
            if (obs.id === exclude1 || obs.id === exclude2) continue;
            if (y > obs.top && y < obs.bottom) {
                if (!(maxX < obs.left || minX > obs.right)) {
                    return false;
                }
            }
        }
        return true;
    }
    
    isVerticalClear(x, y1, y2, exclude1, exclude2) {
        const minY = Math.min(y1, y2);
        const maxY = Math.max(y1, y2);
        
        for (const obs of this.obstacles) {
            if (obs.id === exclude1 || obs.id === exclude2) continue;
            if (x > obs.left && x < obs.right) {
                if (!(maxY < obs.top || minY > obs.bottom)) {
                    return false;
                }
            }
        }
        return true;
    }
    
    calculatePathLength(points) {
        let len = 0;
        for (let i = 1; i < points.length; i++) {
            len += Math.abs(points[i].x - points[i-1].x) + 
                   Math.abs(points[i].y - points[i-1].y);
        }
        return len;
    }
    
    routeAllEdges(edges) {
        return edges.map(edge => ({
            ...edge,
            waypoints: this.routeEdge(edge)
        }));
    }
}
