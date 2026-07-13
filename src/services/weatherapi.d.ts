import { WeatherData } from '../types';
export declare class WeatherService {
    getCurrentWeather(latitude: number, longitude: number): Promise<WeatherData>;
    getHistoricalWeather(latitude: number, longitude: number, startDate: string, endDate: string): Promise<any>;
    analyzeFloodRisk(precipitationData: number[]): 'low' | 'medium' | 'high' | 'critical';
}
export declare const weatherService: WeatherService;
