import React, { useState, useEffect } from 'react';
import { Truck, MapPin, Route, Clock, Fuel, Users, Navigation, AlertCircle } from 'lucide-react';

interface LogisticsRoute {
  id: string;
  vehicleId: string;
  driver: string;
  origin: string;
  destination: string;
  coordinates: {
    origin: [number, number];
    destination: [number, number];
  };
  status: 'planned' | 'in-progress' | 'completed' | 'delayed';
  distance: number;
  estimatedTime: number;
  actualTime?: number;
  cargo: string[];
  priority: 'low' | 'medium' | 'high' | 'critical';
  departureTime: string;
  arrivalTime?: string;
}

interface LogisticsProps {
  onNavigate: (section: string) => void;
}

const Logistics: React.FC<LogisticsProps> = ({ onNavigate }) => {
  const [routes, setRoutes] = useState<LogisticsRoute[]>([]);
  const [filter, setFilter] = useState<'all' | 'planned' | 'in-progress' | 'completed' | 'delayed'>('all');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadRoutes();
  }, []);

  const loadRoutes = async () => {
    setLoading(true);
    setTimeout(() => {
      setRoutes([
        {
          id: '1',
          vehicleId: 'TRK-001',
          driver: 'Rajesh Kumar',
          origin: 'Mumbai Central Warehouse',
          destination: 'Thane Relief Center',
          coordinates: {
            origin: [19.0760, 72.8777],
            destination: [19.2183, 72.9781],
          },
          status: 'in-progress',
          distance: 35,
          estimatedTime: 90,
          cargo: ['Water Bottles (1000)', 'Food Kits (500)', 'Medical Supplies'],
          priority: 'critical',
          departureTime: new Date(Date.now() - 3600000).toISOString(),
        },
        {
          id: '2',
          vehicleId: 'TRK-002',
          driver: 'Suresh Patel',
          origin: 'Chennai Distribution Hub',
          destination: 'Kanchipuram Emergency Camp',
          coordinates: {
            origin: [13.0827, 80.2707],
            destination: [12.8342, 79.7036],
          },
          status: 'planned',
          distance: 75,
          estimatedTime: 150,
          cargo: ['Blankets (300)', 'Tarpaulins (150)', 'Generators (5)'],
          priority: 'high',
          departureTime: new Date(Date.now() + 1800000).toISOString(),
        },
        {
          id: '3',
          vehicleId: 'TRK-003',
          driver: 'Amit Singh',
          origin: 'Kolkata Supply Center',
          destination: 'Howrah Relief Camp',
          coordinates: {
            origin: [22.5726, 88.3639],
            destination: [22.5958, 88.2636],
          },
          status: 'completed',
          distance: 15,
          estimatedTime: 45,
          actualTime: 50,
          cargo: ['Rice Bags (100)', 'Cooking Oil (50L)', 'Water Purification Tablets'],
          priority: 'medium',
          departureTime: new Date(Date.now() - 7200000).toISOString(),
          arrivalTime: new Date(Date.now() - 4200000).toISOString(),
        },
        {
          id: '4',
          vehicleId: 'TRK-004',
          driver: 'Vikram Reddy',
          origin: 'Bangalore Logistics Hub',
          destination: 'Mysore Emergency Center',
          coordinates: {
            origin: [12.9716, 77.5946],
            destination: [12.2958, 76.6394],
          },
          status: 'delayed',
          distance: 145,
          estimatedTime: 180,
          cargo: ['Emergency Lights (200)', 'Fuel Containers (20)', 'Communication Equipment'],
          priority: 'high',
          departureTime: new Date(Date.now() - 5400000).toISOString(),
        },
      ]);
      setLoading(false);
    }, 800);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'planned': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'in-progress': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'completed': return 'bg-green-100 text-green-800 border-green-200';
      case 'delayed': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-800 text-gray-200 border-gray-700';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'text-red-600';
      case 'high': return 'text-orange-600';
      case 'medium': return 'text-yellow-600';
      case 'low': return 'text-green-600';
      default: return 'text-gray-400';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'planned': return <Clock className="h-4 w-4" />;
      case 'in-progress': return <Truck className="h-4 w-4" />;
      case 'completed': return <MapPin className="h-4 w-4" />;
      case 'delayed': return <AlertCircle className="h-4 w-4" />;
      default: return <Route className="h-4 w-4" />;
    }
  };

  const filteredRoutes = filter === 'all' ? routes : routes.filter(route => route.status === filter);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-lg shadow-black/40 p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-100">Logistics & Distribution</h2>
            <p className="text-gray-400">Real-time tracking and optimization of relief supply delivery routes</p>
          </div>
          <div className="flex space-x-2">
            <button
              onClick={loadRoutes}
              disabled={loading}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              <Navigation className={`h-4 w-4 ${loading ? 'animate-pulse' : ''}`} />
              <span>{loading ? 'Loading...' : 'Refresh Routes'}</span>
            </button>
            <button className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
              <Route className="h-4 w-4" />
              <span>Plan Route</span>
            </button>
          </div>
        </div>

        {/* Filter Buttons */}
        <div className="flex space-x-2">
          {['all', 'planned', 'in-progress', 'completed', 'delayed'].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status as any)}
              className={`px-4 py-2 rounded-lg transition-colors ${
                filter === status
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-200'
              }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1).replace('-', ' ')}
              {status !== 'all' && (
                <span className="ml-2 bg-gray-900/60 backdrop-blur-sm border border-gray-800 bg-opacity-20 px-2 py-1 rounded-full text-xs">
                  {routes.filter(r => r.status === status).length}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-lg shadow-black/40 p-6 border-l-4 border-yellow-500">
          <div className="flex items-center">
            <Truck className="h-8 w-8 text-yellow-500 mr-3" />
            <div>
              <p className="text-sm font-medium text-gray-400">Active Routes</p>
              <p className="text-2xl font-bold text-gray-100">
                {routes.filter(r => r.status === 'in-progress').length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-lg shadow-black/40 p-6 border-l-4 border-blue-500">
          <div className="flex items-center">
            <Route className="h-8 w-8 text-blue-500 mr-3" />
            <div>
              <p className="text-sm font-medium text-gray-400">Total Distance</p>
              <p className="text-2xl font-bold text-gray-100">
                {routes.reduce((total, route) => total + route.distance, 0)} km
              </p>
            </div>
          </div>
        </div>

        <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-lg shadow-black/40 p-6 border-l-4 border-green-500">
          <div className="flex items-center">
            <MapPin className="h-8 w-8 text-green-500 mr-3" />
            <div>
              <p className="text-sm font-medium text-gray-400">Completed Today</p>
              <p className="text-2xl font-bold text-gray-100">
                {routes.filter(r => r.status === 'completed').length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-lg shadow-black/40 p-6 border-l-4 border-red-500">
          <div className="flex items-center">
            <AlertCircle className="h-8 w-8 text-red-500 mr-3" />
            <div>
              <p className="text-sm font-medium text-gray-400">Delayed Routes</p>
              <p className="text-2xl font-bold text-gray-100">
                {routes.filter(r => r.status === 'delayed').length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Routes List */}
      <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-lg shadow-black/40">
        <div className="p-6 border-b border-gray-700">
          <h3 className="text-lg font-semibold text-gray-100">
            Delivery Routes
            <span className="ml-2 text-sm text-gray-500">({filteredRoutes.length})</span>
          </h3>
        </div>
        <div className="p-6">
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              <p className="text-gray-400 mt-2">Loading routes...</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredRoutes.map((route) => (
                <div key={route.id} className="border border-gray-700 rounded-lg p-4 hover:shadow-lg shadow-black/40 transition-shadow">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-start space-x-3">
                      <Truck className="h-6 w-6 text-blue-600 mt-1" />
                      <div>
                        <div className="flex items-center space-x-2 mb-1">
                          <h4 className="font-semibold text-gray-100">{route.vehicleId}</h4>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(route.status)} flex items-center space-x-1`}>
                            {getStatusIcon(route.status)}
                            <span>{route.status.replace('-', ' ').toUpperCase()}</span>
                          </span>
                          <span className={`text-xs font-medium ${getPriorityColor(route.priority)}`}>
                            {route.priority.toUpperCase()} PRIORITY
                          </span>
                        </div>
                        <div className="text-sm text-gray-400 mb-2">
                          <div className="flex items-center space-x-1 mb-1">
                            <Users className="h-4 w-4" />
                            <span>Driver: {route.driver}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <MapPin className="h-4 w-4" />
                            <span>{route.origin} → {route.destination}</span>
                          </div>
                        </div>
                        <div className="flex items-center space-x-4 text-sm text-gray-500">
                          <div className="flex items-center">
                            <Route className="h-4 w-4 mr-1" />
                            {route.distance} km
                          </div>
                          <div className="flex items-center">
                            <Clock className="h-4 w-4 mr-1" />
                            {route.estimatedTime} min
                            {route.actualTime && ` (actual: ${route.actualTime} min)`}
                          </div>
                          <div className="flex items-center">
                            <Clock className="h-4 w-4 mr-1" />
                            Departed: {new Date(route.departureTime).toLocaleTimeString()}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <button className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 text-sm">
                        Track Live
                      </button>
                      <button className="px-3 py-1 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 text-sm">
                        Contact Driver
                      </button>
                    </div>
                  </div>
                  
                  {/* Cargo List */}
                  <div className="bg-gray-800/50 rounded-lg p-3">
                    <h5 className="font-medium text-gray-100 mb-2">Cargo:</h5>
                    <div className="flex flex-wrap gap-2">
                      {route.cargo.map((item, index) => (
                        <span key={index} className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 px-3 py-1 rounded-full text-sm text-gray-300 border">
                          {item}
                        </span>
                      ))}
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

export default Logistics;