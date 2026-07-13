// import React, { useState, useEffect } from 'react';
// import { Brain, Zap, TrendingUp, Settings, Download, RefreshCw } from 'lucide-react';
// import { mlModelService, RiskPrediction } from '../services/mlModelService';

// interface MLModelDashboardProps {
//   onNavigate: (section: string) => void;
// }

// const MLModelDashboard: React.FC<MLModelDashboardProps> = ({ onNavigate }) => {
//   const [modelConfig, setModelConfig] = useState(mlModelService.getModelConfig());
//   const [testPrediction, setTestPrediction] = useState<RiskPrediction | null>(null);
//   const [loading, setLoading] = useState(false);

//   const runTestPrediction = () => {
//     setLoading(true);
    
//     // Test with sample data
//     const testWeather = {
//       temperature: 28.5,
//       precipitation: 45.2,
//       humidity: 85
//     };
    
//     const testSoilMoisture = {
//       layer0to7: 0.7,
//       layer7to28: 0.6,
//       layer28to100: 0.5,
//       layer100to255: 0.4
//     };
    
//     const testHistoricalRain = [12.5, 8.3, 15.7, 22.1, 35.8, 45.2];
    
//     setTimeout(() => {
//       const prediction = mlModelService.predictRisk(testWeather, testSoilMoisture, testHistoricalRain);
//       setTestPrediction(prediction);
//       setLoading(false);
//     }, 1000);
//   };

//   const updateModelWeights = (alpha: number, beta: number) => {
//     mlModelService.updateWeights(alpha, beta);
//     setModelConfig(mlModelService.getModelConfig());
//     alert(`Model weights updated!\nSVM Weight (α): ${alpha}\nRain Weight (β): ${beta}`);
//   };

//   const getRiskLevelText = (level: number): string => {
//     const levels = ['No Risk', 'Low Risk', 'Medium Risk', 'High Risk'];
//     return levels[level] || 'Unknown';
//   };

//   const getRiskColor = (level: number): string => {
//     const colors = ['text-green-600', 'text-yellow-600', 'text-orange-600', 'text-red-600'];
//     return colors[level] || 'text-gray-400';
//   };

//   return (
//     <div className="p-6 space-y-6">
//       {/* Header */}
//       <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg shadow-xl shadow-black/50 p-6">
//         <div className="flex items-center justify-between">
//           <div>
//             <h2 className="text-3xl font-bold mb-2 flex items-center">
//               <Brain className="h-8 w-8 mr-3" />
//               ML Model Dashboard
//             </h2>
//             <p className="text-purple-100">
//               SVM + VAR Fusion Model for Flood Risk Prediction
//             </p>
//           </div>
//           <button
//             onClick={runTestPrediction}
//             disabled={loading}
//             className="flex items-center space-x-2 px-6 py-3 bg-gray-900/60 backdrop-blur-sm border border-gray-800 bg-opacity-20 hover:bg-opacity-30 rounded-lg transition-all"
//           >
//             <Zap className={`h-5 w-5 ${loading ? 'animate-pulse' : ''}`} />
//             <span>{loading ? 'Running...' : 'Test Prediction'}</span>
//           </button>
//         </div>
//       </div>

//       {/* Model Configuration */}
//       <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
//         <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-xl shadow-black/50 p-6">
//           <h3 className="text-lg font-semibold text-gray-100 mb-4 flex items-center">
//             <Settings className="h-5 w-5 mr-2" />
//             Model Configuration
//           </h3>
          
//           <div className="space-y-4">
//             <div>
//               <label className="block text-sm font-medium text-gray-300 mb-2">
//                 Fusion Weights (α + β = 1.0)
//               </label>
//               <div className="grid grid-cols-2 gap-4">
//                 <div>
//                   <label className="text-xs text-gray-400">SVM Weight (α)</label>
//                   <div className="text-2xl font-bold text-blue-600">
//                     {modelConfig.weights.alpha.toFixed(2)}
//                   </div>
//                 </div>
//                 <div>
//                   <label className="text-xs text-gray-400">Rain Weight (β)</label>
//                   <div className="text-2xl font-bold text-green-600">
//                     {modelConfig.weights.beta.toFixed(2)}
//                   </div>
//                 </div>
//               </div>
//             </div>

//             <div>
//               <label className="block text-sm font-medium text-gray-300 mb-2">
//                 Risk Thresholds
//               </label>
//               <div className="space-y-2 text-sm">
//                 <div className="flex justify-between">
//                   <span>No Risk:</span>
//                   <span className="font-mono">{'< ' + modelConfig.thresholds.noRisk}</span>
//                 </div>
//                 <div className="flex justify-between">
//                   <span>Low Risk:</span>
//                   <span className="font-mono">
//                     {modelConfig.thresholds.noRisk} - {modelConfig.thresholds.lowRisk}
//                   </span>
//                 </div>
//                 <div className="flex justify-between">
//                   <span>Medium Risk:</span>
//                   <span className="font-mono">
//                     {modelConfig.thresholds.lowRisk} - {modelConfig.thresholds.mediumRisk}
//                   </span>
//                 </div>
//                 <div className="flex justify-between">
//                   <span>High Risk:</span>
//                   <span className="font-mono">{'> ' + modelConfig.thresholds.mediumRisk}</span>
//                 </div>
//               </div>
//             </div>

//             <div className="flex space-x-2">
//               <button
//                 onClick={() => updateModelWeights(0.7, 0.3)}
//                 className="px-3 py-2 bg-blue-100 text-blue-700 rounded text-sm hover:bg-blue-200"
//               >
//                 SVM Focus (0.7/0.3)
//               </button>
//               <button
//                 onClick={() => updateModelWeights(0.5, 0.5)}
//                 className="px-3 py-2 bg-gray-800 text-gray-300 rounded text-sm hover:bg-gray-200"
//               >
//                 Balanced (0.5/0.5)
//               </button>
//               <button
//                 onClick={() => updateModelWeights(0.3, 0.7)}
//                 className="px-3 py-2 bg-green-100 text-green-700 rounded text-sm hover:bg-green-200"
//               >
//                 Rain Focus (0.3/0.7)
//               </button>
//             </div>
//           </div>
//         </div>

//         {/* Test Prediction Results */}
//         <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-xl shadow-black/50 p-6">
//           <h3 className="text-lg font-semibold text-gray-100 mb-4 flex items-center">
//             <TrendingUp className="h-5 w-5 mr-2" />
//             Test Prediction Results
//           </h3>
          
//           {testPrediction ? (
//             <div className="space-y-4">
//               <div className="text-center">
//                 <div className={`text-3xl font-bold ${getRiskColor(testPrediction.riskLevel)}`}>
//                   {getRiskLevelText(testPrediction.riskLevel)}
//                 </div>
//                 <div className="text-sm text-gray-400">
//                   Confidence: {(testPrediction.confidence * 100).toFixed(1)}%
//                 </div>
//               </div>

//               <div className="grid grid-cols-2 gap-4 text-sm">
//                 <div>
//                   <label className="text-gray-400">SVM Score</label>
//                   <div className="font-bold">{testPrediction.svmScore.toFixed(3)}</div>
//                 </div>
//                 <div>
//                   <label className="text-gray-400">Rain Score</label>
//                   <div className="font-bold">{testPrediction.rainScore.toFixed(3)}</div>
//                 </div>
//                 <div>
//                   <label className="text-gray-400">Final Score</label>
//                   <div className="font-bold text-purple-600">{testPrediction.finalScore.toFixed(3)}</div>
//                 </div>
//                 <div>
//                   <label className="text-gray-400">Risk Level</label>
//                   <div className="font-bold">{testPrediction.riskLevel}</div>
//                 </div>
//               </div>

//               <div>
//                 <label className="block text-sm font-medium text-gray-300 mb-2">
//                   Input Features
//                 </label>
//                 <div className="bg-gray-800/50 rounded p-3 text-xs space-y-1">
//                   <div>Temperature: {testPrediction.features.temperature}°C</div>
//                   <div>Rainfall: {testPrediction.features.rainfall}mm</div>
//                   <div>Soil Moisture (0-7cm): {testPrediction.features.soilMoisture0to7.toFixed(2)}</div>
//                   <div>Soil Moisture (7-28cm): {testPrediction.features.soilMoisture7to28.toFixed(2)}</div>
//                 </div>
//               </div>
//             </div>
//           ) : (
//             <div className="text-center py-8 text-gray-500">
//               <Brain className="h-12 w-12 mx-auto mb-3 opacity-50" />
//               <p>Click "Test Prediction" to run the ML model</p>
//             </div>
//           )}
//         </div>
//       </div>

//       {/* Model Information */}
//       <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-xl shadow-black/50 p-6">
//         <h3 className="text-lg font-semibold text-gray-100 mb-4">Model Architecture</h3>
        
//         <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
//           <div className="text-center p-4 bg-blue-50 rounded-lg">
//             <Brain className="h-8 w-8 text-blue-600 mx-auto mb-2" />
//             <h4 className="font-semibold text-blue-900">SVM Classifier</h4>
//             <p className="text-sm text-blue-700">
//               Support Vector Machine with linear kernel for risk classification
//             </p>
//           </div>
          
//           <div className="text-center p-4 bg-green-50 rounded-lg">
//             <TrendingUp className="h-8 w-8 text-green-600 mx-auto mb-2" />
//             <h4 className="font-semibold text-green-900">VAR Forecasting</h4>
//             <p className="text-sm text-green-700">
//               Vector Autoregression for rainfall prediction
//             </p>
//           </div>
          
//           <div className="text-center p-4 bg-purple-50 rounded-lg">
//             <Zap className="h-8 w-8 text-purple-600 mx-auto mb-2" />
//             <h4 className="font-semibold text-purple-900">Fusion Model</h4>
//             <p className="text-sm text-purple-700">
//               Weighted combination of SVM and rainfall predictions
//             </p>
//           </div>
//         </div>

//         <div className="mt-6 p-4 bg-gray-800/50 rounded-lg">
//           <h4 className="font-medium text-gray-100 mb-2">Model Details</h4>
//           <div className="text-sm text-gray-400 space-y-1">
//             <p><strong>Version:</strong> {modelConfig.version}</p>
//             <p><strong>Last Updated:</strong> {new Date(modelConfig.lastUpdated).toLocaleString()}</p>
//             <p><strong>Features:</strong> Temperature, Rainfall, Soil Moisture (4 layers)</p>
//             <p><strong>Output:</strong> 4-level risk classification (0-3)</p>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default MLModelDashboard;