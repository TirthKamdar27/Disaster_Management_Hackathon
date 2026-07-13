import React, { useState } from 'react';
import { Bell, Search, User, Settings, LogOut, Shield, Wifi } from 'lucide-react';

interface HeaderProps {
  activeSection: string;
  onNavigate: (section: string) => void;
}

const Header: React.FC<HeaderProps> = ({ activeSection, onNavigate }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const getSectionTitle = (section: string) => {
    const titles: { [key: string]: string } = {
      dashboard: 'Emergency Operations Center',
      'live-map': 'Live Disaster Monitoring',
      'flood-monitoring': 'AI Flood Detection System',
      alerts: 'Active Disaster Alerts',
      weather: 'Weather & Climate Analysis',
      supplies: 'Supply Chain Management',
      logistics: 'Smart Logistics & Route Optimization',
      analytics: 'Response Analytics & AI Insights',
      settings: 'System Configuration',
    };
    return titles[section] || 'Disaster Response System';
  };

  const getSectionDescription = (section: string) => {
    const descriptions: { [key: string]: string } = {
      dashboard: 'Real-time overview of all emergency operations across India',
      'live-map': 'Interactive mapping with satellite overlays and real-time alerts',
      'flood-monitoring': 'AI-powered flood detection using weather data and satellite imagery',
      alerts: 'Centralized alert management and emergency response coordination',
      weather: 'Comprehensive weather monitoring and flood risk analysis',
      supplies: 'Intelligent supply chain optimization and resource allocation',
      logistics: 'AI-driven route planning and delivery optimization',
      analytics: 'Advanced analytics and machine learning insights',
      settings: 'System configuration and API management',
    };
    return descriptions[section] || 'Advanced disaster response and supply chain management';
  };

  const notifications = [
    { id: 1, type: 'critical', message: 'Critical flood alert in Mumbai', time: '2 min ago' },
    { id: 2, type: 'warning', message: 'Supply shortage predicted in Chennai', time: '15 min ago' },
    { id: 3, type: 'info', message: 'Route optimization completed', time: '1 hour ago' },
  ];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      // Simulate search functionality
      alert(`Searching for: ${searchQuery}`);
      setSearchQuery('');
    }
  };

  return (
    <header className="bg-gray-900/95 backdrop-blur-sm shadow-lg border-b border-gray-800 px-6 py-4 relative z-50">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <div className="flex items-center space-x-3 mb-2">
            <h2 className="text-2xl font-bold text-gray-100">
              {getSectionTitle(activeSection)}
            </h2>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-xs text-green-600 font-medium">LIVE</span>
            </div>
          </div>
          <p className="text-sm text-gray-400">
            {getSectionDescription(activeSection)}
          </p>
        </div>
        
        <div className="flex items-center space-x-4">
          {/* Search */}
          <form onSubmit={handleSearch} className="relative">
              <Search className="h-5 w-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search locations, alerts, supplies..."
              className="pl-10 pr-4 py-2 w-80 bg-gray-800 border border-gray-700 text-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-gray-500"
            />
          </form>
          
          {/* System Status */}
          <div className="flex items-center space-x-2 px-3 py-2 bg-green-900/30 border border-green-800/50 rounded-lg">
            <Wifi className="h-4 w-4 text-green-400" />
            <span className="text-sm font-medium text-green-400">All Systems Online</span>
          </div>
          
          {/* Notifications */}
          <div className="relative">
            <button 
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2 text-gray-400 hover:text-gray-100 hover:bg-gray-800 rounded-lg transition-colors"
            >
              <Bell className="h-5 w-5" />
              <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center animate-pulse">
                {notifications.length}
              </span>
            </button>
            
            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 bg-gray-800 rounded-lg shadow-xl border border-gray-700 z-50 overflow-hidden">
                <div className="p-4 border-b border-gray-700">
                  <h3 className="font-semibold text-gray-100">Emergency Notifications</h3>
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {notifications.map((notification) => (
                    <div key={notification.id} className="p-4 border-b border-gray-700 hover:bg-gray-700/50">
                      <div className="flex items-start space-x-3">
                        <div className={`w-2 h-2 rounded-full mt-2 ${
                          notification.type === 'critical' ? 'bg-red-500' :
                          notification.type === 'warning' ? 'bg-yellow-500' : 'bg-blue-500'
                        }`}></div>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-gray-200">{notification.message}</p>
                          <p className="text-xs text-gray-500">{notification.time}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="p-3 border-t border-gray-700 bg-gray-800/80">
                  <button 
                    onClick={() => onNavigate('alerts')}
                    className="w-full text-center text-sm text-blue-400 hover:text-blue-300 font-medium"
                  >
                    View All Alerts
                  </button>
                </div>
              </div>
            )}
          </div>
          
          {/* User Menu */}
          <div className="relative">
            <button 
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center space-x-2 p-2 text-gray-400 hover:text-gray-100 hover:bg-gray-800 rounded-lg transition-colors"
            >
              <User className="h-5 w-5" />
              <span className="text-sm font-medium">Emergency Team</span>
            </button>
            
            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-gray-800 rounded-lg shadow-xl border border-gray-700 z-50 overflow-hidden">
                <div className="p-3 border-b border-gray-700">
                  <p className="font-medium text-gray-200">Emergency Coordinator</p>
                  <p className="text-xs text-gray-400">admin@disaster-response.in</p>
                </div>
                <div className="py-2">
                  <button 
                    onClick={() => {
                      onNavigate('settings');
                      setShowUserMenu(false);
                    }}
                    className="w-full flex items-center space-x-2 px-4 py-2 text-left text-gray-300 hover:bg-gray-700/50 hover:text-white"
                  >
                    <Settings className="h-4 w-4" />
                    <span>Settings</span>
                  </button>
                  <button className="w-full flex items-center space-x-2 px-4 py-2 text-left text-gray-300 hover:bg-gray-700/50 hover:text-white">
                    <Shield className="h-4 w-4" />
                    <span>Security</span>
                  </button>
                  <button className="w-full flex items-center space-x-2 px-4 py-2 text-left text-red-400 hover:bg-red-900/30 hover:text-red-300">
                    <LogOut className="h-4 w-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Click outside to close dropdowns */}
      {(showNotifications || showUserMenu) && (
        <div 
          className="fixed inset-0 z-40" 
          onClick={() => {
            setShowNotifications(false);
            setShowUserMenu(false);
          }}
        ></div>
      )}
    </header>
  );
};

export default Header;