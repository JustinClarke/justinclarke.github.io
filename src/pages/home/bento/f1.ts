/**
 * data/f1.ts the canned numbers that drive the F1 telemetry widget's demo.
 *
 * Fits in: useF1Telemetry seeds the widget's pipeline log with these lines.
 * Note:    pure data, no logic.
 */
export const INITIAL_PIPELINE_LOGS = [
  '[13:49:10] [DuckDB] Ingesting telemetry.parquet',
  '[13:49:11] [dbt] Running model - stg_f1_telemetry (2.4M)',
  '[13:49:12] [dbt] SUCCESS - Created stg_f1_telemetry',
  '[13:49:13] [XGBoost] Running pace prediction model...',
  '[13:49:14] [Fabric] Syncing Gold tables to Lakehouse',
];
