// src/services/mlApi.ts

export interface RiskPrediction {
  riskLevel: 0 | 1 | 2 | 3;
  finalScore: number;
  svmScore: number;
  rainScore: number;
}

const API_BASE = "http://localhost:5000";

export async function fetchFloodRisk(
  lat: number,
  lon: number
): Promise<RiskPrediction> {
  const res = await fetch(`${API_BASE}/api/ml/risk`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ lat, lon }),
  });

  if (!res.ok) {
    throw new Error("Failed to fetch ML flood risk");
  }

  return res.json();
}
