import axios from 'axios';
import { WeatherData } from '../types';

const OPEN_METEO_BASE_URL = 'https://api.open-meteo.com/v1';

export class WeatherService {
  async getCurrentWeather(latitude: number, longitude: number): Promise<WeatherData> {
    try {
      const response = await axios.get(`${OPEN_METEO_BASE_URL}/forecast`, {
        params: {
          latitude,
          longitude,
          current: 'temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m',
          hourly: 'temperature_2m,precipitation,precipitation_probability',
          timezone: 'auto',
          forecast_days: 1,
        },
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching weather data:', error);
      throw new Error('Failed to fetch weather data');
    }
  }

  async getHistoricalWeather(
    latitude: number,
    longitude: number,
    startDate: string,
    endDate: string
  ): Promise<any> {
    try {
      const response = await axios.get(`${OPEN_METEO_BASE_URL}/historical-weather`, {
        params: {
          latitude,
          longitude,
          start_date: startDate,
          end_date: endDate,
          hourly: 'temperature_2m,precipitation,weather_code',
          timezone: 'auto',
        },
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching historical weather data:', error);
      throw new Error('Failed to fetch historical weather data');
    }
  }

  analyzeFloodRisk(precipitationData: number[]): 'low' | 'medium' | 'high' | 'critical' {
    const totalPrecipitation = precipitationData.reduce((sum, val) => sum + val, 0);
    const maxHourlyPrecipitation = Math.max(...precipitationData);
    
    if (totalPrecipitation > 50 || maxHourlyPrecipitation > 20) {
      return 'critical';
    } else if (totalPrecipitation > 25 || maxHourlyPrecipitation > 10) {
      return 'high';
    } else if (totalPrecipitation > 10 || maxHourlyPrecipitation > 5) {
      return 'medium';
    }
    return 'low';
  }
}

export const weatherService = new WeatherService();