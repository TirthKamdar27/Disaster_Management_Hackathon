export interface RiskPrediction {
    riskLevel: 0 | 1 | 2 | 3;
    finalScore: number;
    svmScore: number;
    rainScore: number;
}
export declare function fetchFloodRisk(lat: number, lon: number): Promise<RiskPrediction>;
