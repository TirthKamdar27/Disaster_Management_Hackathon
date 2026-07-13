import React, { useState, useEffect } from 'react';
import { AlertTriangle, Satellite, MapPin, Droplets, Clock, Thermometer, Zap, Download, Eye, RefreshCw } from 'lucide-react';
import { floodDetectionService, FloodAlert } from '../services/floodDetectionServices';

interface FloodMonitoringProps {
  onNavigate: (section: string) => void;
}

const FloodMonitoring: React.FC<FloodMonitoringProps> = ({ onNavigate }) => {
  const [floodAlerts, setFloodAlerts] = useState<FloodAlert[]>([]);
  const [sentinelTargets, setSentinelTargets] = useState<FloodAlert[]>([]);
  const [loading, setLoading] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [filter, setFilter] = useState<'all' | 'critical' | 'high' | 'medium'>('all');
  const [autoScan, setAutoScan] = useState(false);

  useEffect(() => {
    if (autoScan) {
      const interval = setInterval(startFloodScan, 300000); // Auto-scan every 5 minutes
      return () => clearInterval(interval);
    }
  }, [autoScan]);

  const startFloodScan = async () => {
    setLoading(true);
    setScanProgress(0);
    
    try {
      // Simulate realistic progress updates
      const progressInterval = setInterval(() => {
        setScanProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + Math.random() * 15;
        });
      }, 800);

      const alerts = await floodDetectionService.scanAllIndianCities();
      const sentinelNeeded = alerts.filter(alert => alert.shouldTriggerSentinel);
      
      clearInterval(progressInterval);
      setScanProgress(100);
      
      setFloodAlerts(alerts);
      setSentinelTargets(sentinelNeeded);
      
      // Show completion notification
      setTimeout(() => {
        alert(`🎯 Flood Scan Complete!\n\n📊 Cities Analyzed: ${alerts.length}\n🚨 High-Risk Areas: ${alerts.filter(a => a.riskLevel === 'high' || a.riskLevel === 'critical').length}\n🛰️ Sentinel Targets: ${sentinelNeeded.length}\n\n${sentinelNeeded.length > 0 ? 'Satellite imagery requests have been queued for high-risk areas.' : 'No immediate satellite imagery required.'}`);
      }, 1000);
      
    } catch (error) {
      console.error('Error during flood scan:', error);
      alert('Error during flood scan. Please try again.');
    } finally {
      setLoading(false);
      setTimeout(() => setScanProgress(0), 2000);
    }
  };

  const downloadSentinelData = (alert: FloodAlert) => {
    if (alert.sentinelCoordinates) {
      const bbox = alert.sentinelCoordinates.bbox;
      window.alert(`🛰️ Sentinel-2 Data Request\n\nLocation: ${alert.cityName}, ${alert.state}\nBounding Box: [${bbox.map(coord => coord.toFixed(4)).join(', ')}]\nResolution: 10m\nBands: RGB + NIR\n\nEstimated delivery: 2-6 hours\nFormat: GeoTIFF\n\nThis data will be used for your Maxar-trained damage detection model.`);
    }
  };

  const analyzeWithAI = (alert: FloodAlert) => {
    window.alert(`🤖 AI Damage Analysis Initiated\n\nLocation: ${alert.cityName}\nRisk Level: ${alert.riskLevel.toUpperCase()}\nPrecipitation: ${alert.precipitationData.total24h.toFixed(1)}mm/24h\n\nProcess:\n1. ✅ Weather data analyzed\n2. 🔄 Requesting satellite imagery...\n3. ⏳ Waiting for Maxar model analysis\n4. ⏳ Damage assessment pending\n\nYour trained model will process this data once satellite imagery is available.`);
  };

  const viewOnMap = (alert: FloodAlert) => {
    // Store the selected alert for map view
    localStorage.setItem('selectedAlert', JSON.stringify(alert));
    onNavigate('live-map');
  };

  const getRiskColor = (level: string): string => {
    switch (level) {
      case 'critical': return 'bg-red-500';
      case 'high': return 'bg-orange-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-green-500';
      default: return 'bg-gray-800/500';
    }
  };

  const getRiskTextColor = (level: string): string => {
    switch (level) {
      case 'critical': return 'text-red-700 bg-red-100 border-red-200';
      case 'high': return 'text-orange-700 bg-orange-100 border-orange-200';
      case 'medium': return 'text-yellow-700 bg-yellow-100 border-yellow-200';
      case 'low': return 'text-green-700 bg-green-100 border-green-200';
      default: return 'text-gray-300 bg-gray-800 border-gray-700';
    }
  };

  const filteredAlerts = filter === 'all' ? floodAlerts : floodAlerts.filter(alert => alert.riskLevel === filter);

  return (
    <div className="p-6 space-y-6">
      {/* Enhanced Control Panel */}
      <div className="bg-gradient-to-r from-cyan-600 to-blue-700 text-white rounded-lg shadow-xl shadow-black/50 p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-3xl font-bold mb-2">AI-Powered Flood Detection</h2>
            <p className="text-cyan-100">Real-time analysis of {floodAlerts.length > 0 ? floodAlerts.length : '100+'} Indian cities using advanced weather intelligence</p>
          </div>
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="autoScan"
                checked={autoScan}
                onChange={(e) => setAutoScan(e.target.checked)}
                className="rounded"
              />
              <label htmlFor="autoScan" className="text-sm text-cyan-100">Auto-scan (5 min)</label>
            </div>
            <button
              onClick={startFloodScan}
              disabled={loading}
              className="flex items-center space-x-2 px-6 py-3 bg-gray-900/60 backdrop-blur-sm border border-gray-800 bg-opacity-20 hover:bg-opacity-30 rounded-lg transition-all disabled:opacity-50"
            >
              <AlertTriangle className={`h-5 w-5 ${loading ? 'animate-pulse' : ''}`} />
              <span>{loading ? 'Scanning India...' : 'Start National Scan'}</span>
            </button>
          </div>
        </div>

        {loading && (
          <div className="mb-4">
            <div className="flex items-center justify-between text-sm text-cyan-100 mb-2">
              <span>🔍 Analyzing weather patterns across India...</span>
              <span>{scanProgress.toFixed(0)}%</span>
            </div>
            <div className="w-full bg-gray-900/60 backdrop-blur-sm border border-gray-800 bg-opacity-20 rounded-full h-3">
              <div 
                className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 h-3 rounded-full transition-all duration-500"
                style={{ width: `${scanProgress}%` }}
              ></div>
            </div>
            <p className="text-xs text-cyan-200 mt-2">
              Processing: Weather data → Flood risk analysis → Sentinel targeting → AI preparation
            </p>
          </div>
        )}
      </div>

      {/* Enhanced Statistics */}
      {floodAlerts.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
          <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-xl shadow-black/50 p-6 border-l-4 border-red-500">
            <div className="flex items-center">
              <AlertTriangle className="h-8 w-8 text-red-500 mr-3" />
              <div>
                <p className="text-sm font-medium text-gray-400">Critical Alerts</p>
                <p className="text-2xl font-bold text-gray-100">
                  {floodAlerts.filter(a => a.riskLevel === 'critical').length}
                </p>
                <p className="text-xs text-red-600">Immediate Action Required</p>
              </div>
            </div>
          </div>

          <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-xl shadow-black/50 p-6 border-l-4 border-orange-500">
            <div className="flex items-center">
              <AlertTriangle className="h-8 w-8 text-orange-500 mr-3" />
              <div>
                <p className="text-sm font-medium text-gray-400">High Risk</p>
                <p className="text-2xl font-bold text-gray-100">
                  {floodAlerts.filter(a => a.riskLevel === 'high').length}
                </p>
                <p className="text-xs text-orange-600">Monitor Closely</p>
              </div>
            </div>
          </div>

          <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-xl shadow-black/50 p-6 border-l-4 border-blue-500">
            <div className="flex items-center">
              <Satellite className="h-8 w-8 text-blue-500 mr-3" />
              <div>
                <p className="text-sm font-medium text-gray-400">Sentinel Targets</p>
                <p className="text-2xl font-bold text-gray-100">{sentinelTargets.length}</p>
                <p className="text-xs text-blue-600">Imagery Requested</p>
              </div>
            </div>
          </div>

          <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-xl shadow-black/50 p-6 border-l-4 border-green-500">
            <div className="flex items-center">
              <MapPin className="h-8 w-8 text-green-500 mr-3" />
              <div>
                <p className="text-sm font-medium text-gray-400">Cities Scanned</p>
                <p className="text-2xl font-bold text-gray-100">{floodAlerts.length}</p>
                <p className="text-xs text-green-600">Real-time Monitoring</p>
              </div>
            </div>
          </div>

          <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-xl shadow-black/50 p-6 border-l-4 border-purple-500">
            <div className="flex items-center">
              <Zap className="h-8 w-8 text-purple-500 mr-3" />
              <div>
                <p className="text-sm font-medium text-gray-400">AI Ready</p>
                <p className="text-2xl font-bold text-gray-100">
                  {floodAlerts.filter(a => a.riskLevel === 'high' || a.riskLevel === 'critical').length}
                </p>
                <p className="text-xs text-purple-600">For Model Analysis</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filter Controls */}
      {floodAlerts.length > 0 && (
        <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-xl shadow-black/50 p-4">
          <div className="flex items-center justify-between">
            <div className="flex space-x-2">
              {['all', 'critical', 'high', 'medium'].map((level) => (
                <button
                  key={level}
                  onClick={() => setFilter(level as any)}
                  className={`px-4 py-2 rounded-lg transition-colors ${
                    filter === level
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-800 text-gray-300 hover:bg-gray-200'
                  }`}
                >
                  {level.charAt(0).toUpperCase() + level.slice(1)}
                  {level !== 'all' && (
                    <span className="ml-2 bg-gray-900/60 backdrop-blur-sm border border-gray-800 bg-opacity-20 px-2 py-1 rounded-full text-xs">
                      {floodAlerts.filter(a => a.riskLevel === level).length}
                    </span>
                  )}
                </button>
              ))}
            </div>
            
            <div className="flex space-x-2">
              <button
                onClick={() => onNavigate('live-map')}
                className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200"
              >
                View on Map
              </button>
              <button
                onClick={() => {
                  const csvData = floodAlerts.map(alert => ({
                    City: alert.cityName,
                    State: alert.state,
                    RiskLevel: alert.riskLevel,
                    Precipitation24h: alert.precipitationData.total24h,
                    MaxHourly: alert.precipitationData.maxHourly,
                    Temperature: alert.weatherConditions.temperature,
                    SentinelRequired: alert.shouldTriggerSentinel
                  }));
                  
                  const csvContent = `data:text/csv;charset=utf-8,${Object.keys(csvData[0] || {}).join(',')}\n${csvData.map(row => Object.values(row).join(',')).join('\n')}`;
                  const link = document.createElement('a');
                  link.href = encodeURI(csvContent);
                  link.download = `flood_scan_${new Date().toISOString().split('T')[0]}.csv`;
                  link.click();
                }}
                className="px-4 py-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200"
              >
                Export Report
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sentinel Imagery Targets */}
      {sentinelTargets.length > 0 && (
        <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-xl shadow-black/50">
          <div className="p-6 border-b border-gray-700">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-100 flex items-center">
                <Satellite className="h-5 w-5 text-blue-500 mr-2" />
                Priority Areas for Satellite Analysis ({sentinelTargets.length})
              </h3>
              <button
                onClick={() => {
                  sentinelTargets.forEach(target => downloadSentinelData(target));
                }}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                <Download className="h-4 w-4" />
                <span>Download All Sentinel Data</span>
              </button>
            </div>
            <p className="text-sm text-gray-400 mt-1">
              High-risk areas requiring immediate satellite imagery for damage assessment
            </p>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {sentinelTargets.map((alert) => (
                <div key={alert.id} className="p-4 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-lg border border-blue-200 hover:shadow-lg shadow-black/40 transition-all">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-semibold text-gray-100">{alert.cityName}</h4>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getRiskTextColor(alert.riskLevel)}`}>
                      {alert.riskLevel.toUpperCase()}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 text-sm text-gray-400 mb-3">
                    <div className="flex items-center">
                      <MapPin className="h-3 w-3 mr-1" />
                      {alert.coordinates[0].toFixed(2)}°N
                    </div>
                    <div className="flex items-center">
                      <MapPin className="h-3 w-3 mr-1" />
                      {alert.coordinates[1].toFixed(2)}°E
                    </div>
                    <div className="flex items-center">
                      <Droplets className="h-3 w-3 mr-1" />
                      {alert.precipitationData.total24h.toFixed(1)}mm
                    </div>
                    <div className="flex items-center">
                      <Thermometer className="h-3 w-3 mr-1" />
                      {alert.weatherConditions.temperature}°C
                    </div>
                    {alert.mlPrediction && (
                      <div className="flex items-center">
                        <Zap className="h-3 w-3 mr-1" />
                        ML: {alert.mlPrediction.finalScore.toFixed(2)}
                      </div>
                    )}
                    {alert.modelConfidence && (
                      <div className="flex items-center">
                        <Eye className="h-3 w-3 mr-1" />
                        Conf: {(alert.modelConfidence * 100).toFixed(0)}%
                      </div>
                    )}
                  </div>
                  
                  {alert.sentinelCoordinates && (
                    <div className="mb-3 p-2 bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded text-xs">
                      <strong>Sentinel Bbox:</strong><br />
                      [{alert.sentinelCoordinates.bbox.map(coord => coord.toFixed(4)).join(', ')}]
                    </div>
                  )}
                  
                  <div className="flex space-x-2">
                    <button
                      onClick={() => downloadSentinelData(alert)}
                      className="flex-1 flex items-center justify-center space-x-1 px-3 py-2 bg-blue-600 text-white rounded text-xs hover:bg-blue-700"
                    >
                      <Download className="h-3 w-3" />
                      <span>Get Data</span>
                    </button>
                    <button
                      onClick={() => analyzeWithAI(alert)}
                      className="flex-1 flex items-center justify-center space-x-1 px-3 py-2 bg-purple-600 text-white rounded text-xs hover:bg-purple-700"
                    >
                      <Zap className="h-3 w-3" />
                      <span>AI Analyze</span>
                    </button>
                    <button
                      onClick={() => viewOnMap(alert)}
                      className="flex items-center justify-center px-2 py-2 bg-green-600 text-white rounded text-xs hover:bg-green-700"
                    >
                      <Eye className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* All Flood Alerts */}
      {floodAlerts.length > 0 && (
        <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-xl shadow-black/50">
          <div className="p-6 border-b border-gray-700">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-100 flex items-center">
                <AlertTriangle className="h-5 w-5 text-red-500 mr-2" />
                National Flood Risk Assessment ({filteredAlerts.length})
              </h3>
              <div className="flex space-x-2">
                <button
                  onClick={() => {
                    const highRiskCities = filteredAlerts.filter(a => a.riskLevel === 'high' || a.riskLevel === 'critical');
                    alert(`🎯 Quick Analysis Summary:\n\n🔴 Critical Risk: ${filteredAlerts.filter(a => a.riskLevel === 'critical').length} cities\n🟠 High Risk: ${filteredAlerts.filter(a => a.riskLevel === 'high').length} cities\n🟡 Medium Risk: ${filteredAlerts.filter(a => a.riskLevel === 'medium').length} cities\n\n🛰️ Satellite imagery needed for ${sentinelTargets.length} locations\n📊 Ready for ML model analysis: ${highRiskCities.length} areas`);
                  }}
                  className="px-4 py-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200"
                >
                  Quick Summary
                </button>
                <button
                  onClick={() => onNavigate('analytics')}
                  className="px-4 py-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200"
                >
                  View Analytics
                </button>
              </div>
            </div>
          </div>
          <div className="p-6">
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {filteredAlerts.map((alert) => (
                <div key={alert.id} className="flex items-start space-x-3 p-4 bg-gray-800/50 rounded-lg hover:bg-gray-800 transition-colors">
                  <div className={`w-4 h-4 rounded-full mt-2 ${getRiskColor(alert.riskLevel)} animate-pulse`}></div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-gray-100">{alert.cityName}, {alert.state}</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getRiskTextColor(alert.riskLevel)}`}>
                        {alert.riskLevel}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm text-gray-400 mb-3">
                      <div className="flex items-center">
                        <Droplets className="h-3 w-3 mr-1" />
                        {alert.precipitationData.total24h.toFixed(1)}mm/24h
                      </div>
                      <div className="flex items-center">
                        <Thermometer className="h-3 w-3 mr-1" />
                        {alert.weatherConditions.temperature}°C
                      </div>
                      <div className="flex items-center">
                        <Clock className="h-3 w-3 mr-1" />
                        {new Date(alert.timestamp).toLocaleTimeString()}
                      </div>
                      {alert.shouldTriggerSentinel && (
                        <div className="flex items-center text-blue-600">
                          <Satellite className="h-3 w-3 mr-1" />
                          Sentinel Ready
                        </div>
                      )}
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => viewOnMap(alert)}
                        className="px-3 py-1 bg-blue-100 text-blue-700 rounded text-xs hover:bg-blue-200"
                      >
                        View Location
                      </button>
                      {alert.shouldTriggerSentinel && (
                        <button
                          onClick={() => downloadSentinelData(alert)}
                          className="px-3 py-1 bg-purple-100 text-purple-700 rounded text-xs hover:bg-purple-200"
                        >
                          Get Satellite Data
                        </button>
                      )}
                      <button
                        onClick={() => analyzeWithAI(alert)}
                        className="px-3 py-1 bg-green-100 text-green-700 rounded text-xs hover:bg-green-200"
                      >
                        AI Analysis
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Getting Started Guide */}
      {floodAlerts.length === 0 && !loading && (
        <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-xl shadow-black/50 p-8 text-center">
          <Satellite className="h-16 w-16 text-blue-500 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-100 mb-2">Ready for National Flood Scan</h3>
          <p className="text-gray-400 mb-6">
            Click "Start National Scan" to analyze weather patterns across 100+ Indian cities and identify areas requiring satellite imagery for your ML damage detection model.
          </p>
          <button
            onClick={startFloodScan}
            className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
          >
            Begin Analysis
          </button>
        </div>
      )}
    </div>
  );
};

export default FloodMonitoring;