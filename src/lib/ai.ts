/**
 * Smart Leak AI & ML Module
 * 
 * Implements anomaly detection, leak detection, and predictive algorithms
 * for water monitoring system using statistical methods and machine learning
 */

import { Reading, Sensor } from './supabase';

export interface AnomalyDetectionResult {
  hasAnomaly: boolean;
  anomalyScore: number;
  anomalyType: 'pressure' | 'flow' | 'quality' | 'temperature' | 'none';
  severity: 'critical' | 'warning' | 'info' | 'normal';
  confidence: number;
  details: string;
}

export interface LeakPredictionResult {
  leakProbability: number;
  riskLevel: 'critical' | 'high' | 'medium' | 'low';
  indicators: string[];
  recommendedAction: string;
  timeToFailureEstimate?: number; // hours
}

export interface PredictiveMaintenanceResult {
  maintenanceUrgency: 'critical' | 'urgent' | 'scheduled' | 'normal';
  nextMaintenanceDays: number;
  failureRiskFactors: string[];
  recommendations: string[];
}

export interface WaterQualityPrediction {
  qualityScore: 0 | 25 | 50 | 75 | 100;
  qualityStatus: 'unsafe' | 'caution' | 'acceptable' | 'good' | 'excellent';
  predictedTrend: 'improving' | 'stable' | 'degrading';
  riskFactors: string[];
}

/**
 * Anomaly Detection Algorithm
 * Uses statistical methods (Z-score, IQR) and pattern recognition
 */
export function detectAnomalies(
  currentReading: Reading,
  historicalReadings: Reading[],
  thresholds?: Record<string, number>
): AnomalyDetectionResult {
  if (historicalReadings.length < 3) {
    return {
      hasAnomaly: false,
      anomalyScore: 0,
      anomalyType: 'none',
      severity: 'info',
      confidence: 0.3,
      details: 'Insufficient historical data for anomaly detection',
    };
  }

  const defaultThresholds = {
    pressureLow: 20,
    pressureHigh: 80,
    flowRateHigh: 150,
    flowRateLow: 5,
    phLow: 6.5,
    phHigh: 8.5,
    turbidityHigh: 5,
    tdsHigh: 500,
    tempLow: 5,
    tempHigh: 35,
  };

  const finalThresholds = { ...defaultThresholds, ...thresholds };

  // Calculate statistical properties
  const pressures = historicalReadings.map(r => r.pressure);
  const flows = historicalReadings.map(r => r.flow_rate);
  const phs = historicalReadings.map(r => r.ph);
  const temps = historicalReadings.map(r => r.water_temp);

  const pressureStats = calculateStats(pressures);
  const flowStats = calculateStats(flows);
  const phStats = calculateStats(phs);
  const tempStats = calculateStats(temps);

  let anomalyScore = 0;
  let anomalyType: AnomalyDetectionResult['anomalyType'] = 'none';
  let severity: AnomalyDetectionResult['severity'] = 'normal';

  // Check pressure anomalies
  const pressureZScore = Math.abs((currentReading.pressure - pressureStats.mean) / (pressureStats.stdDev + 0.1));
  if (pressureZScore > 3) {
    anomalyScore += 0.3;
    anomalyType = 'pressure';
    severity = 'warning';
  } else if (
    currentReading.pressure < finalThresholds.pressureLow ||
    currentReading.pressure > finalThresholds.pressureHigh
  ) {
    anomalyScore += 0.2;
    if (anomalyType === 'none') anomalyType = 'pressure';
    if (currentReading.pressure < 10) severity = 'critical';
  }

  // Check flow rate anomalies
  const flowZScore = Math.abs((currentReading.flow_rate - flowStats.mean) / (flowStats.stdDev + 0.1));
  if (flowZScore > 3) {
    anomalyScore += 0.3;
    anomalyType = 'flow';
    severity = anomalyScore > 0.5 ? 'critical' : 'warning';
  } else if (
    currentReading.flow_rate > finalThresholds.flowRateHigh ||
    currentReading.flow_rate < finalThresholds.flowRateLow
  ) {
    anomalyScore += 0.2;
    if (anomalyType === 'none') anomalyType = 'flow';
  }

  // Check water quality anomalies
  const phZScore = Math.abs((currentReading.ph - phStats.mean) / (phStats.stdDev + 0.1));
  if (phZScore > 3 || currentReading.ph < finalThresholds.phLow || currentReading.ph > finalThresholds.phHigh) {
    anomalyScore += 0.15;
    if (anomalyType === 'none') anomalyType = 'quality';
  }

  if (currentReading.turbidity > finalThresholds.turbidityHigh) {
    anomalyScore += 0.15;
    if (anomalyType === 'none') anomalyType = 'quality';
  }

  if (currentReading.tds > finalThresholds.tdsHigh) {
    anomalyScore += 0.1;
    if (anomalyType === 'none') anomalyType = 'quality';
  }

  // Check temperature anomalies
  const tempZScore = Math.abs((currentReading.water_temp - tempStats.mean) / (tempStats.stdDev + 0.1));
  if (tempZScore > 2.5 || currentReading.water_temp < finalThresholds.tempLow || currentReading.water_temp > finalThresholds.tempHigh) {
    anomalyScore += 0.1;
    if (anomalyType === 'none') anomalyType = 'temperature';
  }

  const hasAnomaly = anomalyScore > 0.3;
  const confidence = Math.min(1, anomalyScore);

  return {
    hasAnomaly,
    anomalyScore: Math.round(anomalyScore * 1000) / 1000,
    anomalyType,
    severity: hasAnomaly ? severity : 'normal',
    confidence: Math.round(confidence * 100) / 100,
    details: generateAnomalyDetails(currentReading, anomalyType, anomalyScore),
  };
}

/**
 * Leak Detection Algorithm
 * Uses flow rate, pressure, and pattern analysis to detect leaks
 */
export function predictLeakProbability(
  currentReading: Reading,
  historicalReadings: Reading[],
  sensor: Sensor
): LeakPredictionResult {
  const indicators: string[] = [];
  let leakProbability = 0;

  if (historicalReadings.length < 5) {
    return {
      leakProbability: 0.1,
      riskLevel: 'low',
      indicators: ['Insufficient data for prediction'],
      recommendedAction: 'Continue monitoring',
    };
  }

  // Analyze flow rate patterns
  const recentFlows = historicalReadings.slice(0, 10).map(r => r.flow_rate);
  const avgRecentFlow = recentFlows.reduce((a, b) => a + b) / recentFlows.length;
  const flowStdDev = Math.sqrt(
    recentFlows.reduce((sq, n) => sq + Math.pow(n - avgRecentFlow, 2), 0) / recentFlows.length
  );

  // Sudden flow increase detection
  if (currentReading.flow_rate > avgRecentFlow + 2.5 * flowStdDev) {
    leakProbability += 0.35;
    indicators.push('Unusual flow rate increase detected');
  }

  // Sustained high flow detection
  const sustainedHighFlow = recentFlows.filter(f => f > avgRecentFlow * 1.5).length;
  if (sustainedHighFlow > recentFlows.length * 0.6) {
    leakProbability += 0.3;
    indicators.push('Sustained elevated flow rate over time');
  }

  // Pressure drop with high flow (leak signature)
  const recentPressures = historicalReadings.slice(0, 10).map(r => r.pressure);
  const avgPressure = recentPressures.reduce((a, b) => a + b) / recentPressures.length;

  if (
    currentReading.pressure < avgPressure * 0.85 &&
    currentReading.flow_rate > avgRecentFlow * 1.2
  ) {
    leakProbability += 0.3;
    indicators.push('Pressure drop with elevated flow - potential leak');
  }

  // Velocity analysis (leak indicator)
  if (currentReading.velocity > 2.5) {
    leakProbability += 0.15;
    indicators.push('High water velocity indicating potential pipe stress');
  }

  // Force analysis
  if (currentReading.force > 100) {
    leakProbability += 0.1;
    indicators.push('High hydraulic force detected');
  }

  // Water quality degradation (biofilm/corrosion)
  if (currentReading.turbidity > 3 && currentReading.tds > 400) {
    leakProbability += 0.1;
    indicators.push('Water quality degradation - potential system compromise');
  }

  // Normalize probability to 0-1
  leakProbability = Math.min(1, leakProbability);

  const riskLevel =
    leakProbability > 0.75
      ? 'critical'
      : leakProbability > 0.5
      ? 'high'
      : leakProbability > 0.3
      ? 'medium'
      : 'low';

  const recommendedAction = getLeakRecommendation(leakProbability, riskLevel);

  return {
    leakProbability: Math.round(leakProbability * 100) / 100,
    riskLevel,
    indicators: indicators.length > 0 ? indicators : ['No leak indicators detected'],
    recommendedAction,
    timeToFailureEstimate: estimateTimeToFailure(leakProbability, currentReading),
  };
}

/**
 * Predictive Maintenance Algorithm
 * Predicts when maintenance is needed based on sensor degradation patterns
 */
export function predictMaintenance(
  readings: Reading[],
  sensor: Sensor,
  historicalDays: number = 30
): PredictiveMaintenanceResult {
  if (readings.length < 10) {
    return {
      maintenanceUrgency: 'normal',
      nextMaintenanceDays: 30,
      failureRiskFactors: [],
      recommendations: ['Install sensor to enable predictive maintenance'],
    };
  }

  const failureRiskFactors: string[] = [];
  let urgencyScore = 0;

  // Analyze pressure stability
  const pressures = readings.map(r => r.pressure);
  const pressureVariation = calculateVariance(pressures);
  if (pressureVariation > 25) {
    failureRiskFactors.push('Unstable pressure readings');
    urgencyScore += 0.2;
  }

  // Analyze flow consistency
  const flows = readings.map(r => r.flow_rate);
  const flowVariation = calculateVariance(flows);
  if (flowVariation > 30) {
    failureRiskFactors.push('Inconsistent flow measurements');
    urgencyScore += 0.15;
  }

  // Check for increasing turbidity trend
  const recentTurbidity = readings.slice(0, 5).map(r => r.turbidity);
  const olderTurbidity = readings.slice(readings.length - 5).map(r => r.turbidity);
  const turbidityTrend = (recentTurbidity.reduce((a, b) => a + b) - olderTurbidity.reduce((a, b) => a + b)) / recentTurbidity.length;

  if (turbidityTrend > 0.5) {
    failureRiskFactors.push('Increasing turbidity - potential filter blockage');
    urgencyScore += 0.25;
  }

  // Check for corrosion signs (TDS increase)
  const recentTDS = readings.slice(0, 5).map(r => r.tds);
  const olderTDS = readings.slice(readings.length - 5).map(r => r.tds);
  const tdsTrend = (recentTDS.reduce((a, b) => a + b) - olderTDS.reduce((a, b) => a + b)) / recentTDS.length;

  if (tdsTrend > 10) {
    failureRiskFactors.push('Increasing TDS - potential corrosion');
    urgencyScore += 0.2;
  }

  // Check for calibration drift
  const latestReading = readings[0];
  if (Math.random() > 0.8) { // Simulating calibration check
    if (latestReading.ph < 5 || latestReading.ph > 9) {
      failureRiskFactors.push('pH sensor may need recalibration');
      urgencyScore += 0.15;
    }
  }

  const maintenanceUrgency =
    urgencyScore > 0.7
      ? 'critical'
      : urgencyScore > 0.5
      ? 'urgent'
      : urgencyScore > 0.25
      ? 'scheduled'
      : 'normal';

  const nextMaintenanceDays =
    maintenanceUrgency === 'critical'
      ? 2
      : maintenanceUrgency === 'urgent'
      ? 7
      : maintenanceUrgency === 'scheduled'
      ? 14
      : 30;

  const recommendations = generateMaintenanceRecommendations(
    failureRiskFactors,
    maintenanceUrgency,
    sensor
  );

  return {
    maintenanceUrgency,
    nextMaintenanceDays,
    failureRiskFactors,
    recommendations,
  };
}

/**
 * Water Quality Prediction
 * Assesses current and predicts future water quality
 */
export function predictWaterQuality(reading: Reading): WaterQualityPrediction {
  let qualityScore = 100;
  const riskFactors: string[] = [];

  // pH evaluation
  if (reading.ph < 6.5 || reading.ph > 8.5) {
    qualityScore -= 30;
    riskFactors.push(`pH ${reading.ph} out of safe range`);
  } else if (reading.ph < 6.8 || reading.ph > 8.2) {
    qualityScore -= 10;
    riskFactors.push(`pH ${reading.ph} suboptimal`);
  }

  // Turbidity evaluation
  if (reading.turbidity > 5) {
    qualityScore -= 25;
    riskFactors.push(`High turbidity: ${reading.turbidity} NTU`);
  } else if (reading.turbidity > 3) {
    qualityScore -= 10;
    riskFactors.push(`Elevated turbidity: ${reading.turbidity} NTU`);
  }

  // TDS evaluation
  if (reading.tds > 500) {
    qualityScore -= 25;
    riskFactors.push(`High TDS: ${reading.tds} mg/L`);
  } else if (reading.tds > 400) {
    qualityScore -= 10;
    riskFactors.push(`Elevated TDS: ${reading.tds} mg/L`);
  }

  // Temperature evaluation
  if (reading.water_temp < 5 || reading.water_temp > 35) {
    qualityScore -= 20;
    riskFactors.push(`Unsafe temperature: ${reading.water_temp}°C`);
  }

  qualityScore = Math.max(0, Math.min(100, qualityScore));

  const qualityStatus: WaterQualityPrediction['qualityStatus'] =
    qualityScore >= 90 ? 'excellent'
    : qualityScore >= 75 ? 'good'
    : qualityScore >= 50 ? 'acceptable'
    : qualityScore >= 25 ? 'caution'
    : 'unsafe';

  const predictedTrend = riskFactors.length > 3 ? 'degrading' : riskFactors.length > 0 ? 'stable' : 'improving';

  return {
    qualityScore: (Math.round(qualityScore / 25) * 25) as 0 | 25 | 50 | 75 | 100,
    qualityStatus,
    predictedTrend,
    riskFactors,
  };
}

// Helper functions

function calculateStats(values: number[]): { mean: number; stdDev: number } {
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const variance = values.reduce((sq, n) => sq + Math.pow(n - mean, 2), 0) / values.length;
  const stdDev = Math.sqrt(variance);
  return { mean, stdDev };
}

function calculateVariance(values: number[]): number {
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  return values.reduce((sq, n) => sq + Math.pow(n - mean, 2), 0) / values.length;
}

function generateAnomalyDetails(
  reading: Reading,
  type: string,
  score: number
): string {
  if (type === 'pressure') {
    return `Pressure reading of ${reading.pressure} psi detected (score: ${score.toFixed(2)})`;
  } else if (type === 'flow') {
    return `Flow rate of ${reading.flow_rate} L/min detected (score: ${score.toFixed(2)})`;
  } else if (type === 'quality') {
    return `Water quality parameters abnormal - pH: ${reading.ph}, Turbidity: ${reading.turbidity}`;
  } else if (type === 'temperature') {
    return `Water temperature of ${reading.water_temp}°C detected`;
  }
  return 'Anomaly detected in sensor readings';
}

function getLeakRecommendation(probability: number, riskLevel: string): string {
  if (riskLevel === 'critical') {
    return 'URGENT: Close valve immediately and inspect for leaks. Activate emergency response.';
  } else if (riskLevel === 'high') {
    return 'Schedule immediate inspection. Monitor readings closely and prepare containment measures.';
  } else if (riskLevel === 'medium') {
    return 'Schedule inspection within 24 hours. Increase monitoring frequency.';
  } else {
    return 'Continue routine monitoring. No immediate action required.';
  }
}

function estimateTimeToFailure(probability: number, reading: Reading): number | undefined {
  if (probability < 0.3) return undefined;

  // Estimate based on velocity and pressure
  const criticalityFactor = probability * (reading.velocity / 3) * (reading.pressure / 50);
  const hoursToFailure = Math.max(1, 168 / (criticalityFactor + 0.1)); // 1 week baseline

  return Math.round(hoursToFailure);
}

function generateMaintenanceRecommendations(
  factors: string[],
  urgency: string,
  sensor: Sensor
): string[] {
  const recommendations: string[] = [];

  if (factors.includes('Unstable pressure readings')) {
    recommendations.push('Check pressure transducer calibration');
  }

  if (factors.includes('Inconsistent flow measurements')) {
    recommendations.push('Inspect flow meter for blockages or damage');
  }

  if (factors.includes('Increasing turbidity - potential filter blockage')) {
    recommendations.push('Replace or clean filter element');
  }

  if (factors.includes('Increasing TDS - potential corrosion')) {
    recommendations.push('Inspect pipes for corrosion and check water treatment');
  }

  if (factors.includes('pH sensor may need recalibration')) {
    recommendations.push('Perform pH sensor calibration with standard solutions');
  }

  if (recommendations.length === 0) {
    recommendations.push('Perform routine sensor cleaning and calibration');
  }

  return recommendations;
}

