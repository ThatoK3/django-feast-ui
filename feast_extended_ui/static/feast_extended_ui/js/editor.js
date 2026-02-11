/**
 * Editor Module
 * Updated with Feast abstraction-focused DSL
 */

const Editor = {
    getDefaultContent() {
        return `# Feast Registry Statistics:
#   Data Sources: 9
#   Entities: 2
#   Feature Views: 6 (6 batch, 0 on-demand, 0 stream)
#   Feature Services: 2
#   Total Features: 0
#   Generated: 2026-02-09T04:55:52.610055

# ============================================
# DATA SOURCES
# ============================================
# Sources are backing infrastructure, not shown in diagram
# Click in search to see connection details

# Data sources exist in registry (search to view details)

# ============================================
# ENTITIES
# ============================================

entity:patient["Patient"]
    .note("Primary join key: patient_id")
    .note("Value type: STRING")
    .note("Healthcare patient identifier linking all data sources")

entity:__dummy["  Dummy"]
    .note("Primary join key: __dummy_id")
    .note("Value type: VALUETYPE.UNKNOWN")

# ============================================
# FEATURE VIEWS
# ============================================

fv:clinical_statistics["Clinical Statistics"]
    .note("TTL: 365d")
    .joins(patient: patient_id)
    .ttl(365d)
    .feature(avg_glucose_level: FLOAT64)  # Double-precision floating point
    .feature(bmi: FLOAT64)  # Double-precision floating point
    .feature(blood_pressure_systolic: INT64)  # 64-bit integer
    .note("Tags: source=postgresql")
    .example("df = store.get_historical_features("
        entity_df=entity_data,
        features=[\"clinical_statistics:feature_name\"])")

fv:computed_risk_metrics["Computed Risk Metrics"]
    .note("TTL: 30d")
    .joins(patient: patient_id)
    .ttl(30d)
    .feature(risk_score: INT64)  # 64-bit integer
    .feature(age_group: STRING)  # Categorical text value
    .feature(condition_count: INT64)  # 64-bit integer
    .feature(has_multiple_conditions: INT64)  # 64-bit integer
    .feature(days_since_stroke: INT64)  # 64-bit integer
    .feature(event_timestamp: UNIXTIMESTAMP)  # Unix epoch timestamp
    .note("Tags: source=spark")
    .example("df = store.get_historical_features("
        entity_df=entity_data,
        features=[\"computed_risk_metrics:feature_name\"])")

fv:hospitalization_metrics["Hospitalization Metrics"]
    .note("TTL: 730d")
    .joins(patient: patient_id)
    .ttl(730d)
    .feature(was_hospitalized: INT64)  # 64-bit integer
    .feature(days_since_admission: INT64)  # 64-bit integer
    .feature(is_currently_admitted: INT64)  # 64-bit integer
    .feature(department: STRING)  # Categorical text value
    .feature(discharge_status: STRING)  # Categorical text value
    .feature(admission_date: UNIXTIMESTAMP)  # Unix epoch timestamp
    .feature(event_timestamp: UNIXTIMESTAMP)  # Unix epoch timestamp
    .note("Tags: source=mssql")
    .example("df = store.get_historical_features("
        entity_df=entity_data,
        features=[\"hospitalization_metrics:feature_name\"])")

fv:lifestyle_factors["Lifestyle Factors"]
    .note("TTL: 180d")
    .joins(patient: patient_id)
    .ttl(180d)
    .feature(smoking_status: STRING)  # Categorical text value
    .feature(exercise_frequency: STRING)  # Categorical text value
    .feature(alcohol_consumption: STRING)  # Categorical text value
    .feature(diet_type: STRING)  # Categorical text value
    .feature(stress_level: STRING)  # Categorical text value
    .note("Tags: source=minio-s3")
    .example("df = store.get_historical_features("
        entity_df=entity_data,
        features=[\"lifestyle_factors:feature_name\"])")

fv:medical_conditions["Medical Conditions"]
    .note("TTL: 3650d")
    .joins(patient: patient_id)
    .ttl(3650d)
    .feature(hypertension: INT64)  # 64-bit integer
    .feature(heart_disease: INT64)  # 64-bit integer
    .feature(diabetes: INT64)  # 64-bit integer
    .feature(stroke_occurred: INT64)  # 64-bit integer
    .feature(stroke_probability: FLOAT64)  # Double-precision floating point
    .feature(stroke_severity: STRING)  # Categorical text value
    .feature(recovery_status: STRING)  # Categorical text value
    .note("Tags: is_target=true, source=minio-s3")
    .example("df = store.get_historical_features("
        entity_df=entity_data,
        features=[\"medical_conditions:feature_name\"])")

fv:patient_demographics["Patient Demographics"]
    .note("TTL: 3650d")
    .joins(patient: patient_id)
    .ttl(3650d)
    .feature(age: INT64)  # 64-bit integer
    .feature(gender: STRING)  # Categorical text value
    .feature(blood_type: STRING)  # Categorical text value
    .feature(healthcare_region: STRING)  # Categorical text value
    .feature(insurance_type: STRING)  # Categorical text value
    .feature(event_timestamp: UNIXTIMESTAMP)  # Unix epoch timestamp
    .note("Tags: source=mongodb")
    .example("df = store.get_historical_features("
        entity_df=entity_data,
        features=[\"patient_demographics:feature_name\"])")

# ============================================
# FEATURE SERVICES
# ============================================
# Services aggregate features from multiple views for serving

service:stroke_risk_v1["Stroke Risk V1"]
    .note("Stroke risk prediction features v1. Selected 12 features from 6 different data sources. PostgreSQL, MinIO S3, Spark, MongoDB, MSSQL aggregated via Feast.")
    .note("Total features: 0")
    .note("Tags: version=1.0, model=xgboost, status=production")
    .example("features = store.get_online_features("
        feature_service=\"stroke_risk_v1\",
        entity_rows=[entity_rows])")

service:stroke_risk_high_confidence["Stroke Risk High Confidence"]
    .note("High-confidence model using more features for critical cases")
    .note("Total features: 0")
    .note("Tags: version=2.0-beta, model=ensemble, status=experimental")
    .example("features = store.get_online_features("
        feature_service=\"stroke_risk_high_confidence\",
        entity_rows=[entity_rows])")

# ============================================
# ENTITY → FEATURE VIEW CONNECTIONS
# ============================================
# Feature services are shown in search/panel but not connected with arrows

entity:patient --> fv:clinical_statistics & fv:computed_risk_metrics & fv:hospitalization_metrics & fv:lifestyle_factors & fv:medical_conditions & fv:patient_demographics

# Note: Feature services are shown in search and panels
# but not connected with arrows in the diagram
# ============================================
# ALL FEATURES (For Search Index)
# ============================================
# These features are indexed for search but not shown in diagram

# clinical_statistics.avg_glucose_level : FLOAT64
# clinical_statistics.bmi : FLOAT64
# clinical_statistics.blood_pressure_systolic : INT64
# computed_risk_metrics.risk_score : INT64
# computed_risk_metrics.age_group : STRING
# computed_risk_metrics.condition_count : INT64
# computed_risk_metrics.has_multiple_conditions : INT64
# computed_risk_metrics.days_since_stroke : INT64
# computed_risk_metrics.event_timestamp : UNIXTIMESTAMP
# hospitalization_metrics.was_hospitalized : INT64
# hospitalization_metrics.days_since_admission : INT64
# hospitalization_metrics.is_currently_admitted : INT64
# hospitalization_metrics.department : STRING
# hospitalization_metrics.discharge_status : STRING
# hospitalization_metrics.admission_date : UNIXTIMESTAMP
# hospitalization_metrics.event_timestamp : UNIXTIMESTAMP
# lifestyle_factors.smoking_status : STRING
# lifestyle_factors.exercise_frequency : STRING
# lifestyle_factors.alcohol_consumption : STRING
# lifestyle_factors.diet_type : STRING
# lifestyle_factors.stress_level : STRING
# medical_conditions.hypertension : INT64
# medical_conditions.heart_disease : INT64
# medical_conditions.diabetes : INT64
# medical_conditions.stroke_occurred : INT64
# medical_conditions.stroke_probability : FLOAT64
# medical_conditions.stroke_severity : STRING
# medical_conditions.recovery_status : STRING
# patient_demographics.age : INT64
# patient_demographics.gender : STRING
# patient_demographics.blood_type : STRING
# patient_demographics.healthcare_region : STRING
# patient_demographics.insurance_type : STRING
# patient_demographics.event_timestamp : UNIXTIMESTAMP`;
    },
    
    init() {
        $('dslInput').value = this.getDefaultContent();
        this.updateLineNumbers();
    },
    
    handleTab(e) {
        if (e.key !== 'Tab') return;
        
        e.preventDefault();
        const input = e.target;
        const start = input.selectionStart;
        const end = input.selectionEnd;
        
        input.value = input.value.substring(0, start) + 
                      '    ' + 
                      input.value.substring(end);
        input.selectionStart = input.selectionEnd = start + 4;
    },
    
    syncScroll() {
        $('lineNumbers').scrollTop = $('dslInput').scrollTop;
    },
    
    updateLineNumbers() {
        const lines = $('dslInput').value.split('\n');
        const html = lines.map((_, i) => 
            `<span class="line-num">${i + 1}</span>`
        ).join('');
        
        $('lineNumbers').innerHTML = html;
    }
};
