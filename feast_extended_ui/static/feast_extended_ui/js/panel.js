/**
 * Panel Module
 * Enhanced with comprehensive notebook integration examples
 */

const Panel = {
    open(nodeId) {
        console.log('Panel.open called with:', nodeId);
        
        const actualId = nodeId.includes('.') ? 
            nodeId.split('.')[0] : nodeId;
        
        const meta = State.nodeMetadata.get(actualId);
        if (!meta) {
            console.error('No metadata found for:', actualId);
            return;
        }
        
        // Handle sources differently - show in panel but not diagram
        if (actualId.startsWith('source:')) {
            this.renderSourcePanel(meta, actualId);
            return;
        }
        
        const config = CONFIG.NODE_TYPES[meta.type];
        if (!config) {
            console.error('No config found for type:', meta.type);
            return;
        }
        
        this.renderHeader(meta, actualId, config);
        this.renderContent(meta, config);
        
        const panel = $('detailPanel');
        if (!panel) {
            console.error('detailPanel element not found');
            return;
        }
        
        panel.classList.add('open');
        panel.setAttribute('aria-hidden', 'false');
        console.log('Panel opened successfully');
    },
    
    renderSourcePanel(meta, sourceId) {
        const parts = sourceId.split(':');
        if (parts.length < 3) {
            console.error('Invalid source ID:', sourceId);
            return;
        }
        
        const sourceType = parts[1];
        const name = parts[2];
        const sourceConfig = CONFIG.SOURCE_TYPES[sourceType] || 
                            { icon: '🗄️', label: 'Data Source', color: '#666' };
        
        $('detailType').textContent = sourceConfig.label;
        $('detailType').style.background = Utils.hexToRgba(sourceConfig.color, 0.3);
        $('detailType').style.color = sourceConfig.color;
        $('detailTitle').textContent = name;
        
        let content = `
            <div class="detail-section">
                <div class="detail-section-title">🔌 Connection Info</div>
                <div class="code-block">
                    <div class="code-header"><span>Source Definition</span></div>
                    <pre># In your feature_store.yaml
${sourceType}_source:
    type: ${sourceType}
    name: ${name}
    # Connection details configured separately</pre>
                </div>
            </div>
        `;
        
        if (meta.notes?.length > 0) {
            content += `
                <div class="detail-section">
                    <div class="detail-section-title">📚 Description</div>
                    <p style="color: #e2e8f0; line-height: 1.6;">
                        ${meta.notes.join('<br>')}
                    </p>
                </div>
            `;
        }
        
        content += `
            <div class="detail-section">
                <div class="detail-section-title">🔗 Used By</div>
                <p style="color: #94a3b8;">
                    Sources are backing data for feature views. 
                    Check feature view details to see data lineage.
                </p>
            </div>
        `;
        
        const detailContent = $('detailContent');
        if (detailContent) detailContent.innerHTML = content;
        
        const panel = $('detailPanel');
        if (panel) {
            panel.classList.add('open');
            panel.setAttribute('aria-hidden', 'false');
        }
    },
    
    renderHeader(meta, nodeId, config) {
        const detailType = $('detailType');
        const detailTitle = $('detailTitle');
        
        if (detailType) {
            detailType.textContent = config.label || meta.type;
            detailType.style.background = Utils.hexToRgba(config.color || '#666', 0.3);
            detailType.style.color = config.color || '#fff';
        }
        
        if (detailTitle) {
            detailTitle.textContent = nodeId.split(':')[1];
        }
    },
    
    renderContent(meta, config) {
        const sections = [];
        
        // Description section
        if (meta.notes?.length > 0) {
            sections.push(this.renderDescription(meta.notes));
        }
        
        // Entity-specific sections
        if (meta.type === 'entity') {
            sections.push(this.renderEntityUsage(meta));
        }
        
        // Feature View sections
        if (['fv', 'streamfv', 'odfv'].includes(meta.type)) {
            sections.push(this.renderFeatureViewDetails(meta));
            sections.push(this.renderFeatureSchema(meta));
            sections.push(this.renderFeatureViewCodeExamples(meta));
        }
        
        // Service sections
        if (meta.type === 'service') {
            sections.push(this.renderServiceDetails(meta));
            sections.push(this.renderServiceUsage(meta));
        }
        
        // DSL line reference
        const dslLine = this.renderDSLLine(meta.dslLine);
        if (dslLine) sections.push(dslLine);
        
        const detailContent = $('detailContent');
        if (detailContent) {
            detailContent.innerHTML = sections.join('');
        }
    },
    
    renderDescription(notes) {
        const formatted = notes.map(note => 
            `<p style="margin-bottom: 8px; line-height: 1.6; color: #e2e8f0;">
                ${note.replace(/#([^#]+)#/g, '<strong style="color: #f97316;">$1</strong>')
                      .replace(/\*([^\*]+)\*/g, '<em style="color: #64748b;">$1</em>')}
            </p>`
        ).join('');
        
        return `
            <div class="detail-section">
                <div class="detail-section-title">📚 Description</div>
                <div style="background: rgba(255,255,255,0.03); border-radius: 8px; padding: 16px; border: 1px solid var(--border-color);">
                    ${formatted}
                </div>
            </div>`;
    },
    
    renderEntityUsage(meta) {
    const entityId = meta.entityType;
    
    // Find entity data to get linked feature views
    const entityData = State.feastData.entities.find(e => e.id === `entity:${entityId}`);
    const linkedFVs = entityData?.linkedFeatureViews || [];
    
    let linkedFVsHtml = '';
    if (linkedFVs.length > 0) {
        linkedFVsHtml = `
            <div class="detail-section-title" style="margin-top: 16px;">🔗 Linked Feature Views (${linkedFVs.length})</div>
            <div style="display: flex; flex-direction: column; gap: 8px;">
                ${linkedFVs.map(fv => `
                    <div class="linked-fv-item" data-id="${fv.id}" style="
                        background: rgba(255,255,255,0.03); 
                        padding: 12px; 
                        border-radius: 8px; 
                        border: 1px solid var(--border-color);
                        cursor: pointer;
                        transition: all 0.2s;
                    " onmouseover="this.style.background='rgba(255,255,255,0.06)'" 
                       onmouseout="this.style.background='rgba(255,255,255,0.03)'"
                       onclick="Panel.open('${fv.id}')">
                        <div style="display: flex; align-items: center; gap: 8px;">
                            <span>${fv.label || fv.name}</span>
                            <span style="font-size: 11px; padding: 2px 8px; background: rgba(16, 185, 129, 0.2); color: #34d399; border-radius: 4px;">
                                ${fv.type === 'fv' ? 'Batch' : fv.type === 'streamfv' ? 'Stream' : 'On-Demand'}
                            </span>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    } else {
        linkedFVsHtml = `
            <div class="detail-section-title" style="margin-top: 16px;">🔗 Linked Feature Views</div>
            <p style="color: #94a3b8;">No feature views linked to this entity.</p>
        `;
    }

    return `
        <div class="detail-section">
            <div class="detail-section-title">🔑 Join Key</div>
            <div class="code-block">
                <pre>entity = Entity(
    name="${meta.entityType}",
    join_keys=["${meta.joinKeys?.[0] || meta.entityType + '_id'}"],
    value_type=ValueType.STRING
)</pre>
            </div>
            
            ${linkedFVsHtml}
            
            <div class="detail-section-title" style="margin-top: 16px;">📖 Notebook Usage</div>
            <div class="code-block">
                <div class="code-header"><span>Get Features for Entity</span></div>
                <pre># Get historical features for training
entity_df = pd.DataFrame({
    "${meta.entityType}_id": ["user_1", "user_2"],
    "event_timestamp": [datetime.now(), datetime.now()]
})

feature_df = store.get_historical_features(
    entity_df=entity_df,
    features=[
        "user_demographics:age",
        "user_transactions:total_spend"
    ]
).to_df()</pre>
            </div>
        </div>`;
},
    renderFeatureViewDetails(meta) {
        const typeLabel = meta.type === 'fv' ? 'Batch' : 
                         meta.type === 'streamfv' ? 'Streaming' : 'On-Demand';
        
        return `
            <div class="detail-section">
                <div class="detail-section-title">⚙️ Configuration</div>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 16px;">
                    <div style="background: rgba(255,255,255,0.03); padding: 12px; border-radius: 8px;">
                        <div style="font-size: 11px; color: var(--text-secondary); text-transform: uppercase;">Type</div>
                        <div style="font-weight: 600; color: #e2e8f0;">${typeLabel}</div>
                    </div>
                    <div style="background: rgba(255,255,255,0.03); padding: 12px; border-radius: 8px;">
                        <div style="font-size: 11px; color: var(--text-secondary); text-transform: uppercase;">Online Store</div>
                        <div style="font-weight: 600; color: ${meta.online ? '#10b981' : '#ef4444'};">
                            ${meta.online ? '✓ Enabled' : '✗ Disabled'}
                        </div>
                    </div>
                    <div style="background: rgba(255,255,255,0.03); padding: 12px; border-radius: 8px;">
                        <div style="font-size: 11px; color: var(--text-secondary); text-transform: uppercase;">Batch Store</div>
                        <div style="font-weight: 600; color: ${meta.batch ? '#10b981' : '#ef4444'};">
                            ${meta.batch ? '✓ Enabled' : '✗ Disabled'}
                        </div>
                    </div>
                    <div style="background: rgba(255,255,255,0.03); padding: 12px; border-radius: 8px;">
                        <div style="font-size: 11px; color: var(--text-secondary); text-transform: uppercase;">TTL</div>
                        <div style="font-weight: 600; color: #e2e8f0;">${meta.ttl || 'No TTL'}</div>
                    </div>
                </div>
            </div>`;
    },
    
    renderFeatureSchema(meta) {
        if (!meta.features?.length) return '';
    
    const items = meta.features.map(feat => {
        // FIX: Trim all parts to remove leading/trailing spaces
        const parts = feat.split(':').map(s => s.trim());
        const name = parts[0];
        const type = parts[1]?.split(' ')[0] || 'Unknown'; // Extract type, ignore TTL
        const ttl = feat.includes('TTL') ? 
            `<span style="color: #f59e0b; font-size: 10px;">⏱ ${feat.match(/TTL: ([^)]+)/)?.[1] || ''}</span>` : '';
        
        return `
            <div class="feature-item">
                <div style="display: flex; align-items: center; gap: 8px;">
                    <span class="feature-name">${name}</span>
                    ${ttl}
                </div>
                <span class="feature-type">${type}</span>
            </div>`;
    }).join('');
    
    return `
        <div class="detail-section">
            <div class="detail-section-title">📊 Schema (${meta.features.length} features)</div>
            <div class="feature-list">${items}</div>
        </div>`;
    },
    
    renderFeatureViewCodeExamples(meta) {
        const viewName = meta.viewName;
        const entityRef = meta.entities?.[0]?.entity || 'user';
        const joinKey = meta.entities?.[0]?.column || `${entityRef}_id`;
        
        const examples = [];
        
        // Online retrieval
        if (meta.online) {
            const featureList = meta.features?.slice(0, 2).map(f => {
                const featName = f.split(':')[0].trim();
                return `"${viewName}:${featName}"`;
            }).join(',\n        ') || `"${viewName}:feature_name"`;
            
            examples.push({
                title: '🚀 Online Retrieval (Real-time)',
                code: `from feast import FeatureStore

store = FeatureStore(repo_path=".")

# Get latest features for prediction
features = store.get_online_features(
    features=[
        ${featureList}
    ],
    entity_rows=[{"${joinKey}": "entity_123"}]
).to_dict()

# Use in model prediction
model.predict(features)`
            });
        }
        
        // Historical retrieval
        if (meta.batch) {
            const featureArray = meta.features?.slice(0, 3).map(f => {
                const featName = f.split(':')[0].trim();
                return `"${viewName}:${featName}"`;
            }) || ['"feature_1"', '"feature_2"', '"feature_3"'];
            
            examples.push({
                title: '📚 Historical Retrieval (Training)',
                code: `from feast import FeatureStore
import pandas as pd
from datetime import datetime, timedelta

store = FeatureStore(repo_path=".")

# Entity dataframe with timestamps
entity_df = pd.DataFrame({
    "${joinKey}": ["entity_1", "entity_2", "entity_3"],
    "event_timestamp": [
        datetime.now() - timedelta(days=1),
        datetime.now() - timedelta(days=2),
        datetime.now() - timedelta(days=3)
    ]
})

# Get point-in-time correct features
training_df = store.get_historical_features(
    entity_df=entity_df,
    features=[${featureArray.join(', ')}]
).to_df()

# Train model
model.fit(training_df)`
            });
        }
        
        // Streaming specific
        if (meta.type === 'streamfv') {
            examples.push({
                title: '⚡ Streaming Ingestion',
                code: `from feast import FeatureStore
from datetime import datetime

store = FeatureStore(repo_path=".")

# Push streaming event
store.push(
    push_source_name="${viewName}_push_source",
    df=streaming_df,
    to=PushMode.ONLINE  # or PushMode.OFFLINE
)`
            });
            
            examples.push({
                title: '🔄 Materialize Incremental',
                code: `# Update online store with latest batch
store.materialize_incremental(
    end_date=datetime.now(),
    feature_views=["${viewName}"]
)`
            });
        }
        
        // On-demand specific
        if (meta.type === 'odfv') {
            examples.push({
                title: '🎯 On-Demand Transformation',
                code: `from feast import FeatureStore
from feast.on_demand_feature_view import on_demand_feature_view
from feast.types import Float64

@on_demand_feature_view(
    sources={
        'input': "${meta.entities?.[0]?.entity || 'user'}_stats"
    },
    schema=[Field(name="transformed", dtype=Float64)],
    mode="python"
)
def ${viewName}(inputs):
    # Transform at request time
    return {
        "transformed": inputs["input"] * 2
    }`
            });
        }
        
        const examplesHtml = examples.map((ex, idx) => `
            <div class="code-block" style="margin-bottom: 16px;">
                <div class="code-header">
                    <span>${ex.title}</span>
                    <button class="copy-btn" onclick="Panel.copyCode(this)">Copy</button>
                </div>
                <pre>${Utils.escapeHtml(ex.code)}</pre>
            </div>
        `).join('');
        
        return `
            <div class="detail-section">
                <div class="detail-section-title">🐍 Notebook Examples</div>
                ${examplesHtml}
            </div>`;
    },
    
    renderServiceDetails(meta) {
        const features = meta.featureViews?.length || 0;
        
        return `
            <div class="detail-section">
                <div class="detail-section-title">⚙️ Service Configuration</div>
                <div style="background: rgba(255,255,255,0.03); padding: 16px; border-radius: 8px; margin-bottom: 16px;">
                    <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                        <span style="color: var(--text-secondary);">Feature Views</span>
                        <span style="color: #e2e8f0; font-weight: 600;">${features} views</span>
                    </div>
                    <div style="display: flex; justify-content: space-between;">
                        <span style="color: var(--text-secondary);">Total Features</span>
                        <span style="color: #e2e8f0; font-weight: 600;">
                            ${meta.features?.length || 'All (*)'} features
                        </span>
                    </div>
                </div>
            </div>`;
    },
    
    renderServiceUsage(meta) {
        const serviceName = meta.serviceName;
        
        return `
            <div class="detail-section">
                <div class="detail-section-title">🚀 Using in Production</div>
                
                <div class="code-block" style="margin-bottom: 16px;">
                    <div class="code-header"><span>REST API Client</span></div>
                    <pre>import requests

response = requests.post(
    "http://feast-server:6566/get-online-features",
    json={
        "feature_service": "${serviceName}",
        "entities": {"user_id": ["user_123"]}
    }
)

features = response.json()</pre>
                </div>
                
                <div class="code-block" style="margin-bottom: 16px;">
                    <div class="code-header"><span>Python SDK</span></div>
                    <pre>from feast import FeatureStore

store = FeatureStore(repo_path=".")

# Online prediction
features = store.get_online_features(
    feature_service="${serviceName}",
    entity_rows=[{"user_id": "user_123"}]
).to_dict()

# Historical training
df = store.get_historical_features(
    entity_df=training_entities,
    feature_service="${serviceName}"
).to_df()</pre>
                </div>
                
                <div class="code-block">
                    <div class="code-header"><span>Feature References</span></div>
                    <pre># All features in this service
features = [
${meta.features?.map(f => `    "${f}"`).join(',\n') || '    # All features from associated views'}
]</pre>
                </div>
            </div>
            
            <div class="detail-section">
                <div class="detail-section-title">🔗 Associated Feature Views</div>
                <div style="display: flex; flex-direction: column; gap: 8px;">
                    ${meta.featureViews?.map(fv => `
                        <div style="background: rgba(255,255,255,0.03); padding: 12px; border-radius: 8px; border: 1px solid var(--border-color);">
                            <div style="font-weight: 600; color: #e2e8f0;">${fv}</div>
                        </div>
                    `).join('') || '<span style="color: var(--text-secondary);">No specific views configured (uses wildcards)</span>'}
                </div>
            </div>`;
    },
    
    renderDSLLine(lineNum) {
        if (!lineNum) return '';
        
        const lines = $('dslInput')?.value?.split('\n') || [];
        if (lineNum > lines.length) return '';
        
        return `
            <div class="detail-section">
                <div class="detail-section-title">📝 DSL Definition (Line ${lineNum})</div>
                <div class="code-block">
                    <pre style="color: #64748b;">${Utils.escapeHtml(lines[lineNum - 1])}</pre>
                </div>
            </div>`;
    },
    
    close() {
        const panel = $('detailPanel');
        if (panel) {
            panel.classList.remove('open');
            panel.setAttribute('aria-hidden', 'true');
        }
    },
    
    copyCode(btn) {
        const code = btn.closest('.code-block')?.querySelector('pre')?.textContent;
        if (code) {
            navigator.clipboard.writeText(code);
            btn.textContent = 'Copied!';
            setTimeout(() => btn.textContent = 'Copy', 2000);
        }
    }
};
