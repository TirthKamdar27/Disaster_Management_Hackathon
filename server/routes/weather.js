const express = require('express');
const axios = require('axios');
const router = express.Router();

// Get current weather for a specific city
router.get('/current/:cityId', async (req, res) => {
  try {
    const { cityId } = req.params;
    
    // City coordinates mapping
    const cities = {
      mumbai: [19.0760, 72.8777],
      delhi: [28.6139, 77.2090],
      bangalore: [12.9716, 77.5946],
      chennai: [13.0827, 80.2707],
      kolkata: [22.5726, 88.3639],
      hyderabad: [17.3850, 78.4867],
      pune: [18.5204, 73.8567],
      ahmedabad: [23.0225, 72.5714],
      jaipur: [26.9124, 75.7873],
      lucknow: [26.8467, 80.9462]
    };

    const coords = cities[cityId.toLowerCase()];
    if (!coords) {
      return res.status(404).json({ error: 'City not found' });
    }

    const [latitude, longitude] = coords;
    
    const response = await axios.get('https://api.open-meteo.com/v1/forecast', {
      params: {
        latitude,
        longitude,
        current: 'temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m',
        hourly: 'temperature_2m,precipitation,precipitation_probability',
        timezone: 'auto',
        forecast_days: 1,
      },
    });

    // Add flood risk analysis
    const precipitationData = response.data.hourly.precipitation.slice(0, 24);
    const floodRisk = analyzeFloodRisk(precipitationData);
    
    res.json({
      ...response.data,
      cityId,
      cityName: cityId.charAt(0).toUpperCase() + cityId.slice(1),
      coordinates: coords,
      floodRisk,
      lastUpdated: new Date().toISOString()
    });
  } catch (error) {
    console.error('Weather API error:', error.message);
    res.status(500).json({ 
      error: 'Failed to fetch weather data',
      message: error.message 
    });
  }
});

// Get weather summary for dashboard
router.get('/summary', async (req, res) => {
  try {
    const majorCities = [
      { name: 'Mumbai', coords: [19.0760, 72.8777] },
      { name: 'Delhi', coords: [28.6139, 77.2090] },
      { name: 'Chennai', coords: [13.0827, 80.2707] },
      { name: 'Kolkata', coords: [22.5726, 88.3639] }
    ];

    const weatherPromises = majorCities.map(async (city) => {
      try {
        const response = await axios.get('https://api.open-meteo.com/v1/forecast', {
          params: {
            latitude: city.coords[0],
            longitude: city.coords[1],
            current: 'temperature_2m,precipitation,weather_code',
            timezone: 'auto'
          },
        });

        return {
          cityName: city.name,
          temperature: response.data.current.temperature_2m,
          precipitation: response.data.current.precipitation,
          weatherCode: response.data.current.weather_code,
          coordinates: city.coords
        };
      } catch (error) {
        console.error(`Error fetching weather for ${city.name}:`, error.message);
        return null;
      }
    });

    const results = await Promise.allSettled(weatherPromises);
    const weatherData = results
      .filter(result => result.status === 'fulfilled' && result.value !== null)
      .map(result => result.value);

    const summary = {
      cities: weatherData,
      averageTemperature: weatherData.reduce((sum, city) => sum + city.temperature, 0) / weatherData.length,
      totalPrecipitation: weatherData.reduce((sum, city) => sum + city.precipitation, 0),
      alertConditions: weatherData.filter(city => city.precipitation > 10).length,
      lastUpdated: new Date().toISOString()
    };

    res.json(summary);
  } catch (error) {
    console.error('Weather summary error:', error.message);
    res.status(500).json({
      error: 'Failed to fetch weather summary',
      message: error.message
    });
  }
});

// Bulk weather data for multiple cities
router.post('/bulk', async (req, res) => {
  try {
    const { cities } = req.body;
    
    if (!cities || !Array.isArray(cities)) {
      return res.status(400).json({ error: 'Cities array is required' });
    }

    const weatherPromises = cities.map(async (city) => {
      try {
        const response = await axios.get('https://api.open-meteo.com/v1/forecast', {
          params: {
            latitude: city.coords[0],
            longitude: city.coords[1],
            current: 'temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m',
            hourly: 'temperature_2m,precipitation,precipitation_probability',
            timezone: 'auto',
            forecast_days: 1,
          },
        });

        const precipitationData = response.data.hourly.precipitation.slice(0, 24);
        const floodRisk = analyzeFloodRisk(precipitationData);

        return {
          cityName: city.name,
          state: city.state,
          coordinates: city.coords,
          weatherData: response.data,
          floodRisk,
          lastUpdated: new Date().toISOString()
        };
      } catch (error) {
        console.error(`Error fetching weather for ${city.name}:`, error.message);
        return null;
      }
    });

    const results = await Promise.allSettled(weatherPromises);
    const weatherData = results
      .filter(result => result.status === 'fulfilled' && result.value !== null)
      .map(result => result.value);

    res.json({
      cities: weatherData,
      total: weatherData.length,
      lastUpdated: new Date().toISOString()
    });
  } catch (error) {
    console.error('Bulk weather error:', error.message);
    res.status(500).json({
      error: 'Failed to fetch bulk weather data',
      message: error.message
    });
  }
});

// Flood risk analysis function
function analyzeFloodRisk(precipitationData) {
  const total24h = precipitationData.reduce((sum, val) => sum + val, 0);
  const maxHourly = Math.max(...precipitationData);
  
  // Count continuous hours of heavy rain (>10mm/h)
  let continuousHours = 0;
  let maxContinuous = 0;
  
  for (const precipitation of precipitationData) {
    if (precipitation > 10) {
      continuousHours++;
      maxContinuous = Math.max(maxContinuous, continuousHours);
    } else {
      continuousHours = 0;
    }
  }

  // Determine risk level
  if (total24h > 100 || maxHourly > 30 || maxContinuous >= 6) {
    return 'critical';
  } else if (total24h > 50 || maxHourly > 20 || maxContinuous >= 4) {
    return 'high';
  } else if (total24h > 25 || maxHourly > 10 || maxContinuous >= 2) {
    return 'medium';
  }
  return 'low';
}

module.exports = router;