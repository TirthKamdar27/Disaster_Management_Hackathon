// import React, { useEffect, useState } from 'react';
// import { Line, Bar } from 'react-chartjs-2';
// import {
//   Chart as ChartJS,
//   CategoryScale,
//   LinearScale,
//   PointElement,
//   LineElement,
//   BarElement,
//   Title,
//   Tooltip,
//   Legend,
// } from 'chart.js';
// import { Cloud, Droplets, Wind, Thermometer, Eye, RefreshCw, AlertTriangle, MapPin, Satellite } from 'lucide-react';
// import { weatherService } from '../services/weatherapi';
// import { WeatherData as WeatherDataType } from '../types';
// import { indianCities } from '../data/indianCities';

// ChartJS.register(
//   CategoryScale,
//   LinearScale,
//   PointElement,
//   LineElement,
//   BarElement,
//   Title,
//   Tooltip,
//   Legend
// );

// interface WeatherDataProps {
//   onNavigate: (section: string) => void;
// }

// const WeatherData: React.FC<WeatherDataProps> = ({ onNavigate }) => {
//   const [currentWeather, setCurrentWeather] = useState<WeatherDataType | null>(null);
//   const [loading, setLoading] = useState(false);
//   const [selectedCity, setSelectedCity] = useState('mumbai');
//   const [autoRefresh, setAutoRefresh] = useState(true);
//   const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
//   const [weather, setWeather] = useState<any>(null);
  


//   const cities = [
//     { name: 'Mumbai', coords: [19.0760, 72.8777], id: 'mumbai' },
//     { name: 'Chennai', coords: [13.0827, 80.2707], id: 'chennai' },
//     { name: 'Kolkata', coords: [22.5726, 88.3639], id: 'kolkata' },
//     { name: 'Bangalore', coords: [12.9716, 77.5946], id: 'bangalore' },
//     { name: 'Delhi', coords: [28.6139, 77.2090], id: 'delhi' },
//     { name: 'Hyderabad', coords: [17.3850, 78.4867], id: 'hyderabad' },
//   ];

//   useEffect(() => {
//     const fetchWeather = async () => {
//       try {
//         const response = await axios.get(
//           'https://api.open-meteo.com/v1/forecast?latitude=19.0760&longitude=72.8777&current_weather=true'
//         );
//         setWeather(response.data);
//         console.log('Weather data:', response.data); // Log for verification
//       } catch (error) {
//         console.error('Error fetching weather:', error);
//       }
//     };

//     fetchWeather(); // Initial fetch
//     const interval = setInterval(fetchWeather, 60000); // Fetch every 60 seconds

//     return () => clearInterval(interval); // Cleanup on unmount
//   }, []);

//   const fetchWeatherData = async (cityId: string) => {
//     setLoading(true);
//     try {
//       const city = cities.find(c => c.id === cityId);
//       if (city) {
//         const data = await weatherService.getCurrentWeather(city.coords[0], city.coords[1]);
//         setCurrentWeather(data);
//         setLastUpdate(new Date());
//       }
//     } catch (error) {
//       console.error('Error fetching weather data:', error);
//       alert('Error fetching weather data. Please try again.');
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchWeatherData(selectedCity);
    
//     if (autoRefresh) {
//       const interval = setInterval(() => {
//         fetchWeatherData(selectedCity);
//       }, 60000); // Refresh every minute
//       return () => clearInterval(interval);
//     }
//   }, [selectedCity, autoRefresh]);

//   const analyzeFloodRisk = () => {
//     if (!currentWeather) return;
    
//     const riskLevel = weatherService.analyzeFloodRisk(currentWeather.hourly.precipitation.slice(0, 12));
//     const cityName = cities.find(c => c.id === selectedCity)?.name;
    
//     alert(`Flood Risk Analysis for ${cityName}:\n\nRisk Level: ${riskLevel.toUpperCase()}\n24h Precipitation: ${currentWeather.hourly.precipitation.slice(0, 24).reduce((sum, val) => sum + val, 0).toFixed(1)}mm\nMax Hourly: ${Math.max(...currentWeather.hourly.precipitation.slice(0, 12)).toFixed(1)}mm/h\n\nRecommendation: ${riskLevel === 'critical' ? 'Immediate evacuation required' : riskLevel === 'high' ? 'Prepare for potential flooding' : 'Continue monitoring'}`);
//   };

//   const requestSentinelImagery = () => {
//     const city = cities.find(c => c.id === selectedCity);
//     if (city) {
//       alert(`Sentinel-2 Imagery Request Submitted!\n\nLocation: ${city.name}\nCoordinates: ${city.coords[0].toFixed(4)}, ${city.coords[1].toFixed(4)}\nBounding Box: Generated\nEstimated Delivery: 2-6 hours\n\nYou will be notified when imagery is available for analysis.`);
//     }
//   };

//   const precipitationChartData = {
//     labels: currentWeather?.hourly.time.slice(0, 12).map(time => 
//       new Date(time).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
//     ) || [],
//     datasets: [
//       {
//         label: 'Precipitation (mm)',
//         data: currentWeather?.hourly.precipitation.slice(0, 12) || [],
//         borderColor: 'rgb(59, 130, 246)',
//         backgroundColor: 'rgba(59, 130, 246, 0.1)',
//         tension: 0.4,
//         fill: true,
//       },
//       {
//         label: 'Precipitation Probability (%)',
//         data: currentWeather?.hourly.precipitation_probability.slice(0, 12) || [],
//         borderColor: 'rgb(239, 68, 68)',
//         backgroundColor: 'rgba(239, 68, 68, 0.1)',
//         tension: 0.4,
//         yAxisID: 'y1',
//       },
//     ],
//   };

//   const temperatureChartData = {
//     labels: currentWeather?.hourly.time.slice(0, 12).map(time => 
//       new Date(time).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
//     ) || [],
//     datasets: [
//       {
//         label: 'Temperature (°C)',
//         data: currentWeather?.hourly.temperature_2m.slice(0, 12) || [],
//         backgroundColor: 'rgba(249, 115, 22, 0.8)',
//         borderColor: 'rgb(249, 115, 22)',
//         borderWidth: 1,
//       },
//     ],
//   };

//   const chartOptions = {
//     responsive: true,
//     plugins: {
//       legend: {
//         position: 'top' as const,
//       },
//     },
//     scales: {
//       y: {
//         type: 'linear' as const,
//         display: true,
//         position: 'left' as const,
//       },
//       y1: {
//         type: 'linear' as const,
//         display: true,
//         position: 'right' as const,
//         grid: {
//           drawOnChartArea: false,
//         },
//       },
//     },
//   };

//   const barChartOptions = {
//     responsive: true,
//     plugins: {
//       legend: {
//         position: 'top' as const,
//       },
//     },
//   };

//   const getWeatherDescription = (code: number): string => {
//     const descriptions: { [key: number]: string } = {
//       0: 'Clear sky',
//       1: 'Mainly clear',
//       2: 'Partly cloudy',
//       3: 'Overcast',
//       45: 'Fog',
//       48: 'Depositing rime fog',
//       51: 'Light drizzle',
//       53: 'Moderate drizzle',
//       55: 'Dense drizzle',
//       61: 'Slight rain',
//       63: 'Moderate rain',
//       65: 'Heavy rain',
//       80: 'Slight rain showers',
//       81: 'Moderate rain showers',
//       82: 'Violent rain showers',
//       95: 'Thunderstorm',
//       96: 'Thunderstorm with slight hail',
//       99: 'Thunderstorm with heavy hail',
//     };
//     return descriptions[code] || 'Unknown';
//   };

//   const getCurrentRiskLevel = () => {
//     if (!currentWeather) return 'unknown';
//     return weatherService.analyzeFloodRisk(currentWeather.hourly.precipitation.slice(0, 12));
//   };

//   return (
    

//     <div className="p-6 space-y-6">
//       {/* Enhanced Header */}
//       <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-xl shadow-black/50 p-6">
//         <div className="flex items-center justify-between mb-4">
//           <div>
//             <h2 className="text-2xl font-bold text-gray-100 flex items-center">
//               <Cloud className="h-6 w-6 mr-2 text-blue-600" />
//               Weather Intelligence Center
//             </h2>
//             <p className="text-gray-400">Real-time meteorological analysis for disaster prediction</p>
//           </div>
//           <div className="flex items-center space-x-3">
//             <div className="flex items-center space-x-2">
//               <input
//                 type="checkbox"
//                 id="autoRefresh"
//                 checked={autoRefresh}
//                 onChange={(e) => setAutoRefresh(e.target.checked)}
//                 className="rounded"
//               />
//               <label htmlFor="autoRefresh" className="text-sm text-gray-400">Auto-refresh</label>
//             </div>
//             <button
//               onClick={() => fetchWeatherData(selectedCity)}
//               disabled={loading}
//               className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
//             >
//               <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
//               <span>Refresh</span>
//             </button>
//           </div>
//         </div>
        
//         <div className="flex items-center justify-between">
//           <div className="flex space-x-2">
//             {cities.map((city) => (
//               <button
//                 key={city.id}
//                 onClick={() => setSelectedCity(city.id)}
//                 className={`px-4 py-2 rounded-lg transition-all ${
//                   selectedCity === city.id
//                     ? 'bg-blue-600 text-white shadow-lg shadow-black/40'
//                     : 'bg-gray-800 text-gray-300 hover:bg-gray-200'
//                 }`}
//               >
//                 {city.name}
//               </button>
//             ))}
//           </div>
          
//           <div className="text-sm text-gray-500">
//             Last updated: {lastUpdate.toLocaleTimeString()}
//           </div>
//         </div>
//       </div>

//       {currentWeather && (
//         <>
//           {/* Current Conditions with Actions */}
//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
//             <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-xl shadow-black/50 p-6 hover:shadow-xl transition-shadow">
//               <div className="flex items-center justify-between">
//                 <div className="flex items-center">
//                   <Thermometer className="h-8 w-8 text-red-500 mr-3" />
//                   <div>
//                     <p className="text-sm font-medium text-gray-400">Temperature</p>
//                     <p className="text-2xl font-bold text-gray-100">
//                       {currentWeather.current.temperature_2m}°C
//                     </p>
//                   </div>
//                 </div>
//                 <div className="text-right">
//                   <p className="text-xs text-gray-500">Feels like</p>
//                   <p className="text-sm font-medium text-gray-300">
//                     {(currentWeather.current.temperature_2m + 2).toFixed(1)}°C
//                   </p>
//                 </div>
//               </div>
//             </div>

//             <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-xl shadow-black/50 p-6 hover:shadow-xl transition-shadow">
//               <div className="flex items-center justify-between">
//                 <div className="flex items-center">
//                   <Droplets className="h-8 w-8 text-blue-500 mr-3" />
//                   <div>
//                     <p className="text-sm font-medium text-gray-400">Precipitation</p>
//                     <p className="text-2xl font-bold text-gray-100">
//                       {currentWeather.current.precipitation}mm
//                     </p>
//                   </div>
//                 </div>
//                 <button
//                   onClick={analyzeFloodRisk}
//                   className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs hover:bg-blue-200"
//                 >
//                   Analyze Risk
//                 </button>
//               </div>
//             </div>

//             <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-xl shadow-black/50 p-6 hover:shadow-xl transition-shadow">
//               <div className="flex items-center">
//                 <Wind className="h-8 w-8 text-green-500 mr-3" />
//                 <div>
//                   <p className="text-sm font-medium text-gray-400">Wind Speed</p>
//                   <p className="text-2xl font-bold text-gray-100">
//                     {currentWeather.current.wind_speed_10m} km/h
//                   </p>
//                   <p className="text-xs text-gray-500">
//                     {currentWeather.current.wind_speed_10m > 50 ? 'Strong winds' : 'Normal conditions'}
//                   </p>
//                 </div>
//               </div>
//             </div>

//             <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-xl shadow-black/50 p-6 hover:shadow-xl transition-shadow">
//               <div className="flex items-center">
//                 <Eye className="h-8 w-8 text-purple-500 mr-3" />
//                 <div>
//                   <p className="text-sm font-medium text-gray-400">Humidity</p>
//                   <p className="text-2xl font-bold text-gray-100">
//                     {currentWeather.current.relative_humidity_2m}%
//                   </p>
//                   <p className="text-xs text-gray-500">
//                     {currentWeather.current.relative_humidity_2m > 80 ? 'Very humid' : 'Normal'}
//                   </p>
//                 </div>
//               </div>
//             </div>
//           </div>

//           {/* Weather Alert System */}
//           <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-xl shadow-black/50 p-6">
//             <div className="flex items-center justify-between mb-4">
//               <h3 className="text-lg font-semibold text-gray-100 flex items-center">
//                 <AlertTriangle className="h-5 w-5 text-orange-500 mr-2" />
//                 Flood Risk Assessment
//               </h3>
//               <div className="flex space-x-2">
//                 <button
//                   onClick={requestSentinelImagery}
//                   className="flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
//                 >
//                   <Satellite className="h-4 w-4" />
//                   <span>Request Satellite Data</span>
//                 </button>
//                 <button
//                   onClick={() => onNavigate('flood-monitoring')}
//                   className="px-4 py-2 bg-cyan-600 text-white rounded-lg hover:bg-cyan-700"
//                 >
//                   Full India Scan
//                 </button>
//               </div>
//             </div>
            
//             <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
//               <div className="p-4 bg-gray-800/50 rounded-lg">
//                 <p className="text-sm font-medium text-gray-400 mb-1">Current Risk Level</p>
//                 <p className={`text-lg font-bold ${
//                   getCurrentRiskLevel() === 'critical' ? 'text-red-600' :
//                   getCurrentRiskLevel() === 'high' ? 'text-orange-600' :
//                   getCurrentRiskLevel() === 'medium' ? 'text-yellow-600' :
//                   'text-green-600'
//                 }`}>
//                   {getCurrentRiskLevel().toUpperCase()}
//                 </p>
//                 <p className="text-xs text-gray-500 mt-1">
//                   Based on precipitation patterns
//                 </p>
//               </div>
              
//               <div className="p-4 bg-gray-800/50 rounded-lg">
//                 <p className="text-sm font-medium text-gray-400 mb-1">24h Precipitation</p>
//                 <p className="text-lg font-bold text-gray-100">
//                   {currentWeather.hourly.precipitation.slice(0, 24).reduce((sum, val) => sum + val, 0).toFixed(1)}mm
//                 </p>
//                 <p className="text-xs text-gray-500 mt-1">
//                   Threshold: 50mm (High Risk)
//                 </p>
//               </div>
              
//               <div className="p-4 bg-gray-800/50 rounded-lg">
//                 <p className="text-sm font-medium text-gray-400 mb-1">Max Hourly Rate</p>
//                 <p className="text-lg font-bold text-gray-100">
//                   {Math.max(...currentWeather.hourly.precipitation.slice(0, 12)).toFixed(1)}mm/h
//                 </p>
//                 <p className="text-xs text-gray-500 mt-1">
//                   Threshold: 20mm/h (High Risk)
//                 </p>
//               </div>
//             </div>
//           </div>

//           {/* Weather Description with Actions */}
//           <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-xl shadow-black/50 p-6">
//             <div className="flex items-center justify-between">
//               <div className="flex items-center space-x-3">
//                 <Cloud className="h-6 w-6 text-gray-400" />
//                 <div>
//                   <p className="text-lg font-medium text-gray-100">
//                     {getWeatherDescription(currentWeather.current.weather_code)}
//                   </p>
//                   <p className="text-sm text-gray-400">
//                     Current conditions in {cities.find(c => c.id === selectedCity)?.name}
//                   </p>
//                 </div>
//               </div>
//               <div className="flex space-x-2">
//                 <button
//                   onClick={() => onNavigate('live-map')}
//                   className="flex items-center space-x-2 px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200"
//                 >
//                   <MapPin className="h-4 w-4" />
//                   <span>View on Map</span>
//                 </button>
//                 <button
//                   onClick={() => onNavigate('alerts')}
//                   className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200"
//                 >
//                   Create Alert
//                 </button>
//               </div>
//             </div>
//           </div>

//           {/* Interactive Charts */}
//           <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
//             <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-xl shadow-black/50 p-6">
//               <div className="flex items-center justify-between mb-4">
//                 <h3 className="text-lg font-semibold text-gray-100">12-Hour Precipitation Forecast</h3>
//                 <button
//                   onClick={() => {
//                     const data = currentWeather.hourly.precipitation.slice(0, 12);
//                     const csvContent = `Time,Precipitation(mm)\n${currentWeather.hourly.time.slice(0, 12).map((time, i) => `${time},${data[i]}`).join('\n')}`;
//                     const blob = new Blob([csvContent], { type: 'text/csv' });
//                     const url = window.URL.createObjectURL(blob);
//                     const a = document.createElement('a');
//                     a.href = url;
//                     a.download = 'precipitation_data.csv';
//                     a.click();
//                   }}
//                   className="px-3 py-1 bg-green-100 text-green-700 rounded text-sm hover:bg-green-200"
//                 >
//                   Export Data
//                 </button>
//               </div>
//               <Line data={precipitationChartData} options={chartOptions} />
//             </div>

//             <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-xl shadow-black/50 p-6">
//               <div className="flex items-center justify-between mb-4">
//                 <h3 className="text-lg font-semibold text-gray-100">12-Hour Temperature Forecast</h3>
//                 <button
//                   onClick={() => {
//                     const data = currentWeather.hourly.temperature_2m.slice(0, 12);
//                     const csvContent = `Time,Temperature(°C)\n${currentWeather.hourly.time.slice(0, 12).map((time, i) => `${time},${data[i]}`).join('\n')}`;
//                     const blob = new Blob([csvContent], { type: 'text/csv' });
//                     const url = window.URL.createObjectURL(blob);
//                     const a = document.createElement('a');
//                     a.href = url;
//                     a.download = 'temperature_data.csv';
//                     a.click();
//                   }}
//                   className="px-3 py-1 bg-green-100 text-green-700 rounded text-sm hover:bg-green-200"
//                 >
//                   Export Data
//                 </button>
//               </div>
//               <Bar data={temperatureChartData} options={barChartOptions} />
//             </div>
//           </div>

//           {/* Multi-City Comparison */}
//           <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-xl shadow-black/50 p-6">
//             <h3 className="text-lg font-semibold text-gray-100 mb-4">Multi-City Weather Comparison</h3>
//             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
//               {cities.slice(0, 6).map((city) => (
//                 <div 
//                   key={city.id}
//                   className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
//                     selectedCity === city.id ? 'border-blue-500 bg-blue-50' : 'border-gray-700 hover:border-gray-700'
//                   }`}
//                   onClick={() => setSelectedCity(city.id)}
//                 >
//                   <div className="flex items-center justify-between mb-2">
//                     <h4 className="font-medium text-gray-100">{city.name}</h4>
//                     <button
//                       onClick={(e) => {
//                         e.stopPropagation();
//                         alert(`Coordinates: ${city.coords[0].toFixed(4)}, ${city.coords[1].toFixed(4)}\nClick to view detailed weather data for ${city.name}`);
//                       }}
//                       className="text-blue-600 hover:text-blue-800"
//                     >
//                       <Eye className="h-4 w-4" />
//                     </button>
//                   </div>
//                   <div className="text-sm text-gray-400">
//                     <p>Lat: {city.coords[0].toFixed(2)}°</p>
//                     <p>Lon: {city.coords[1].toFixed(2)}°</p>
//                   </div>
//                   {selectedCity === city.id && (
//                     <div className="mt-2 pt-2 border-t border-blue-200">
//                       <p className="text-xs text-blue-600 font-medium">Currently Selected</p>
//                     </div>
//                   )}
//                 </div>
//               ))}
//             </div>
//           </div>
//         </>
//       )}
//     </div>
//   );
// };

// export default WeatherData;














import React, { useEffect, useState } from 'react';
import { Line, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Cloud, Droplets, Wind, Thermometer, Eye, RefreshCw, AlertTriangle, MapPin, Satellite } from 'lucide-react';
import { weatherService } from '../services/weatherapi';
import { WeatherData as WeatherDataType } from '../types';
import { indianCities } from '../data/indianCities';
import axios from 'axios';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
);

interface WeatherDataProps {
  onNavigate: (section: string) => void;
}

const cities = [
  { name: 'Mumbai', coords: [19.0760, 72.8777], id: 'mumbai' },
  { name: 'Chennai', coords: [13.0827, 80.2707], id: 'chennai' },
  { name: 'Kolkata', coords: [22.5726, 88.3639], id: 'kolkata' },
  { name: 'Bangalore', coords: [12.9716, 77.5946], id: 'bangalore' },
  { name: 'Delhi', coords: [28.6139, 77.2090], id: 'delhi' },
  { name: 'Hyderabad', coords: [17.3850, 78.4867], id: 'hyderabad' },
];

const WeatherData: React.FC<WeatherDataProps> = ({ onNavigate }) => {
  const [currentWeather, setCurrentWeather] = useState<WeatherDataType | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedCity, setSelectedCity] = useState('mumbai');
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  // For raw Open-Meteo API logging
  const [rawWeather, setRawWeather] = useState<any>(null);

  // Fetch and log raw Open-Meteo data for verification
  useEffect(() => {
    const fetchRawWeather = async () => {
      const city = cities.find(c => c.id === selectedCity);
      if (!city) return;
      try {
        const response = await axios.get(
          `https://api.open-meteo.com/v1/forecast?latitude=${city.coords[0]}&longitude=${city.coords[1]}&current_weather=true`
        );
        setRawWeather(response.data);
        console.log('Open-Meteo raw data:', response.data); // Log for verification
      } catch (error) {
        console.error('Error fetching Open-Meteo raw data:', error);
      }
    };

    fetchRawWeather(); // Initial fetch
    const interval = setInterval(fetchRawWeather, 60000); // Fetch every 60 seconds

    return () => clearInterval(interval); // Cleanup on unmount
  }, [selectedCity]);

  // Fetch processed weather data for UI
  const fetchWeatherData = async (cityId: string) => {
    setLoading(true);
    try {
      const city = cities.find(c => c.id === cityId);
      if (city) {
        const data = await weatherService.getCurrentWeather(city.coords[0], city.coords[1]);
        setCurrentWeather(data);
        setLastUpdate(new Date());
      }
    } catch (error) {
      console.error('Error fetching weather data:', error);
      alert('Error fetching weather data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeatherData(selectedCity);

    if (autoRefresh) {
      const interval = setInterval(() => {
        fetchWeatherData(selectedCity);
      }, 60000); // Refresh every minute
      return () => clearInterval(interval);
    }
  }, [selectedCity, autoRefresh]);

  const analyzeFloodRisk = () => {
    if (!currentWeather) return;

    const riskLevel = weatherService.analyzeFloodRisk(currentWeather.hourly.precipitation.slice(0, 12));
    const cityName = cities.find(c => c.id === selectedCity)?.name;

    alert(`Flood Risk Analysis for ${cityName}:\n\nRisk Level: ${riskLevel.toUpperCase()}\n24h Precipitation: ${currentWeather.hourly.precipitation.slice(0, 24).reduce((sum, val) => sum + val, 0).toFixed(1)}mm\nMax Hourly: ${Math.max(...currentWeather.hourly.precipitation.slice(0, 12)).toFixed(1)}mm/h\n\nRecommendation: ${riskLevel === 'critical' ? 'Immediate evacuation required' : riskLevel === 'high' ? 'Prepare for potential flooding' : 'Continue monitoring'}`);
  };

  const requestSentinelImagery = () => {
    const city = cities.find(c => c.id === selectedCity);
    if (city) {
      alert(`Sentinel-2 Imagery Request Submitted!\n\nLocation: ${city.name}\nCoordinates: ${city.coords[0].toFixed(4)}, ${city.coords[1].toFixed(4)}\nBounding Box: Generated\nEstimated Delivery: 2-6 hours\n\nYou will be notified when imagery is available for analysis.`);
    }
  };

  const precipitationChartData = {
    labels: currentWeather?.hourly.time.slice(0, 12).map(time =>
      new Date(time).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
    ) || [],
    datasets: [
      {
        label: 'Precipitation (mm)',
        data: currentWeather?.hourly.precipitation.slice(0, 12) || [],
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
        fill: true,
      },
      {
        label: 'Precipitation Probability (%)',
        data: currentWeather?.hourly.precipitation_probability.slice(0, 12) || [],
        borderColor: 'rgb(239, 68, 68)',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        tension: 0.4,
        yAxisID: 'y1',
      },
    ],
  };

  const temperatureChartData = {
    labels: currentWeather?.hourly.time.slice(0, 12).map(time =>
      new Date(time).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
    ) || [],
    datasets: [
      {
        label: 'Temperature (°C)',
        data: currentWeather?.hourly.temperature_2m.slice(0, 12) || [],
        backgroundColor: 'rgba(249, 115, 22, 0.8)',
        borderColor: 'rgb(249, 115, 22)',
        borderWidth: 1,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
    },
    scales: {
      y: {
        type: 'linear' as const,
        display: true,
        position: 'left' as const,
      },
      y1: {
        type: 'linear' as const,
        display: true,
        position: 'right' as const,
        grid: {
          drawOnChartArea: false,
        },
      },
    },
  };

  const barChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
    },
  };

  const getWeatherDescription = (code: number): string => {
    const descriptions: { [key: number]: string } = {
      0: 'Clear sky',
      1: 'Mainly clear',
      2: 'Partly cloudy',
      3: 'Overcast',
      45: 'Fog',
      48: 'Depositing rime fog',
      51: 'Light drizzle',
      53: 'Moderate drizzle',
      55: 'Dense drizzle',
      61: 'Slight rain',
      63: 'Moderate rain',
      65: 'Heavy rain',
      80: 'Slight rain showers',
      81: 'Moderate rain showers',
      82: 'Violent rain showers',
      95: 'Thunderstorm',
      96: 'Thunderstorm with slight hail',
      99: 'Thunderstorm with heavy hail',
    };
    return descriptions[code] || 'Unknown';
  };

  const getCurrentRiskLevel = () => {
    if (!currentWeather) return 'unknown';
    return weatherService.analyzeFloodRisk(currentWeather.hourly.precipitation.slice(0, 12));
  };

  return (
    <div className="p-6 space-y-6">
      {/* Enhanced Header */}
      <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-xl shadow-black/50 p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-100 flex items-center">
              <Cloud className="h-6 w-6 mr-2 text-blue-600" />
              Weather Intelligence Center
            </h2>
            <p className="text-gray-400">Real-time meteorological analysis for disaster prediction</p>
          </div>
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="autoRefresh"
                checked={autoRefresh}
                onChange={(e) => setAutoRefresh(e.target.checked)}
                className="rounded"
              />
              <label htmlFor="autoRefresh" className="text-sm text-gray-400">Auto-refresh</label>
            </div>
            <button
              onClick={() => fetchWeatherData(selectedCity)}
              disabled={loading}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex space-x-2">
            {cities.map((city) => (
              <button
                key={city.id}
                onClick={() => setSelectedCity(city.id)}
                className={`px-4 py-2 rounded-lg transition-all ${
                  selectedCity === city.id
                    ? 'bg-blue-600 text-white shadow-lg shadow-black/40'
                    : 'bg-gray-800 text-gray-300 hover:bg-gray-200'
                }`}
              >
                {city.name}
              </button>
            ))}
          </div>

          <div className="text-sm text-gray-500">
            Last updated: {lastUpdate.toLocaleTimeString()}
          </div>
        </div>
      </div>

      {/* Raw Open-Meteo Data for Verification */}
      <div className="bg-yellow-50 rounded-lg shadow p-4">
        <h3 className="text-md font-semibold text-yellow-800 mb-2">Raw Open-Meteo Data (for verification)</h3>
        <pre className="text-xs text-black overflow-x-auto max-h-40">{JSON.stringify(rawWeather, null, 2)}</pre>
        <p className="text-xs text-gray-500 mt-1">This data is fetched and logged every 60 seconds.</p>
      </div>

      {currentWeather && (
        <>
          {/* Current Conditions with Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-xl shadow-black/50 p-6 hover:shadow-xl transition-shadow">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Thermometer className="h-8 w-8 text-red-500 mr-3" />
                  <div>
                    <p className="text-sm font-medium text-gray-400">Temperature</p>
                    <p className="text-2xl font-bold text-gray-100">
                      {currentWeather.current.temperature_2m}°C
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-500">Feels like</p>
                  <p className="text-sm font-medium text-gray-300">
                    {(currentWeather.current.temperature_2m + 2).toFixed(1)}°C
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-xl shadow-black/50 p-6 hover:shadow-xl transition-shadow">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Droplets className="h-8 w-8 text-blue-500 mr-3" />
                  <div>
                    <p className="text-sm font-medium text-gray-400">Precipitation</p>
                    <p className="text-2xl font-bold text-gray-100">
                      {currentWeather.current.precipitation}mm
                    </p>
                  </div>
                </div>
                <button
                  onClick={analyzeFloodRisk}
                  className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs hover:bg-blue-200"
                >
                  Analyze Risk
                </button>
              </div>
            </div>

            <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-xl shadow-black/50 p-6 hover:shadow-xl transition-shadow">
              <div className="flex items-center">
                <Wind className="h-8 w-8 text-green-500 mr-3" />
                <div>
                  <p className="text-sm font-medium text-gray-400">Wind Speed</p>
                  <p className="text-2xl font-bold text-gray-100">
                    {currentWeather.current.wind_speed_10m} km/h
                  </p>
                  <p className="text-xs text-gray-500">
                    {currentWeather.current.wind_speed_10m > 50 ? 'Strong winds' : 'Normal conditions'}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-xl shadow-black/50 p-6 hover:shadow-xl transition-shadow">
              <div className="flex items-center">
                <Eye className="h-8 w-8 text-purple-500 mr-3" />
                <div>
                  <p className="text-sm font-medium text-gray-400">Humidity</p>
                  <p className="text-2xl font-bold text-gray-100">
                    {currentWeather.current.relative_humidity_2m}%
                  </p>
                  <p className="text-xs text-gray-500">
                    {currentWeather.current.relative_humidity_2m > 80 ? 'Very humid' : 'Normal'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Weather Alert System */}
          <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-xl shadow-black/50 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-100 flex items-center">
                <AlertTriangle className="h-5 w-5 text-orange-500 mr-2" />
                Flood Risk Assessment
              </h3>
              <div className="flex space-x-2">
                <button
                  onClick={requestSentinelImagery}
                  className="flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
                >
                  <Satellite className="h-4 w-4" />
                  <span>Request Satellite Data</span>
                </button>
                <button
                  onClick={() => onNavigate('flood-monitoring')}
                  className="px-4 py-2 bg-cyan-600 text-white rounded-lg hover:bg-cyan-700"
                >
                  Full India Scan
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-gray-800/50 rounded-lg">
                <p className="text-sm font-medium text-gray-400 mb-1">Current Risk Level</p>
                <p className={`text-lg font-bold ${
                  getCurrentRiskLevel() === 'critical' ? 'text-red-600' :
                  getCurrentRiskLevel() === 'high' ? 'text-orange-600' :
                  getCurrentRiskLevel() === 'medium' ? 'text-yellow-600' :
                  'text-green-600'
                }`}>
                  {getCurrentRiskLevel().toUpperCase()}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Based on precipitation patterns
                </p>
              </div>

              <div className="p-4 bg-gray-800/50 rounded-lg">
                <p className="text-sm font-medium text-gray-400 mb-1">24h Precipitation</p>
                <p className="text-lg font-bold text-gray-100">
                  {currentWeather.hourly.precipitation.slice(0, 24).reduce((sum, val) => sum + val, 0).toFixed(1)}mm
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Threshold: 50mm (High Risk)
                </p>
              </div>

              <div className="p-4 bg-gray-800/50 rounded-lg">
                <p className="text-sm font-medium text-gray-400 mb-1">Max Hourly Rate</p>
                <p className="text-lg font-bold text-gray-100">
                  {Math.max(...currentWeather.hourly.precipitation.slice(0, 12)).toFixed(1)}mm/h
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Threshold: 20mm/h (High Risk)
                </p>
              </div>
            </div>
          </div>

          {/* Weather Description with Actions */}
          <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-xl shadow-black/50 p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Cloud className="h-6 w-6 text-gray-400" />
                <div>
                  <p className="text-lg font-medium text-gray-100">
                    {getWeatherDescription(currentWeather.current.weather_code)}
                  </p>
                  <p className="text-sm text-gray-400">
                    Current conditions in {cities.find(c => c.id === selectedCity)?.name}
                  </p>
                </div>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => onNavigate('live-map')}
                  className="flex items-center space-x-2 px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200"
                >
                  <MapPin className="h-4 w-4" />
                  <span>View on Map</span>
                </button>
                <button
                  onClick={() => onNavigate('alerts')}
                  className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200"
                >
                  Create Alert
                </button>
              </div>
            </div>
          </div>

          {/* Interactive Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-xl shadow-black/50 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-100">12-Hour Precipitation Forecast</h3>
                <button
                  onClick={() => {
                    const data = currentWeather.hourly.precipitation.slice(0, 12);
                    const csvContent = `Time,Precipitation(mm)\n${currentWeather.hourly.time.slice(0, 12).map((time, i) => `${time},${data[i]}`).join('\n')}`;
                    const blob = new Blob([csvContent], { type: 'text/csv' });
                    const url = window.URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = 'precipitation_data.csv';
                    a.click();
                  }}
                  className="px-3 py-1 bg-green-100 text-green-700 rounded text-sm hover:bg-green-200"
                >
                  Export Data
                </button>
              </div>
              <Line data={precipitationChartData} options={chartOptions} />
            </div>

            <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-xl shadow-black/50 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-100">12-Hour Temperature Forecast</h3>
                <button
                  onClick={() => {
                    const data = currentWeather.hourly.temperature_2m.slice(0, 12);
                    const csvContent = `Time,Temperature(°C)\n${currentWeather.hourly.time.slice(0, 12).map((time, i) => `${time},${data[i]}`).join('\n')}`;
                    const blob = new Blob([csvContent], { type: 'text/csv' });
                    const url = window.URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = 'temperature_data.csv';
                    a.click();
                  }}
                  className="px-3 py-1 bg-green-100 text-green-700 rounded text-sm hover:bg-green-200"
                >
                  Export Data
                </button>
              </div>
              <Bar data={temperatureChartData} options={barChartOptions} />
            </div>
          </div>

          {/* Multi-City Comparison */}
          <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-xl shadow-black/50 p-6">
            <h3 className="text-lg font-semibold text-gray-100 mb-4">Multi-City Weather Comparison</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {cities.slice(0, 6).map((city) => (
                <div
                  key={city.id}
                  className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                    selectedCity === city.id ? 'border-blue-500 bg-blue-50' : 'border-gray-700 hover:border-gray-700'
                  }`}
                  onClick={() => setSelectedCity(city.id)}
                >
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-gray-100">{city.name}</h4>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        alert(`Coordinates: ${city.coords[0].toFixed(4)}, ${city.coords[1].toFixed(4)}\nClick to view detailed weather data for ${city.name}`);
                      }}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="text-sm text-gray-400">
                    <p>Lat: {city.coords[0].toFixed(2)}°</p>
                    <p>Lon: {city.coords[1].toFixed(2)}°</p>
                  </div>
                  {selectedCity === city.id && (
                    <div className="mt-2 pt-2 border-t border-blue-200">
                      <p className="text-xs text-blue-600 font-medium">Currently Selected</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default WeatherData;