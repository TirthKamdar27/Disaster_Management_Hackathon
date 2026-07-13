import React, { useState, useEffect } from 'react';
import { AlertTriangle, MapPin, Clock, Users, Phone, CheckCircle, XCircle } from 'lucide-react';
import { DisasterAlert } from '../types';

interface DisasterAlertsProps {
  onNavigate: (section: string) => void;
}

const DisasterAlerts: React.FC<DisasterAlertsProps> = ({ onNavigate }) => {
  const [alerts, setAlerts] = useState<DisasterAlert[]>([]);
  const [filter, setFilter] = useState<'all' | 'critical' | 'high' | 'medium' | 'low'>('all');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadAlerts();
  }, []);

  const loadAlerts = async () => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setAlerts([
        {
          id: '1',
          type: 'flood',
          location: 'Mumbai Central, Maharashtra',
          coordinates: [19.0760, 72.8777],
          severity: 'critical',
          timestamp: new Date().toISOString(),
          description: 'Severe urban flooding due to heavy monsoon rains. Multiple areas waterlogged.',
        },
        {
          id: '2',
          type: 'storm',
          location: 'Chennai Marina, Tamil Nadu',
          coordinates: [13.0827, 80.2707],
          severity: 'high',
          timestamp: new Date(Date.now() - 1800000).toISOString(),
          description: 'Cyclonic winds affecting coastal regions. Storm surge warning issued.',
        },
        {
          id: '3',
          type: 'flood',
          location: 'Kolkata, West Bengal',
          coordinates: [22.5726, 88.3639],
          severity: 'medium',
          timestamp: new Date(Date.now() - 3600000).toISOString(),
          description: 'River water levels rising. Precautionary evacuation in low-lying areas.',
        },
        {
          id: '4',
          type: 'drought',
          location: 'Rajkot, Gujarat',
          coordinates: [22.3039, 70.8022],
          severity: 'high',
          timestamp: new Date(Date.now() - 7200000).toISOString(),
          description: 'Severe water shortage affecting agricultural areas. Emergency water supply needed.',
        },
        {
          id: '5',
          type: 'earthquake',
          location: 'Shimla, Himachal Pradesh',
          coordinates: [31.1048, 77.1734],
          severity: 'medium',
          timestamp: new Date(Date.now() - 10800000).toISOString(),
          description: 'Magnitude 4.2 earthquake recorded. No major damage reported.',
        },
      ]);
      setLoading(false);
    }, 1000);
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-800 text-gray-200 border-gray-700';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'flood': return '🌊';
      case 'storm': return '🌪️';
      case 'drought': return '🏜️';
      case 'earthquake': return '🏔️';
      default: return '⚠️';
    }
  };

  const filteredAlerts = filter === 'all' ? alerts : alerts.filter(alert => alert.severity === filter);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-lg shadow-black/40 p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-100">Active Disaster Alerts</h2>
            <p className="text-gray-400">Real-time monitoring of disaster situations across India</p>
          </div>
          <button
            onClick={loadAlerts}
            disabled={loading}
            className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
          >
            <AlertTriangle className={`h-4 w-4 ${loading ? 'animate-pulse' : ''}`} />
            <span>{loading ? 'Refreshing...' : 'Refresh Alerts'}</span>
          </button>
        </div>

        {/* Filter Buttons */}
        <div className="flex space-x-2">
          {['all', 'critical', 'high', 'medium', 'low'].map((severity) => (
            <button
              key={severity}
              onClick={() => setFilter(severity as any)}
              className={`px-4 py-2 rounded-lg transition-colors ${
                filter === severity
                  ? 'bg-red-600 text-white'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-200'
              }`}
            >
              {severity.charAt(0).toUpperCase() + severity.slice(1)}
              {severity !== 'all' && (
                <span className="ml-2 bg-gray-900/60 backdrop-blur-sm border border-gray-800 bg-opacity-20 px-2 py-1 rounded-full text-xs">
                  {alerts.filter(a => a.severity === severity).length}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-lg shadow-black/40 p-6 border-l-4 border-red-500">
          <div className="flex items-center">
            <AlertTriangle className="h-8 w-8 text-red-500 mr-3" />
            <div>
              <p className="text-sm font-medium text-gray-400">Critical Alerts</p>
              <p className="text-2xl font-bold text-gray-100">
                {alerts.filter(a => a.severity === 'critical').length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-lg shadow-black/40 p-6 border-l-4 border-orange-500">
          <div className="flex items-center">
            <AlertTriangle className="h-8 w-8 text-orange-500 mr-3" />
            <div>
              <p className="text-sm font-medium text-gray-400">High Priority</p>
              <p className="text-2xl font-bold text-gray-100">
                {alerts.filter(a => a.severity === 'high').length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-lg shadow-black/40 p-6 border-l-4 border-blue-500">
          <div className="flex items-center">
            <Users className="h-8 w-8 text-blue-500 mr-3" />
            <div>
              <p className="text-sm font-medium text-gray-400">People Affected</p>
              <p className="text-2xl font-bold text-gray-100">15,847</p>
            </div>
          </div>
        </div>

        <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-lg shadow-black/40 p-6 border-l-4 border-green-500">
          <div className="flex items-center">
            <CheckCircle className="h-8 w-8 text-green-500 mr-3" />
            <div>
              <p className="text-sm font-medium text-gray-400">Resolved Today</p>
              <p className="text-2xl font-bold text-gray-100">8</p>
            </div>
          </div>
        </div>
      </div>

      {/* Alerts List */}
      <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-lg shadow-black/40">
        <div className="p-6 border-b border-gray-700">
          <h3 className="text-lg font-semibold text-gray-100">
            {filter === 'all' ? 'All Alerts' : `${filter.charAt(0).toUpperCase() + filter.slice(1)} Priority Alerts`}
            <span className="ml-2 text-sm text-gray-500">({filteredAlerts.length})</span>
          </h3>
        </div>
        <div className="p-6">
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600 mx-auto"></div>
              <p className="text-gray-400 mt-2">Loading alerts...</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredAlerts.map((alert) => (
                <div key={alert.id} className="border border-gray-700 rounded-lg p-4 hover:shadow-lg shadow-black/40 transition-shadow">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3">
                      <div className="text-2xl">{getTypeIcon(alert.type)}</div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <h4 className="font-semibold text-gray-100">{alert.location}</h4>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getSeverityColor(alert.severity)}`}>
                            {alert.severity.toUpperCase()}
                          </span>
                        </div>
                        <p className="text-gray-400 mb-2">{alert.description}</p>
                        <div className="flex items-center space-x-4 text-sm text-gray-500">
                          <div className="flex items-center">
                            <Clock className="h-4 w-4 mr-1" />
                            {new Date(alert.timestamp).toLocaleString()}
                          </div>
                          <div className="flex items-center">
                            <MapPin className="h-4 w-4 mr-1" />
                            {alert.coordinates[0].toFixed(4)}, {alert.coordinates[1].toFixed(4)}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <button className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 text-sm">
                        View Details
                      </button>
                      <button className="px-3 py-1 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 text-sm">
                        Mark Resolved
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DisasterAlerts;