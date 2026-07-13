import React, { useState, useEffect } from 'react';
import { Package, Truck, MapPin, Clock, AlertCircle, CheckCircle, XCircle } from 'lucide-react';
import { SupplyRequest } from '../types';

interface SupplyChainProps {
  onNavigate: (section: string) => void;
}

const SupplyChain: React.FC<SupplyChainProps> = ({ onNavigate }) => {
  const [supplyRequests, setSupplyRequests] = useState<SupplyRequest[]>([]);
  const [filter, setFilter] = useState<'all' | 'pending' | 'in-transit' | 'delivered'>('all');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadSupplyRequests();
  }, []);

  const loadSupplyRequests = async () => {
    setLoading(true);
    setTimeout(() => {
      setSupplyRequests([
        {
          id: '1',
          location: 'Mumbai Relief Center',
          coordinates: [19.0760, 72.8777],
          items: [
            { name: 'Drinking Water (Bottles)', quantity: 1000, priority: 'critical' },
            { name: 'Emergency Food Kits', quantity: 500, priority: 'high' },
            { name: 'Medical Supplies', quantity: 200, priority: 'critical' },
          ],
          status: 'pending',
          requestedAt: new Date().toISOString(),
        },
        {
          id: '2',
          location: 'Chennai Flood Relief Camp',
          coordinates: [13.0827, 80.2707],
          items: [
            { name: 'Blankets', quantity: 300, priority: 'medium' },
            { name: 'Tarpaulins', quantity: 150, priority: 'high' },
            { name: 'Water Purification Tablets', quantity: 1000, priority: 'high' },
          ],
          status: 'in-transit',
          requestedAt: new Date(Date.now() - 3600000).toISOString(),
        },
        {
          id: '3',
          location: 'Kolkata Emergency Center',
          coordinates: [22.5726, 88.3639],
          items: [
            { name: 'Rice (50kg bags)', quantity: 100, priority: 'high' },
            { name: 'Cooking Oil', quantity: 50, priority: 'medium' },
          ],
          status: 'delivered',
          requestedAt: new Date(Date.now() - 7200000).toISOString(),
        },
        {
          id: '4',
          location: 'Bangalore Distribution Hub',
          coordinates: [12.9716, 77.5946],
          items: [
            { name: 'Generators', quantity: 10, priority: 'high' },
            { name: 'Fuel (Diesel)', quantity: 500, priority: 'high' },
            { name: 'Emergency Lights', quantity: 200, priority: 'medium' },
          ],
          status: 'pending',
          requestedAt: new Date(Date.now() - 1800000).toISOString(),
        },
      ]);
      setLoading(false);
    }, 800);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'in-transit': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'delivered': return 'bg-green-100 text-green-800 border-green-200';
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
      case 'pending': return <Clock className="h-4 w-4" />;
      case 'in-transit': return <Truck className="h-4 w-4" />;
      case 'delivered': return <CheckCircle className="h-4 w-4" />;
      default: return <AlertCircle className="h-4 w-4" />;
    }
  };

  const filteredRequests = filter === 'all' ? supplyRequests : supplyRequests.filter(req => req.status === filter);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-lg shadow-black/40 p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-100">Supply Chain Management</h2>
            <p className="text-gray-400">Track and manage disaster relief supplies and distribution</p>
          </div>
          <div className="flex space-x-2">
            <button
              onClick={loadSupplyRequests}
              disabled={loading}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              <Package className={`h-4 w-4 ${loading ? 'animate-pulse' : ''}`} />
              <span>{loading ? 'Loading...' : 'Refresh'}</span>
            </button>
            <button className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
              <Package className="h-4 w-4" />
              <span>New Request</span>
            </button>
          </div>
        </div>

        {/* Filter Buttons */}
        <div className="flex space-x-2">
          {['all', 'pending', 'in-transit', 'delivered'].map((status) => (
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
                  {supplyRequests.filter(r => r.status === status).length}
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
            <Clock className="h-8 w-8 text-yellow-500 mr-3" />
            <div>
              <p className="text-sm font-medium text-gray-400">Pending Requests</p>
              <p className="text-2xl font-bold text-gray-100">
                {supplyRequests.filter(r => r.status === 'pending').length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-lg shadow-black/40 p-6 border-l-4 border-blue-500">
          <div className="flex items-center">
            <Truck className="h-8 w-8 text-blue-500 mr-3" />
            <div>
              <p className="text-sm font-medium text-gray-400">In Transit</p>
              <p className="text-2xl font-bold text-gray-100">
                {supplyRequests.filter(r => r.status === 'in-transit').length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-lg shadow-black/40 p-6 border-l-4 border-green-500">
          <div className="flex items-center">
            <CheckCircle className="h-8 w-8 text-green-500 mr-3" />
            <div>
              <p className="text-sm font-medium text-gray-400">Delivered Today</p>
              <p className="text-2xl font-bold text-gray-100">
                {supplyRequests.filter(r => r.status === 'delivered').length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-lg shadow-black/40 p-6 border-l-4 border-purple-500">
          <div className="flex items-center">
            <Package className="h-8 w-8 text-purple-500 mr-3" />
            <div>
              <p className="text-sm font-medium text-gray-400">Total Items</p>
              <p className="text-2xl font-bold text-gray-100">
                {supplyRequests.reduce((total, req) => 
                  total + req.items.reduce((sum, item) => sum + item.quantity, 0), 0
                )}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Supply Requests List */}
      <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-lg shadow-black/40">
        <div className="p-6 border-b border-gray-700">
          <h3 className="text-lg font-semibold text-gray-100">
            Supply Requests
            <span className="ml-2 text-sm text-gray-500">({filteredRequests.length})</span>
          </h3>
        </div>
        <div className="p-6">
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              <p className="text-gray-400 mt-2">Loading supply requests...</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredRequests.map((request) => (
                <div key={request.id} className="border border-gray-700 rounded-lg p-4 hover:shadow-lg shadow-black/40 transition-shadow">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-start space-x-3">
                      <Package className="h-6 w-6 text-blue-600 mt-1" />
                      <div>
                        <div className="flex items-center space-x-2 mb-1">
                          <h4 className="font-semibold text-gray-100">{request.location}</h4>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(request.status)} flex items-center space-x-1`}>
                            {getStatusIcon(request.status)}
                            <span>{request.status.replace('-', ' ').toUpperCase()}</span>
                          </span>
                        </div>
                        <div className="flex items-center space-x-4 text-sm text-gray-500 mb-3">
                          <div className="flex items-center">
                            <MapPin className="h-4 w-4 mr-1" />
                            {request.coordinates[0].toFixed(4)}, {request.coordinates[1].toFixed(4)}
                          </div>
                          <div className="flex items-center">
                            <Clock className="h-4 w-4 mr-1" />
                            {new Date(request.requestedAt).toLocaleString()}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <button className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 text-sm">
                        Track
                      </button>
                      <button className="px-3 py-1 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 text-sm">
                        Update Status
                      </button>
                    </div>
                  </div>
                  
                  {/* Items List */}
                  <div className="bg-gray-800/50 rounded-lg p-3">
                    <h5 className="font-medium text-gray-100 mb-2">Requested Items:</h5>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                      {request.items.map((item, index) => (
                        <div key={index} className="flex items-center justify-between bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded p-2">
                          <div>
                            <span className="text-sm font-medium text-gray-100">{item.name}</span>
                            <span className="text-xs text-gray-500 block">Qty: {item.quantity}</span>
                          </div>
                          <span className={`text-xs font-medium ${getPriorityColor(item.priority)}`}>
                            {item.priority}
                          </span>
                        </div>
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

export default SupplyChain;