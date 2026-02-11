/**
 * Application Configuration
 * Feast Abstraction Layer - Focus on Entities, Feature Views, and Services
 */

const CONFIG = {
    EDITOR: {
        LINE_HEIGHT: 20,
        FONT_SIZE: 13,
        TAB_SIZE: 4
    },
    
    DEBOUNCE_DELAY: 500,
    
    LAYOUT: {
        START_X: 150,
        START_Y: 100,
        COL_WIDTH: 280,
        ROW_HEIGHT: 120,
        PAD_RIGHT: 50,
        PAD_BOTTOM: 50
    },
    
    EDGE_COLOR: '#60a5fa',
    
    // Node type definitions - SOURCES REMOVED from diagram
    NODE_TYPES: {
        entity: { 
            icon: '👤', 
            color: '#8b5cf6', 
            bpmnType: 'bpmn:DataStoreReference',
            label: 'Entity',
            width: 60,
            height: 60,
            column: 0,
            description: 'Primary key entity for feature retrieval'
        },
        fv: { 
            icon: '📊', 
            color: '#10b981', 
            bpmnType: 'bpmn:Task',
            label: 'Feature View',
            width: 140,
            height: 100,
            column: 1,
            description: 'Batch features computed on schedule'
        },
        streamfv: { 
            icon: '⚡', 
            color: '#f59e0b', 
            bpmnType: 'bpmn:Task',
            label: 'Stream Feature View',
            width: 140,
            height: 100,
            column: 1,
            description: 'Real-time features from streaming data'
        },
        odfv: { 
            icon: '🎯', 
            color: '#ec4899', 
            bpmnType: 'bpmn:BusinessRuleTask',
            label: 'On-Demand Feature View',
            width: 140,
            height: 100,
            column: 2,
            description: 'Computed at request time with request data'
        },
        service: { 
            icon: '🚀', 
            color: '#f97316', 
            bpmnType: 'bpmn:ServiceTask',
            label: 'Feature Service',
            width: 140,
            height: 100,
            column: 3,
            description: 'Endpoint for serving features to models'
        }
    },
    
    // Source types - for search/details only, not diagram
    SOURCE_TYPES: {
        postgres: { icon: '🐘', label: 'PostgreSQL', color: '#336791' },
        bigquery: { icon: '🔷', label: 'BigQuery', color: '#4285F4' },
        redshift: { icon: '🔴', label: 'Redshift', color: '#FF9900' },
        snowflake: { icon: '❄️', label: 'Snowflake', color: '#29B5E8' },
        kafka: { icon: '📮', label: 'Kafka', color: '#231F20' },
        kinesis: { icon: '📊', label: 'Kinesis', color: '#FF9900' },
        pubsub: { icon: '📨', label: 'Pub/Sub', color: '#4285F4' },
        parquet: { icon: '📁', label: 'Parquet', color: '#50C878' }
    }
};

Object.freeze(CONFIG);
Object.freeze(CONFIG.NODE_TYPES);
Object.freeze(CONFIG.SOURCE_TYPES);
