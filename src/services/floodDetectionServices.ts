import { weatherService } from './weatherapi';
import { indianCities } from '../data/indianCities';
import { WeatherData, FloodRiskArea } from '../types';

export interface FloodAlert {
  modelConfidence: any;
  mlPrediction: any;
  id: string;
  cityName: string;
  state: string;
  coordinates: [number, number];
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  precipitationData: {
    current: number;
    hourly: number[];
    total24h: number;
    maxHourly: number;
  };
  weatherConditions: {
    temperature: number;
    humidity: number;
    windSpeed: number;
    weatherCode: number;
  };
  timestamp: string;
  shouldTriggerSentinel: boolean;
  sentinelCoordinates?: {
    bbox: [number, number, number, number]; // [minLon, minLat, maxLon, maxLat]
  };
}

export class FloodDetectionService {
  private floodThresholds = {
    // Enhanced thresholds based on Indian monsoon patterns
    critical: {
      totalPrecipitation: 100, // mm in 24h
      maxHourlyPrecipitation: 30, // mm/h
      continuousHours: 6, // hours of continuous rain > 10mm/h
    },
    high: {
      totalPrecipitation: 50,
      maxHourlyPrecipitation: 20,
      continuousHours: 4,
    },
    medium: {
      totalPrecipitation: 25,
      maxHourlyPrecipitation: 10,
      continuousHours: 2,
    },
    low: {
      totalPrecipitation: 10,
      maxHourlyPrecipitation: 5,
      continuousHours: 1,
    }
  };

  async scanAllIndianCities(): Promise<FloodAlert[]> {
    const alerts: FloodAlert[] = [];
    const batchSize = 10; // Process cities in batches to avoid rate limiting
    
    console.log(`Starting flood detection scan for ${indianCities.length} Indian cities...`);

    for (let i = 0; i < indianCities.length; i += batchSize) {
      const batch = indianCities.slice(i, i + batchSize);
      const batchPromises = batch.map(city => this.analyzeCityFloodRisk(city));
      
      try {
        const batchResults = await Promise.allSettled(batchPromises);
        
        batchResults.forEach((result, index) => {
          if (result.status === 'fulfilled' && result.value) {
            alerts.push(result.value);
          } else if (result.status === 'rejected') {
            console.error(`Failed to analyze ${batch[index].name}:`, result.reason);
          }
        });

        // Add delay between batches to respect API limits
        if (i + batchSize < indianCities.length) {
          await new Promise(resolve => setTimeout(resolve, 2000));
        }
      } catch (error) {
        console.error(`Error processing batch starting at index ${i}:`, error);
      }
    }

    return alerts.filter(alert => alert.riskLevel !== 'low'); // Only return significant alerts
  }

  private async analyzeCityFloodRisk(city: any): Promise<FloodAlert | null> {
    try {
      const weatherData = await weatherService.getCurrentWeather(city.coords[0], city.coords[1]);
      
      const precipitationAnalysis = this.analyzePrecipitationPattern(weatherData.hourly.precipitation);
      const riskLevel = this.calculateFloodRisk(precipitationAnalysis, city.riskLevel);
      
      const alert: FloodAlert = {
        id: `${city.name.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}`,
        cityName: city.name,
        state: city.state,
        coordinates: city.coords,
        riskLevel,
        precipitationData: {
          current: weatherData.current.precipitation,
          hourly: weatherData.hourly.precipitation,
          total24h: precipitationAnalysis.total24h,
          maxHourly: precipitationAnalysis.maxHourly,
        },
        weatherConditions: {
          temperature: weatherData.current.temperature_2m,
          humidity: weatherData.current.relative_humidity_2m,
          windSpeed: weatherData.current.wind_speed_10m,
          weatherCode: weatherData.current.weather_code,
        },
        timestamp: new Date().toISOString(),
        shouldTriggerSentinel: this.shouldTriggerSentinelCapture(riskLevel, precipitationAnalysis),
        modelConfidence: undefined,
        mlPrediction: undefined
      };

      // Add Sentinel-2 bounding box if we need satellite imagery
      if (alert.shouldTriggerSentinel) {
        alert.sentinelCoordinates = this.generateSentinelBoundingBox(city.coords);
      }

      return alert;
    } catch (error) {
      console.error(`Error analyzing flood risk for ${city.name}:`, error);
      return null;
    }
  }

  private analyzePrecipitationPattern(hourlyPrecipitation: number[]) {
    const total24h = hourlyPrecipitation.reduce((sum, val) => sum + val, 0);
    const maxHourly = Math.max(...hourlyPrecipitation);
    
    // Count continuous hours of heavy rain
    let continuousHeavyRainHours = 0;
    let maxContinuousHours = 0;
    
    for (const precipitation of hourlyPrecipitation) {
      if (precipitation > 10) { // Heavy rain threshold
        continuousHeavyRainHours++;
        maxContinuousHours = Math.max(maxContinuousHours, continuousHeavyRainHours);
      } else {
        continuousHeavyRainHours = 0;
      }
    }

    return {
      total24h,
      maxHourly,
      continuousHours: maxContinuousHours,
      pattern: this.identifyRainfallPattern(hourlyPrecipitation),
    };
  }

  private identifyRainfallPattern(hourlyPrecipitation: number[]): string {
    const recentHours = hourlyPrecipitation.slice(0, 6);
    const avgRecent = recentHours.reduce((sum, val) => sum + val, 0) / recentHours.length;
    
    if (avgRecent > 15) return 'intense-ongoing';
    if (avgRecent > 8) return 'moderate-ongoing';
    if (Math.max(...recentHours) > 20) return 'burst-pattern';
    return 'light-scattered';
  }

  private calculateFloodRisk(
    precipitationAnalysis: any, 
    cityBaseRisk: string
  ): 'low' | 'medium' | 'high' | 'critical' {
    let riskScore = 0;

    // Base risk from city characteristics (coastal, river proximity, etc.)
    const baseRiskScores = { low: 0, medium: 1, high: 2, critical: 3 };
    riskScore += baseRiskScores[cityBaseRisk as keyof typeof baseRiskScores] || 0;

    // Precipitation-based risk
    if (precipitationAnalysis.total24h >= this.floodThresholds.critical.totalPrecipitation) riskScore += 3;
    else if (precipitationAnalysis.total24h >= this.floodThresholds.high.totalPrecipitation) riskScore += 2;
    else if (precipitationAnalysis.total24h >= this.floodThresholds.medium.totalPrecipitation) riskScore += 1;

    // Intensity-based risk
    if (precipitationAnalysis.maxHourly >= this.floodThresholds.critical.maxHourlyPrecipitation) riskScore += 2;
    else if (precipitationAnalysis.maxHourly >= this.floodThresholds.high.maxHourlyPrecipitation) riskScore += 1;

    // Continuous rain risk
    if (precipitationAnalysis.continuousHours >= this.floodThresholds.high.continuousHours) riskScore += 1;

    // Convert score to risk level
    if (riskScore >= 5) return 'critical';
    if (riskScore >= 3) return 'high';
    if (riskScore >= 2) return 'medium';
    return 'low';
  }

  private shouldTriggerSentinelCapture(
    riskLevel: string, 
    precipitationAnalysis: any
  ): boolean {
    // Trigger Sentinel-2 capture for high-risk situations
    return (
      riskLevel === 'critical' || 
      riskLevel === 'high' ||
      precipitationAnalysis.total24h > 50 ||
      precipitationAnalysis.pattern === 'intense-ongoing'
    );
  }

  private generateSentinelBoundingBox(coordinates: [number, number]): {
    bbox: [number, number, number, number];
  } {
    const [lat, lon] = coordinates;
    const offset = 0.1; // ~11km radius for detailed imagery
    
    return {
      bbox: [
        lon - offset, // minLon
        lat - offset, // minLat  
        lon + offset, // maxLon
        lat + offset, // maxLat
      ],
    };
  }

  // Method to get cities that need Sentinel imagery
  async getCitiesNeedingSentinelImagery(): Promise<FloodAlert[]> {
    const allAlerts = await this.scanAllIndianCities();
    return allAlerts.filter(alert => alert.shouldTriggerSentinel);
  }

  // Method to generate flood risk areas for map visualization
  async generateFloodRiskAreas(): Promise<FloodRiskArea[]> {
    const alerts = await this.scanAllIndianCities();
    
    return alerts.map(alert => ({
      id: alert.id,
      coordinates: [
        [alert.coordinates[0] + 0.05, alert.coordinates[1] + 0.05],
        [alert.coordinates[0] + 0.05, alert.coordinates[1] - 0.05],
        [alert.coordinates[0] - 0.05, alert.coordinates[1] - 0.05],
        [alert.coordinates[0] - 0.05, alert.coordinates[1] + 0.05],
      ],
      riskLevel: alert.riskLevel,
      precipitationLevel: alert.precipitationData.current,
      lastUpdated: alert.timestamp,
    }));
  }
}

export const floodDetectionService = new FloodDetectionService();