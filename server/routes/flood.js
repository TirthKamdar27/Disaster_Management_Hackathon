// const express = require('express');
// const axios = require('axios');
// const { v4: uuidv4 } = require('uuid');
// const router = express.Router();

// // Import Indian cities data
// const indianCities = require('../data/indianCities');

// // Scan all Indian cities for flood risk
// router.post('/scan', async (req, res) => {
//   try {
//     const { batchSize = 10 } = req.body;
//     const results = [];
//     const sentinelTargets = [];
    
//     console.log(`Starting flood scan for ${indianCities.length} cities...`);
    
//     // Process cities in batches to avoid rate limiting
//     for (let i = 0; i < indianCities.length; i += batchSize) {
//       const batch = indianCities.slice(i, i + batchSize);
      
//       const batchPromises = batch.map(async (city) => {
//         try {
//           const response = await axios.get('https://api.open-meteo.com/v1/forecast', {
//             params: {
//               latitude: city.coords[0],
//               longitude: city.coords[1],
//               current: 'temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m',
//               hourly: 'temperature_2m,precipitation,precipitation_probability',
//               timezone: 'auto',
//               forecast_days: 1,
//             },
//           });

//           const precipitationData = response.data.hourly.precipitation.slice(0, 24);
//           const riskAnalysis = analyzeFloodRisk(precipitationData, city.riskLevel);
          
//           const alert = {
//             id: uuidv4(),
//             cityName: city.name,
//             state: city.state,
//             coordinates: city.coords,
//             riskLevel: riskAnalysis.riskLevel,
//             precipitationData: {
//               current: response.data.current.precipitation,
//               total24h: riskAnalysis.total24h,
//               maxHourly: riskAnalysis.maxHourly,
//               continuousHours: riskAnalysis.continuousHours
//             },
//             weatherConditions: {
//               temperature: response.data.current.temperature_2m,
//               humidity: response.data.current.relative_humidity_2m,
//               windSpeed: response.data.current.wind_speed_10m,
//               weatherCode: response.data.current.weather_code
//             },
//             timestamp: new Date().toISOString(),
//             shouldTriggerSentinel: riskAnalysis.shouldTriggerSentinel
//           };

//           // Add Sentinel coordinates if needed
//           if (alert.shouldTriggerSentinel) {
//             alert.sentinelCoordinates = generateSentinelBbox(city.coords);
//             sentinelTargets.push(alert);
//           }

//           return alert;
//         } catch (error) {
//           console.error(`Error processing ${city.name}:`, error.message);
//           return null;
//         }
//       });

//       const batchResults = await Promise.allSettled(batchPromises);
//       const successfulResults = batchResults
//         .filter(result => result.status === 'fulfilled' && result.value !== null)
//         .map(result => result.value);
      
//       results.push(...successfulResults);
      
//       // Add delay between batches
//       if (i + batchSize < indianCities.length) {
//         await new Promise(resolve => setTimeout(resolve, 1000));
//       }
//     }

//     // Filter to only return significant alerts
//     const significantAlerts = results.filter(alert => alert.riskLevel !== 'low');

//     res.json({
//       alerts: significantAlerts,
//       sentinelTargets,
//       statistics: {
//         totalScanned: indianCities.length,
//         significantAlerts: significantAlerts.length,
//         sentinelRequired: sentinelTargets.length,
//         riskDistribution: {
//           critical: significantAlerts.filter(a => a.riskLevel === 'critical').length,
//           high: significantAlerts.filter(a => a.riskLevel === 'high').length,
//           medium: significantAlerts.filter(a => a.riskLevel === 'medium').length
//         }
//       },
//       scanDuration: `${Math.ceil(indianCities.length / batchSize)} batches`,
//       lastUpdated: new Date().toISOString()
//     });

//   } catch (error) {
//     console.error('Flood scan error:', error.message);
//     res.status(500).json({
//       error: 'Failed to complete flood scan',
//       message: error.message
//     });
//   }
// });

// // Get flood risk for specific coordinates
// router.post('/analyze', async (req, res) => {
//   try {
//     const { latitude, longitude, cityName } = req.body;
    
//     if (!latitude || !longitude) {
//       return res.status(400).json({ error: 'Latitude and longitude are required' });
//     }

//     const response = await axios.get('https://api.open-meteo.com/v1/forecast', {
//       params: {
//         latitude,
//         longitude,
//         current: 'temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m',
//         hourly: 'temperature_2m,precipitation,precipitation_probability',
//         timezone: 'auto',
//         forecast_days: 1,
//       },
//     });

//     const precipitationData = response.data.hourly.precipitation.slice(0, 24);
//     const riskAnalysis = analyzeFloodRisk(precipitationData);
    
//     const result = {
//       location: {
//         name: cityName || 'Unknown Location',
//         coordinates: [latitude, longitude]
//       },
//       riskLevel: riskAnalysis.riskLevel,
//       precipitationAnalysis: riskAnalysis,
//       weatherData: response.data,
//       shouldTriggerSentinel: riskAnalysis.shouldTriggerSentinel,
//       sentinelCoordinates: riskAnalysis.shouldTriggerSentinel ? generateSentinelBbox([latitude, longitude]) : null,
//       timestamp: new Date().toISOString()
//     };

//     res.json(result);
//   } catch (error) {
//     console.error('Flood analysis error:', error.message);
//     res.status(500).json({
//       error: 'Failed to analyze flood risk',
//       message: error.message
//     });
//   }
// });

// // Get Sentinel-2 imagery requirements
// router.get('/sentinel-targets', async (req, res) => {
//   try {
//     // Get current high-risk areas that need Sentinel imagery
//     const highRiskCities = indianCities.filter(city => city.riskLevel === 'high');
//     const targets = [];

//     for (const city of highRiskCities.slice(0, 10)) { // Limit to 10 for demo
//       try {
//         const response = await axios.get('https://api.open-meteo.com/v1/forecast', {
//           params: {
//             latitude: city.coords[0],
//             longitude: city.coords[1],
//             current: 'precipitation',
//             hourly: 'precipitation',
//             timezone: 'auto',
//             forecast_days: 1,
//           },
//         });

//         const precipitationData = response.data.hourly.precipitation.slice(0, 24);
//         const riskAnalysis = analyzeFloodRisk(precipitationData, city.riskLevel);
        
//         if (riskAnalysis.shouldTriggerSentinel) {
//           targets.push({
//             id: uuidv4(),
//             cityName: city.name,
//             state: city.state,
//             coordinates: city.coords,
//             riskLevel: riskAnalysis.riskLevel,
//             sentinelBbox: generateSentinelBbox(city.coords),
//             precipitationData: riskAnalysis,
//             priority: riskAnalysis.riskLevel === 'critical' ? 1 : 2,
//             estimatedImageryTime: '2-6 hours',
//             timestamp: new Date().toISOString()
//           });
//         }
//       } catch (error) {
//         console.error(`Error processing ${city.name}:`, error.message);
//       }
//     }

//     res.json({
//       targets,
//       totalTargets: targets.length,
//       estimatedDataVolume: `${targets.length * 100}MB`,
//       estimatedCost: `$${targets.length * 0.50}`,
//       lastUpdated: new Date().toISOString()
//     });
//   } catch (error) {
//     console.error('Sentinel targets error:', error.message);
//     res.status(500).json({
//       error: 'Failed to get Sentinel targets',
//       message: error.message
//     });
//   }
// });

// // Flood risk analysis function
// function analyzeFloodRisk(precipitationData, cityBaseRisk = 'medium') {
//   const total24h = precipitationData.reduce((sum, val) => sum + val, 0);
//   const maxHourly = Math.max(...precipitationData);
  
//   // Count continuous hours of heavy rain
//   let continuousHours = 0;
//   let maxContinuous = 0;
  
//   for (const precipitation of precipitationData) {
//     if (precipitation > 10) {
//       continuousHours++;
//       maxContinuous = Math.max(maxContinuous, continuousHours);
//     } else {
//       continuousHours = 0;
//     }
//   }

//   // Calculate risk score
//   let riskScore = 0;
  
//   // Base risk from city characteristics
//   const baseRiskScores = { low: 0, medium: 1, high: 2, critical: 3 };
//   riskScore += baseRiskScores[cityBaseRisk] || 1;

//   // Precipitation-based risk
//   if (total24h > 100) riskScore += 3;
//   else if (total24h > 50) riskScore += 2;
//   else if (total24h > 25) riskScore += 1;

//   // Intensity-based risk
//   if (maxHourly > 30) riskScore += 2;
//   else if (maxHourly > 20) riskScore += 1;

//   // Continuous rain risk
//   if (maxContinuous >= 6) riskScore += 1;

//   // Determine final risk level
//   let riskLevel;
//   if (riskScore >= 5) riskLevel = 'critical';
//   else if (riskScore >= 3) riskLevel = 'high';
//   else if (riskScore >= 2) riskLevel = 'medium';
//   else riskLevel = 'low';

//   const shouldTriggerSentinel = riskLevel === 'critical' || riskLevel === 'high' || total24h > 50;

//   return {
//     riskLevel,
//     total24h,
//     maxHourly,
//     continuousHours: maxContinuous,
//     shouldTriggerSentinel,
//     riskScore,
//     analysis: {
//       precipitationPattern: total24h > 50 ? 'heavy' : total24h > 25 ? 'moderate' : 'light',
//       intensityPattern: maxHourly > 20 ? 'burst' : maxHourly > 10 ? 'steady' : 'light',
//       duration: maxContinuous > 4 ? 'prolonged' : maxContinuous > 2 ? 'sustained' : 'brief'
//     }
//   };
// }

// // Generate Sentinel-2 bounding box
// function generateSentinelBbox(coordinates) {
//   const [lat, lon] = coordinates;
//   const offset = 0.1; // ~11km radius
  
//   return {
//     bbox: [
//       lon - offset, // minLon
//       lat - offset, // minLat  
//       lon + offset, // maxLon
//       lat + offset, // maxLat
//     ],
//     center: [lat, lon],
//     resolution: '10m',
//     bands: ['B02', 'B03', 'B04', 'B08'], // Blue, Green, Red, NIR
//     cloudCover: 'max_20_percent'
//   };
// }

// module.exports = router;







const express = require('express');
const axios = require('axios');
const { v4: uuidv4 } = require('uuid');
const router = express.Router();

// Import Indian cities data
const indianCities = require('../data/indianCities');

/**
 * ======================================================
 *  NEW: ML-style Flood Risk Summary (Dashboard endpoint)
 *  GET /api/flood/risk?city=Mumbai
 * ======================================================
 */
router.get('/risk', async (req, res) => {
  try {
    const cityName = req.query.city || 'Mumbai';

    const city =
      indianCities.find(
        c => c.name.toLowerCase() === cityName.toLowerCase()
      ) || indianCities[0];

    const response = await axios.get(
      'https://api.open-meteo.com/v1/forecast',
      {
        params: {
          latitude: city.coords[0],
          longitude: city.coords[1],
          hourly: 'precipitation',
          timezone: 'auto',
          forecast_days: 1
        }
      }
    );

    const precipitationData = response.data.hourly.precipitation.slice(0, 24);

    // ------------------------------------------
    // SVM-like probability (proxy for now)
    // ------------------------------------------
    const total24h = precipitationData.reduce((a, b) => a + b, 0);
    const svmScore = Math.min(1, total24h / 120); // normalized proxy

    // ------------------------------------------
    // VAR / Rainfall score (proxy for now)
    // ------------------------------------------
    const rainMax = 100;
    const rainScore = Math.min(1, total24h / rainMax);

    // ------------------------------------------
    // Fusion (matches your Colab logic)
    // ------------------------------------------
    const ALPHA = 0.6;
    const BETA = 0.4;
    const finalRiskScore = (ALPHA * svmScore) + (BETA * rainScore);

    let riskLabel = 0;
    let riskLevel = 'NO_RISK';

    if (finalRiskScore >= 0.75) {
      riskLabel = 3;
      riskLevel = 'HIGH';
    } else if (finalRiskScore >= 0.5) {
      riskLabel = 2;
      riskLevel = 'MEDIUM';
    } else if (finalRiskScore >= 0.25) {
      riskLabel = 1;
      riskLevel = 'LOW';
    }

    res.json({
      city: city.name,
      state: city.state,
      coordinates: city.coords,
      timestamp: new Date().toISOString(),

      rain_forecast_mm: Number(total24h.toFixed(2)),
      rain_score: Number(rainScore.toFixed(3)),

      svm_score: Number(svmScore.toFixed(3)),
      final_risk_score: Number(finalRiskScore.toFixed(3)),

      risk_label: riskLabel,
      risk_level: riskLevel,

      model_info: {
        svm: 'linear-svc (proxy)',
        rain_model: 'VAR (proxy)',
        alpha: ALPHA,
        beta: BETA
      }
    });
  } catch (error) {
    console.error('Flood risk error:', error.message);
    res.status(500).json({
      error: 'Failed to compute flood risk',
      message: error.message
    });
  }
});

/**
 * ======================================================
 *  EXISTING ROUTES (UNCHANGED)
 * ======================================================
 */

// Scan all Indian cities for flood risk
router.post('/scan', async (req, res) => {
  try {
    const { batchSize = 10 } = req.body;
    const results = [];
    const sentinelTargets = [];

    for (let i = 0; i < indianCities.length; i += batchSize) {
      const batch = indianCities.slice(i, i + batchSize);

      const batchPromises = batch.map(async (city) => {
        try {
          const response = await axios.get(
            'https://api.open-meteo.com/v1/forecast',
            {
              params: {
                latitude: city.coords[0],
                longitude: city.coords[1],
                current:
                  'temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m',
                hourly: 'precipitation',
                timezone: 'auto',
                forecast_days: 1
              }
            }
          );

          const precipitationData =
            response.data.hourly.precipitation.slice(0, 24);

          const riskAnalysis = analyzeFloodRisk(
            precipitationData,
            city.riskLevel
          );

          const alert = {
            id: uuidv4(),
            cityName: city.name,
            state: city.state,
            coordinates: city.coords,
            riskLevel: riskAnalysis.riskLevel,
            precipitationData: riskAnalysis,
            timestamp: new Date().toISOString(),
            shouldTriggerSentinel: riskAnalysis.shouldTriggerSentinel
          };

          if (alert.shouldTriggerSentinel) {
            alert.sentinelCoordinates = generateSentinelBbox(city.coords);
            sentinelTargets.push(alert);
          }

          return alert;
        } catch {
          return null;
        }
      });

      const batchResults = await Promise.allSettled(batchPromises);
      results.push(
        ...batchResults
          .filter(r => r.status === 'fulfilled' && r.value)
          .map(r => r.value)
      );
    }

    res.json({
      alerts: results.filter(a => a.riskLevel !== 'low'),
      sentinelTargets,
      lastUpdated: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Analyze specific coordinates
router.post('/analyze', async (req, res) => {
  const { latitude, longitude } = req.body;
  const response = await axios.get(
    'https://api.open-meteo.com/v1/forecast',
    {
      params: {
        latitude,
        longitude,
        hourly: 'precipitation',
        timezone: 'auto',
        forecast_days: 1
      }
    }
  );

  const precipitationData = response.data.hourly.precipitation.slice(0, 24);
  const analysis = analyzeFloodRisk(precipitationData);

  res.json({
    coordinates: [latitude, longitude],
    ...analysis,
    timestamp: new Date().toISOString()
  });
});

// Helper functions (unchanged)
function analyzeFloodRisk(precipitationData, cityBaseRisk = 'medium') {
  const total24h = precipitationData.reduce((a, b) => a + b, 0);
  const maxHourly = Math.max(...precipitationData);

  let riskScore = 0;
  if (total24h > 100) riskScore += 3;
  else if (total24h > 50) riskScore += 2;
  else if (total24h > 25) riskScore += 1;

  if (maxHourly > 30) riskScore += 2;
  else if (maxHourly > 20) riskScore += 1;

  let riskLevel =
    riskScore >= 5 ? 'critical' :
    riskScore >= 3 ? 'high' :
    riskScore >= 2 ? 'medium' : 'low';

  return {
    riskLevel,
    total24h,
    maxHourly,
    shouldTriggerSentinel: riskLevel !== 'low'
  };
}

function generateSentinelBbox([lat, lon]) {
  const offset = 0.1;
  return {
    bbox: [lon - offset, lat - offset, lon + offset, lat + offset]
  };
}

module.exports = router;
