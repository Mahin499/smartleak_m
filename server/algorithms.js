/**
 * Simple algorithms for demo purposes.
 * Keep lightweight and dependency-free so backend runs with `node` only.
 */

function mean(arr) {
  if (!arr.length) return 0;
  return arr.reduce((s, v) => s + v, 0) / arr.length;
}

function std(arr) {
  const m = mean(arr);
  return Math.sqrt(mean(arr.map(v => (v - m) * (v - m))));
}

function detectAnomalies(current, historical = []) {
  // Basic z-score on pressure and flow_rate and abrupt change checks
  if (!historical || historical.length < 3) {
    return {
      hasAnomaly: false,
      anomalyScore: 0,
      anomalyType: 'none',
      severity: 'info',
      confidence: 0.3,
      details: 'insufficient history',
    };
  }

  const pressures = historical.map(r => r.pressure || 0);
  const flows = historical.map(r => r.flow_rate || 0);

  const pressureZ = std(pressures) === 0 ? 0 : (current.pressure - mean(pressures)) / std(pressures);
  const flowZ = std(flows) === 0 ? 0 : (current.flow_rate - mean(flows)) / std(flows);

  const anomalyScore = Math.max(Math.abs(pressureZ), Math.abs(flowZ));

  if (anomalyScore > 4) {
    return {
      hasAnomaly: true,
      anomalyScore,
      anomalyType: Math.abs(pressureZ) > Math.abs(flowZ) ? 'pressure' : 'flow',
      severity: 'critical',
      confidence: 0.95,
      details: 'Extreme deviation from baseline',
    };
  }

  if (anomalyScore > 2) {
    return {
      hasAnomaly: true,
      anomalyScore,
      anomalyType: Math.abs(pressureZ) > Math.abs(flowZ) ? 'pressure' : 'flow',
      severity: 'warning',
      confidence: 0.8,
      details: 'Significant deviation from baseline',
    };
  }

  // Check sudden drop in flow indicating possible leak
  const last = historical[0] || {};
  if (last.flow_rate && current.flow_rate < last.flow_rate * 0.5) {
    return {
      hasAnomaly: true,
      anomalyScore: 3,
      anomalyType: 'flow',
      severity: 'warning',
      confidence: 0.75,
      details: 'Sudden flow drop - possible leak',
    };
  }

  return {
    hasAnomaly: false,
    anomalyScore: 0,
    anomalyType: 'none',
    severity: 'normal',
    confidence: 0.5,
    details: 'normal',
  };
}

function predictLeakProbability(current, historical = []) {
  const recent = historical.slice(0, 5);
  const flows = recent.map(r => r.flow_rate || 0);
  const avg = mean(flows) || current.flow_rate || 0;
  const diff = avg ? (avg - current.flow_rate) / avg : 0;
  const probability = Math.max(0, Math.min(1, diff));
  const riskLevel = probability > 0.6 ? 'critical' : probability > 0.3 ? 'high' : probability > 0.1 ? 'medium' : 'low';
  return { leakProbability: Math.round(probability * 100) / 100, riskLevel, indicators: [], recommendedAction: riskLevel === 'low' ? 'monitor' : 'inspect' };
}

function predictMaintenance(historical = []) {
  // Simple heuristic: if variance of pressure high => maintenance
  if (!historical || historical.length < 3) return { maintenanceUrgency: 'normal', nextMaintenanceDays: 90, failureRiskFactors: [], recommendations: [] };
  const pressures = historical.map(r => r.pressure || 0);
  const s = std(pressures);
  if (s > 10) return { maintenanceUrgency: 'urgent', nextMaintenanceDays: 3, failureRiskFactors: ['pressure_variance'], recommendations: ['inspect pressure regulators'] };
  if (s > 4) return { maintenanceUrgency: 'scheduled', nextMaintenanceDays: 14, failureRiskFactors: ['pressure_fluctuations'], recommendations: ['schedule inspection'] };
  return { maintenanceUrgency: 'normal', nextMaintenanceDays: 90, failureRiskFactors: [], recommendations: [] };
}

module.exports = { detectAnomalies, predictLeakProbability, predictMaintenance };
