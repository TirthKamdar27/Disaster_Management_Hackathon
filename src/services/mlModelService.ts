// // ML Model Service for Risk Detection
// export interface RiskPrediction {
//   riskLevel: 0 | 1 | 2 | 3; // 0=No risk, 1=Low, 2=Medium, 3=High
//   confidence: number;
//   svmScore: number;
//   rainScore: number;
//   finalScore: number;
//   features: {
//     temperature: number;
//     rainfall: number;
//     soilMoisture0to7: number;
//     soilMoisture7to28: number;
//     soilMoisture28to100: number;
//     soilMoisture100to255: number;
//   };
// }

// export interface ModelWeights {
//   alpha: number; // SVM weight
//   beta: number;  // Rain forecast weight
// }

// export class MLModelService {
//   private modelWeights: ModelWeights = {
//     alpha: 0.6, // From your optimal fusion weights
//     beta: 0.4
//   };

//   private riskThresholds = {
//     noRisk: 0.25,
//     lowRisk: 0.5,
//     mediumRisk: 0.75
//   };

//   // Simulate your trained SVM model prediction
//   private predictSVM(features: number[]): { prediction: number; probability: number[] } {
//     // This simulates your SVM model behavior
//     // In production, you'd load the actual joblib model
    
//     const [temp, rainNorm, soil1, soil2, soil3, soil4] = features;
//     const rain = rainNorm * 100; // convert back to mm

    
//     // Simulate SVM decision based on your training patterns
//     let riskScore = 0;
    
//     // Temperature factor (extreme temps increase risk)
//     if (temp > 35 || temp < 5) riskScore += 0.2;
    
//     // Rainfall factor (main predictor)
//     if (rain > 50) riskScore += 0.4;
//     else if (rain > 25) riskScore += 0.2;
//     else if (rain > 10) riskScore += 0.1;
    
//     // Soil moisture factors
//     const avgSoilMoisture = (soil1 + soil2 + soil3 + soil4) / 4;
//     if (avgSoilMoisture > 0.8) riskScore += 0.2;
//     else if (avgSoilMoisture > 0.6) riskScore += 0.1;
    
//     // Simulate probability distribution
//     const baseProb = Math.min(riskScore, 0.9);
//     const probabilities = [
//       Math.max(0.1, 1 - baseProb),     // No risk
//       Math.max(0.1, baseProb * 0.3),   // Low risk  
//       Math.max(0.1, baseProb * 0.4),   // Medium risk
//       Math.max(0.1, baseProb * 0.3)    // High risk
//     ];
    
//     // Normalize probabilities
//     const sum = probabilities.reduce((a, b) => a + b, 0);
//     const normalizedProbs = probabilities.map(p => p / sum);
    
//     const prediction = normalizedProbs.indexOf(Math.max(...normalizedProbs));
    
//     return {
//       prediction,
//       probability: normalizedProbs
//     };
//   }

//   // Simulate VAR model for rainfall forecasting
//   private forecastRainfall(historicalData: number[]): number {
//     // This simulates your VAR model for rainfall prediction
//     // In production, you'd use the saved VAR model
    
//     if (historicalData.length === 0) return 0;
    
//     const recent = historicalData.slice(-5); // Last 5 data points
//     const trend = recent.length > 1 ? 
//       (recent[recent.length - 1] - recent[0]) / recent.length : 0;
    
//     const avgRecent = recent.reduce((a, b) => a + b, 0) / recent.length;
    
//     // Simple trend-based forecast (your VAR model would be more sophisticated)
//     const forecast = Math.max(0, avgRecent + trend * 2);
    
//     return forecast;
//   }

//   // Main risk prediction function (your fusion approach)
//   public predictRisk(
//     currentWeather: {
//       temperature: number;
//       precipitation: number;
//       humidity: number;
//     },
//     soilMoisture: {
//       layer0to7: number;
//       layer7to28: number;
//       layer28to100: number;
//       layer100to255: number;
//     },
//     historicalRainfall: number[] = []
//   ): RiskPrediction {
    
//     // Prepare features for SVM (normalized as in your training)
//     const features = [
//       (currentWeather.temperature - 20) / 15, // Normalize temperature
//       currentWeather.precipitation / 100,      // Normalize rainfall
//       soilMoisture.layer0to7,
//       soilMoisture.layer7to28,
//       soilMoisture.layer28to100,
//       soilMoisture.layer100to255
//     ];

//     // Get SVM prediction
//     const svmResult = this.predictSVM(features);
//     const svmScore = svmResult.probability.slice(2).reduce((a, b) => a + b, 0); // High risk probability

//     // Get rainfall forecast
//     const rainForecast = this.forecastRainfall(historicalRainfall);
//     const rainMax = 100; // Your training data's 95th percentile
//     const rainScore = Math.min(rainForecast / rainMax, 1);

//     // Fusion approach (your alpha-beta weighting)
//     const finalScore = (this.modelWeights.alpha * svmScore) + 
//                       (this.modelWeights.beta * rainScore);

//     // Classify risk level using your thresholds
//     let riskLevel: 0 | 1 | 2 | 3;
//     if (finalScore < this.riskThresholds.noRisk) {
//       riskLevel = 0; // No risk
//     } else if (finalScore < this.riskThresholds.lowRisk) {
//       riskLevel = 1; // Low risk
//     } else if (finalScore < this.riskThresholds.mediumRisk) {
//       riskLevel = 2; // Medium risk
//     } else {
//       riskLevel = 3; // High risk
//     }

//     return {
//       riskLevel,
//       confidence: Math.max(...svmResult.probability),
//       svmScore,
//       rainScore,
//       finalScore,
//       features: {
//         temperature: currentWeather.temperature,
//         rainfall: currentWeather.precipitation,
//         soilMoisture0to7: soilMoisture.layer0to7,
//         soilMoisture7to28: soilMoisture.layer7to28,
//         soilMoisture28to100: soilMoisture.layer28to100,
//         soilMoisture100to255: soilMoisture.layer100to255
//       }
//     };
//   }

//   // Update model weights (for fine-tuning)
//   public updateWeights(alpha: number, beta: number): void {
//     this.modelWeights = { alpha, beta };
//   }

//   // Get current model configuration
//   public getModelConfig() {
//     return {
//       weights: this.modelWeights,
//       thresholds: this.riskThresholds,
//       version: '1.0.0',
//       lastUpdated: new Date().toISOString()
//     };
//   }

//   // Batch prediction for multiple locations
//   public batchPredict(locations: Array<{
//     weather: { temperature: number; precipitation: number; humidity: number };
//     soilMoisture: { layer0to7: number; layer7to28: number; layer28to100: number; layer100to255: number };
//     historicalRainfall?: number[];
//   }>): RiskPrediction[] {
//     return locations.map(location => 
//       this.predictRisk(location.weather, location.soilMoisture, location.historicalRainfall)
//     );
//   }
// }

// export const mlModelService = new MLModelService();