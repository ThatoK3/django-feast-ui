/**
 * Parser
 * Updated DSL syntax focused on Feast abstractions
 * Handles multi-line definitions with proper modifier parsing
 */

const Parser = {
    parse() {
        const text = $('dslInput').value;
        const lines = text.split('\n');
        const nodes = new Map();
        const edges = [];

        State.nodeMetadata.clear();
        this.resetFeastData();

        let currentNode = null;
        let currentMeta = null;
        let collectingModifiers = false;

        for (let idx = 0; idx < lines.length; idx++) {
            const line = lines[idx];
            const trimmed = line.trim();
            const isIndented = line.match(/^\s/);

            // Skip empty lines
            if (!trimmed) {
                continue;
            }

            // Handle comments
            if (trimmed.startsWith('#')) {
                if (collectingModifiers && currentMeta) {
                    const comment = trimmed.substring(1).trim();
                    if (comment) currentMeta.notes.push(comment);
                }
                continue;
            }

            const isConnection = trimmed.includes('-->');

            if (isConnection) {
                // Save any previous node and index it
                if (currentNode && currentMeta) {
                    this.indexCurrentNode(currentNode, currentMeta);
                    State.nodeMetadata.set(currentNode, currentMeta);
                }
                currentNode = null;
                currentMeta = null;
                collectingModifiers = false;

                this.parseConnection(trimmed, nodes, edges);
                continue;
            }

            // Check if this is a new definition (not indented)
            if (!isIndented) {
                // Save and index previous node if exists
                if (currentNode && currentMeta) {
                    this.indexCurrentNode(currentNode, currentMeta);
                    State.nodeMetadata.set(currentNode, currentMeta);
                }

                // Try to parse as entity, fv, service, or source
                const entityMatch = trimmed.match(/^entity:(\w+)\s*(?:\[\s*"([^"]*)"\s*\])?(.*)/);
                const fvMatch = trimmed.match(/^(fv|streamfv|odfv):(\w+)\s*(?:\[\s*"([^"]*)"\s*\])?(.*)/);
                const serviceMatch = trimmed.match(/^service:(\w+)\s*(?:\[\s*"([^"]*)"\s*\])?(.*)/);
                const sourceMatch = trimmed.match(/^source:(\w+):(\w+)\s*(?:\[\s*"([^"]*)"\s*\])?(.*)/);

                if (entityMatch) {
                    const result = this.parseEntityNew(entityMatch, idx, nodes);
                    currentNode = result.id;
                    currentMeta = result.meta;
                    collectingModifiers = true;
                } else if (fvMatch) {
                    const result = this.parseFeatureViewNew(fvMatch, idx, nodes);
                    currentNode = result.id;
                    currentMeta = result.meta;
                    collectingModifiers = true;
                } else if (serviceMatch) {
                    const result = this.parseServiceNew(serviceMatch, idx, nodes);
                    currentNode = result.id;
                    currentMeta = result.meta;
                    collectingModifiers = true;
                } else if (sourceMatch) {
                    // Save any previous node first
                    if (currentNode && currentMeta) {
                        this.indexCurrentNode(currentNode, currentMeta);
                        State.nodeMetadata.set(currentNode, currentMeta);
                    }
                    currentNode = this.parseSourceOnly(sourceMatch, idx);
                    currentMeta = null;
                    collectingModifiers = false;
                } else {
                    // Unknown line, reset state
                    if (currentNode && currentMeta) {
                        this.indexCurrentNode(currentNode, currentMeta);
                        State.nodeMetadata.set(currentNode, currentMeta);
                    }
                    currentNode = null;
                    currentMeta = null;
                    collectingModifiers = false;
                }
            } else if (collectingModifiers && currentMeta) {
                // This is an indented line - parse as modifier
                this.parseModifierLine(trimmed, currentMeta);
            }
        }

        // Save and index final node
        if (currentNode && currentMeta) {
            this.indexCurrentNode(currentNode, currentMeta);
            State.nodeMetadata.set(currentNode, currentMeta);
        }

        // NEW: Build reverse index of entity -> feature views
        this.buildEntityFeatureViewIndex();

        const layoutEngine = new LayoutEngine();
        const positionedNodes = layoutEngine.calculateLayout(
            Array.from(nodes.values()), 
            edges
        );

        Stats.update();

        return { nodes: positionedNodes, edges };
    },

    // NEW: Build reverse index of entity -> feature views
    buildEntityFeatureViewIndex() {
        // Reset any existing links
        State.feastData.entities.forEach(entity => {
            entity.linkedFeatureViews = [];
        });
        
        // Map entity names to their data objects for quick lookup
        const entityMap = new Map();
        State.feastData.entities.forEach(entity => {
            entityMap.set(entity.name, entity);
            // Also map by entity type name (e.g., "user" from "entity:user")
            const shortName = entity.id.split(':')[1];
            entityMap.set(shortName, entity);
        });
        
        // Iterate through all feature views and link to their entities
        const allViews = [
            ...State.feastData.featureViews,
            ...State.feastData.streamViews,
            ...State.feastData.onDemandViews
        ];
        
        allViews.forEach(fv => {
            // Get metadata to find which entities this FV joins to
            const meta = State.nodeMetadata.get(fv.id);
            if (meta && meta.entities) {
                meta.entities.forEach(entityRef => {
                    const entityName = entityRef.entity;
                    const entity = entityMap.get(entityName);
                    if (entity) {
                        if (!entity.linkedFeatureViews) {
                            entity.linkedFeatureViews = [];
                        }
                        entity.linkedFeatureViews.push({
                            id: fv.id,
                            name: fv.name,
                            type: fv.type,
                            label: fv.label
                        });
                    }
                });
            }
        });
    },

    // NEW: Index node for search based on its type
    indexCurrentNode(id, meta) {
        const [type, name] = id.split(':');
        
        if (type === 'entity') {
            this.indexForSearch(id, 'entity', name, name, meta);
        } else if (['fv', 'streamfv', 'odfv'].includes(type)) {
            const searchType = type === 'fv' ? 'fv' : type === 'streamfv' ? 'streamfv' : 'odfv';
            this.indexForSearch(id, searchType, name, name, meta);
        } else if (type === 'service') {
            this.indexForSearch(id, 'service', name, name, meta);
        }
    },

    parseEntityNew(match, idx, nodes) {
        const [, id, label, initialModifiers] = match;
        const fullId = `entity:${id}`;
        const config = CONFIG.NODE_TYPES.entity;

        nodes.set(fullId, {
            id: fullId,
            type: 'entity',
            shortId: id,
            label: `${config.icon} ${label || id}`,
            rawLabel: label || id,
            color: config.color,
            bpmnType: config.bpmnType,
            x: 0, 
            y: 0
        });

        const meta = {
            type: 'entity',
            entityType: id,
            notes: [],
            code: [],
            features: [],
            dslLine: idx + 1,
            joinKeys: []
        };

        if (initialModifiers) {
            this.parseModifierLine(initialModifiers.trim(), meta);
        }

        return { id: fullId, meta };
    },

    parseFeatureViewNew(match, idx, nodes) {
        const [, fvType, id, label, initialModifiers] = match;
        const fullId = `${fvType}:${id}`;
        const config = CONFIG.NODE_TYPES[fvType];

        nodes.set(fullId, {
            id: fullId,
            type: fvType,
            shortId: id,
            label: `${config.icon} ${label || id}`,
            rawLabel: label || id,
            color: config.color,
            bpmnType: config.bpmnType,
            x: 0, 
            y: 0
        });

        const meta = {
            type: fvType,
            viewName: id,
            notes: [],
            code: [],
            features: [],
            entities: [],
            ttl: null,
            online: fvType !== 'fv',
            batch: fvType === 'fv' || fvType === 'streamfv',
            dslLine: idx + 1
        };

        if (initialModifiers) {
            this.parseModifierLine(initialModifiers.trim(), meta);
        }

        return { id: fullId, meta };
    },

    parseServiceNew(match, idx, nodes) {
        const [, id, label, initialModifiers] = match;
        const fullId = `service:${id}`;
        const config = CONFIG.NODE_TYPES.service;

        nodes.set(fullId, {
            id: fullId,
            type: 'service',
            shortId: id,
            label: `${config.icon} ${label || id}`,
            rawLabel: label || id,
            color: config.color,
            bpmnType: config.bpmnType,
            x: 0, 
            y: 0
        });

        const meta = {
            type: 'service',
            serviceName: id,
            notes: [],
            code: [],
            features: [],
            featureViews: [],
            dslLine: idx + 1
        };

        if (initialModifiers) {
            this.parseModifierLine(initialModifiers.trim(), meta);
        }

        return { id: fullId, meta };
    },

    parseSourceOnly(match, idx) {
        const [, sourceType, id, label] = match;
        const fullId = `source:${sourceType}:${id}`;

        const meta = {
            type: 'source',
            sourceType,
            sourceName: id,
            label: label || id,
            notes: [],
            dslLine: idx + 1
        };

        State.nodeMetadata.set(fullId, meta);

        State.feastData.sources.push({
            id: fullId,
            type: 'source',
            sourceType,
            name: id,
            label: label || id,
            icon: CONFIG.SOURCE_TYPES[sourceType]?.icon || '🗄️'
        });

        return fullId;
    },

    parseModifierLine(line, meta) {
        if (!line) return;

        // Remove leading dot if present
        line = line.replace(/^\./, '');

        // .note("...")
        const noteMatch = line.match(/^note\("([^"]*)"\)/);
        if (noteMatch) {
            meta.notes.push(noteMatch[1]);
            return;
        }

        // .example("...") - handle multiline
        const exampleMatch = line.match(/^example\("([\s\S]*)"\)$/);
        if (exampleMatch) {
            meta.code.push(exampleMatch[1]);
            return;
        }

        // .feature(name: TYPE)
        const featureMatch = line.match(/^feature\(\s*(\w+)\s*:\s*(\w+)\s*\)/);
        if (featureMatch) {
            meta.features.push(`${featureMatch[1]}: ${featureMatch[2]}`);
            return;
        }

        // .joins(entity: column)
        const joinsMatch = line.match(/^joins\(\s*(\w+)\s*:\s*(\w+)\s*\)/);
        if (joinsMatch) {
            meta.entities.push({ entity: joinsMatch[1], column: joinsMatch[2] });
            if (!meta.joinKeys) meta.joinKeys = [];
            meta.joinKeys.push(joinsMatch[2]);
            return;
        }

        // .ttl(value)
        const ttlMatch = line.match(/^ttl\(([^)]+)\)/);
        if (ttlMatch) {
            meta.ttl = ttlMatch[1];
            return;
        }

        // .feature(name: TYPE, ttl=value) - with TTL
        const featureTtlMatch = line.match(/^feature\(\s*(\w+)\s*:\s*(\w+)\s*,\s*ttl\s*=\s*([^)]+)\)/);
        if (featureTtlMatch) {
            meta.features.push(`${featureTtlMatch[1]}: ${featureTtlMatch[2]} (TTL: ${featureTtlMatch[3]})`);
            return;
        }
    },

    parseConnection(line, nodes, edges) {
        const parts = line.split('-->').map(p => p.trim());

        for (let i = 0; i < parts.length - 1; i++) {
            const sources = parts[i].split('&').map(s => s.trim());
            const targets = parts[i + 1].split('&').map(t => t.trim());

            sources.forEach(src => {
                targets.forEach(tgt => {
                    const srcId = this.normalizeRef(src);
                    const tgtId = this.normalizeRef(tgt);

                    if (srcId && tgtId && !srcId.startsWith('source:')) {
                        edges.push({ from: srcId, to: tgtId });
                        this.ensureNode(srcId, nodes);
                        this.ensureNode(tgtId, nodes);
                    }
                });
            });
        }
    },

    normalizeRef(ref) {
        const fullMatch = ref.match(/^(entity|fv|streamfv|odfv|service|source):([\w:]+)/);
        if (fullMatch) {
            if (fullMatch[1] === 'source') return `source:${fullMatch[2]}`;
            return `${fullMatch[1]}:${fullMatch[2]}`;
        }

        const shortMatch = ref.match(/(\w+)/);
        if (shortMatch) {
            const id = shortMatch[1];
            const types = ['entity', 'fv', 'streamfv', 'odfv', 'service'];
            for (const type of types) {
                const fullId = `${type}:${id}`;
                if (State.nodeMetadata.has(fullId)) return fullId;
            }
        }
        return null;
    },

    ensureNode(id, nodes) {
        if (nodes.has(id) || id.startsWith('source:')) return;

        const [type, shortId] = id.split(':');
        const config = CONFIG.NODE_TYPES[type];
        if (!config) return;

        nodes.set(id, {
            id,
            type, 
            shortId,
            label: `${config.icon} ${shortId}`,
            color: config.color,
            bpmnType: config.bpmnType,
            x: 0, 
            y: 0
        });
    },

    indexForSearch(id, type, name, label, meta) {
        const item = {
            id,
            type,
            name,
            label: label || name,
            icon: CONFIG.NODE_TYPES[type]?.icon || '•',
            features: meta.features,
            notes: meta.notes
        };

        const buckets = {
            entity: State.feastData.entities,
            fv: State.feastData.featureViews,
            streamfv: State.feastData.streamViews,
            odfv: State.feastData.onDemandViews,
            service: State.feastData.services
        };

        if (buckets[type]) buckets[type].push(item);

        // Index individual features
        if (meta.features && meta.features.length > 0) {
            meta.features.forEach(feat => {
                // FIX: Trim all parts to remove leading/trailing spaces
                const parts = feat.split(':').map(s => s.trim());
                const featName = parts[0];
                const featType = parts[1] || 'Unknown';
                
                State.feastData.features.push({
                    id: `${id}.${featName}`,
                    type: 'feature',
                    name: featName,
                    parentId: id,
                    parentName: name,
                    parentType: type,
                    dataType: featType,
                    icon: '📌'
                });
            });
        }
    },

    resetFeastData() {
        State.feastData = {
            entities: [],
            sources: [],
            featureViews: [],
            streamViews: [],
            onDemandViews: [],
            services: [],
            features: []
        };
    },

    generateBPMNXML(nodes, routedEdges) {
        let xml = `<?xml version="1.0" encoding="UTF-8"?>
<bpmn:definitions xmlns:bpmn="http://www.omg.org/spec/BPMN/20100524/MODEL" 
xmlns:bpmndi="http://www.omg.org/spec/BPMN/20100524/DI" 
xmlns:dc="http://www.omg.org/spec/DD/20100524/DC" 
xmlns:di="http://www.omg.org/spec/DD/20100524/DI" 
id="Definitions_Feast" targetNamespace="http://feast.dev">
<bpmn:process id="FeastProcess" isExecutable="false">
`;

        nodes.forEach(n => {
            const name = n.label.replace(/"/g, '&quot;');
            xml += `<${n.bpmnType} id="${n.id}" name="${name}" />
`;
        });

        routedEdges.forEach((e, i) => {
            xml += `<bpmn:sequenceFlow id="Flow_${i}" sourceRef="${e.from}" targetRef="${e.to}" />
`;
        });

        xml += `</bpmn:process>
<bpmndi:BPMNDiagram id="BPMNDiagram_1">
<bpmndi:BPMNPlane id="BPMNPlane_1" bpmnElement="FeastProcess">
`;

        nodes.forEach(n => {
            xml += `<bpmndi:BPMNShape id="${n.id}_di" bpmnElement="${n.id}">
<dc:Bounds x="${n.x}" y="${n.y}" width="${n.width}" height="${n.height}" />
</bpmndi:BPMNShape>
`;
        });

        routedEdges.forEach((e, i) => {
            if (!e.waypoints || e.waypoints.length < 2) return;

            xml += `<bpmndi:BPMNEdge id="Flow_${i}_di" bpmnElement="Flow_${i}">
`;
            e.waypoints.forEach(wp => {
                xml += `<di:waypoint x="${wp.x}" y="${wp.y}" />
`;
            });
            xml += `</bpmndi:BPMNEdge>
`;
        });

        xml += `</bpmndi:BPMNPlane>
</bpmndi:BPMNDiagram>
</bpmn:definitions>`;

        return xml;
    },

    async parseAndRender() {
        try {
            const { nodes, edges } = this.parse();

            const router = new EdgeRouter(nodes);
            const routedEdges = router.routeAllEdges(edges);

            const xml = this.generateBPMNXML(nodes, routedEdges);

            await State.bpmnModeler.importXML(xml);
            this.applyStyling(nodes);

            if (State.animationEnabled) {
                document.querySelectorAll('.djs-connection').forEach(el => {
                    el.classList.add('flow-animated');
                });
            }

            Search.updateResults();
            
            const dslStatus = $('dslStatus');
            if (dslStatus) {
                dslStatus.textContent = 'Synced';
                dslStatus.style.color = '#10b981';
            }

        } catch (err) {
            console.error('Parse error:', err);
            const dslStatus = $('dslStatus');
            if (dslStatus) {
                dslStatus.textContent = 'Error';
                dslStatus.style.color = '#ef4444';
            }
        }
    },

    applyStyling(nodes) {
        const canvas = State.bpmnModeler.get('canvas');
        const elementRegistry = State.bpmnModeler.get('elementRegistry');

        nodes.forEach(n => {
            const gfx = canvas.getGraphics(n.id);
            if (!gfx) return;

            const shape = gfx.querySelector('rect, circle, path, polygon');
            if (shape) {
                const isHighlighted = State.isHighlighted(n.id);
                shape.style.stroke = n.color;
                shape.style.strokeWidth = isHighlighted ? '4px' : '2px';
                shape.style.fill = isHighlighted ? 
                    Utils.hexToRgba(n.color, 0.2) : 'white';
            }
        });

        elementRegistry.forEach(element => {
            if (element.type !== 'bpmn:SequenceFlow') return;

            const gfx = canvas.getGraphics(element);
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
    }
};
