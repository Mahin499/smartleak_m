import { useMemo } from 'react';
import { Reading, Sensor, Alert } from '../lib/supabase';
import {
  detectAnomalies,
  predictLeakProbability,
  predictMaintenance,
  predictWaterQuality,
  AnomalyDetectionResult,
  LeakPredictionResult,
  PredictiveMaintenanceResult,
  WaterQualityPrediction,
} from '../lib/ai';

export interface AIAnalysisResult {
  anomalies: Record<string, AnomalyDetectionResult>;
  leakRisks: Record<string, LeakPredictionResult>;
  maintenanceNeeds: Record<string, PredictiveMaintenanceResult>;
  waterQuality: Record<string, WaterQualityPrediction>;
  criticalAlerts: Alert[];
  recommendations: string[];
}

/**
 * Hook to analyze sensor data using AI algorithms
 */
export function useAIAnalysis(
  sensors: Sensor[],
  readings: Reading[],
  alerts: Alert[]
): AIAnalysisResult {
  return useMemo(() => {
    const anomalies: Record<string, AnomalyDetectionResult> = {};
    const leakRisks: Record<string, LeakPredictionResult> = {};
    const maintenanceNeeds: Record<string, PredictiveMaintenanceResult> = {};
    const waterQuality: Record<string, WaterQualityPrediction> = {};
    const recommendations: string[] = [];
    const thresholds = getUserThresholds();

    // Analyze each sensor
    for (const sensor of sensors) {
      const sensorReadings = readings.filter(r => r.sensor_id === sensor.sensor_id);
      const latestReading = sensorReadings[0];

      if (!latestReading) continue;

      // Run AI algorithms
      anomalies[sensor.sensor_id] = detectAnomalies(
        latestReading,
        sensorReadings.slice(1),
        thresholds
      );

      leakRisks[sensor.sensor_id] = predictLeakProbability(latestReading, sensorReadings.slice(1), sensor);

      maintenanceNeeds[sensor.sensor_id] = predictMaintenance(sensorReadings, sensor);

      waterQuality[sensor.sensor_id] = predictWaterQuality(latestReading);

      // Generate recommendations
      if (leakRisks[sensor.sensor_id].riskLevel !== 'low') {
        recommendations.push(
          `${sensor.sensor_name}: ${leakRisks[sensor.sensor_id].recommendedAction}`
        );
      }

      if (maintenanceNeeds[sensor.sensor_id].maintenanceUrgency !== 'normal') {
        recommendations.push(
          `${sensor.sensor_name} - Maintenance: ${maintenanceNeeds[sensor.sensor_id].maintenanceUrgency}`
        );
      }
    }

    // Filter critical alerts
    const criticalAlerts = alerts.filter(
      a => a.severity === 'critical' && !a.resolved && !a.acknowledged
    );

    return {
      anomalies,
      leakRisks,
      maintenanceNeeds,
      waterQuality,
      criticalAlerts,
      recommendations,
    };
  }, [sensors, readings, alerts]);
}

function getUserThresholds(): Record<string, number> {
  try {
    const stored = localStorage.getItem('smartleak_thresholds');
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (e) {
    console.error('Error reading thresholds:', e);
  }

  return {};
}

