import { FloodRiskArea } from '../types';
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
        bbox: [number, number, number, number];
    };
}
export declare class FloodDetectionService {
    private floodThresholds;
    scanAllIndianCities(): Promise<FloodAlert[]>;
    private analyzeCityFloodRisk;
    private analyzePrecipitationPattern;
    private identifyRainfallPattern;
    private calculateFloodRisk;
    private shouldTriggerSentinelCapture;
    private generateSentinelBoundingBox;
    getCitiesNeedingSentinelImagery(): Promise<FloodAlert[]>;
    generateFloodRiskAreas(): Promise<FloodRiskArea[]>;
}
export declare const floodDetectionService: FloodDetectionService;
