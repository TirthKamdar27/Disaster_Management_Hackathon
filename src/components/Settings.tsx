import React, { useState } from 'react';
import { Settings as SettingsIcon, User, Bell, Shield, Database, Map, Wifi, Save } from 'lucide-react';

interface SettingsProps {
  onNavigate: (section: string) => void;
}

const Settings: React.FC<SettingsProps> = ({ onNavigate }) => {
  const [activeTab, setActiveTab] = useState('general');
  const [settings, setSettings] = useState({
    general: {
      organizationName: 'National Disaster Response Force',
      timezone: 'Asia/Kolkata',
      language: 'en',
      autoRefresh: true,
      refreshInterval: 30,
    },
    notifications: {
      emailAlerts: true,
      smsAlerts: true,
      pushNotifications: true,
      criticalOnly: false,
      alertSound: true,
    },
    map: {
      defaultZoom: 6,
      defaultCenter: 'india',
      satelliteView: false,
      showRiskZones: true,
      showWeatherOverlay: true,
    },
    api: {
      weatherApiKey: '',
      sentinelApiKey: '',
      maxarApiKey: '',
      rateLimitPerHour: 1000,
    },
  });

  const handleSettingChange = (category: string, key: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category as keyof typeof prev],
        [key]: value,
      },
    }));
  };

  
  const saveSettings = () => {
    // Simulate saving settings
    alert('Settings saved successfully!');
  };

  const tabs = [
    { id: 'general', label: 'General', icon: SettingsIcon },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'map', label: 'Map Settings', icon: Map },
    { id: 'api', label: 'API Configuration', icon: Database },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-lg shadow-black/40 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-100">System Settings</h2>
            <p className="text-gray-400">Configure your disaster response system preferences</p>
          </div>
          <button
            onClick={saveSettings}
            className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
          >
            <Save className="h-4 w-4" />
            <span>Save Changes</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-lg shadow-black/40 p-4">
          <nav className="space-y-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                  activeTab === tab.id
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-300 hover:bg-gray-800'
                }`}
              >
                <tab.icon className="h-5 w-5" />
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Settings Content */}
        <div className="lg:col-span-3 bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-lg shadow-black/40 p-6">
          {activeTab === 'general' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-100">General Settings</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Organization Name
                  </label>
                  <input
                    type="text"
                    value={settings.general.organizationName}
                    onChange={(e) => handleSettingChange('general', 'organizationName', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Timezone
                  </label>
                  <select
                    value={settings.general.timezone}
                    onChange={(e) => handleSettingChange('general', 'timezone', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                    <option value="UTC">UTC</option>
                    <option value="Asia/Dubai">Asia/Dubai</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Language
                  </label>
                  <select
                    value={settings.general.language}
                    onChange={(e) => handleSettingChange('general', 'language', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="en">English</option>
                    <option value="hi">Hindi</option>
                    <option value="ta">Tamil</option>
                    <option value="te">Telugu</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Auto Refresh Interval (seconds)
                  </label>
                  <input
                    type="number"
                    value={settings.general.refreshInterval}
                    onChange={(e) => handleSettingChange('general', 'refreshInterval', parseInt(e.target.value))}
                    className="w-full px-3 py-2 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="autoRefresh"
                  checked={settings.general.autoRefresh}
                  onChange={(e) => handleSettingChange('general', 'autoRefresh', e.target.checked)}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-700 rounded"
                />
                <label htmlFor="autoRefresh" className="ml-2 text-sm text-gray-300">
                  Enable automatic data refresh
                </label>
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-100">Notification Settings</h3>
              
              <div className="space-y-4">
                {[
                  { key: 'emailAlerts', label: 'Email Alerts', description: 'Receive alerts via email' },
                  { key: 'smsAlerts', label: 'SMS Alerts', description: 'Receive alerts via SMS' },
                  { key: 'pushNotifications', label: 'Push Notifications', description: 'Browser push notifications' },
                  { key: 'criticalOnly', label: 'Critical Only', description: 'Only receive critical severity alerts' },
                  { key: 'alertSound', label: 'Alert Sound', description: 'Play sound for new alerts' },
                ].map((item) => (
                  <div key={item.key} className="flex items-center justify-between p-4 bg-gray-800/50 rounded-lg">
                    <div>
                      <h4 className="font-medium text-gray-100">{item.label}</h4>
                      <p className="text-sm text-gray-400">{item.description}</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.notifications[item.key as keyof typeof settings.notifications] as boolean}
                      onChange={(e) => handleSettingChange('notifications', item.key, e.target.checked)}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-700 rounded"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'map' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-100">Map Configuration</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Default Zoom Level
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="18"
                    value={settings.map.defaultZoom}
                    onChange={(e) => handleSettingChange('map', 'defaultZoom', parseInt(e.target.value))}
                    className="w-full"
                  />
                  <span className="text-sm text-gray-400">Current: {settings.map.defaultZoom}</span>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Default Center
                  </label>
                  <select
                    value={settings.map.defaultCenter}
                    onChange={(e) => handleSettingChange('map', 'defaultCenter', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="india">India (Center)</option>
                    <option value="mumbai">Mumbai</option>
                    <option value="delhi">Delhi</option>
                    <option value="bangalore">Bangalore</option>
                  </select>
                </div>
              </div>

              <div className="space-y-4">
                {[
                  { key: 'satelliteView', label: 'Default to Satellite View', description: 'Start with satellite imagery instead of street map' },
                  { key: 'showRiskZones', label: 'Show Risk Zones', description: 'Display flood risk overlays on map' },
                  { key: 'showWeatherOverlay', label: 'Weather Overlay', description: 'Show weather data on map by default' },
                ].map((item) => (
                  <div key={item.key} className="flex items-center justify-between p-4 bg-gray-800/50 rounded-lg">
                    <div>
                      <h4 className="font-medium text-gray-100">{item.label}</h4>
                      <p className="text-sm text-gray-400">{item.description}</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={settings.map[item.key as keyof typeof settings.map] as boolean}
                      onChange={(e) => handleSettingChange('map', item.key, e.target.checked)}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-700 rounded"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'api' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-gray-100">API Configuration</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Weather API Key (Optional - Open-Meteo is free)
                  </label>
                  <input
                    type="password"
                    value={settings.api.weatherApiKey}
                    onChange={(e) => handleSettingChange('api', 'weatherApiKey', e.target.value)}
                    placeholder="Not required for Open-Meteo"
                    className="w-full px-3 py-2 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Sentinel API Key
                  </label>
                  <input
                    type="password"
                    value={settings.api.sentinelApiKey}
                    onChange={(e) => handleSettingChange('api', 'sentinelApiKey', e.target.value)}
                    placeholder="Enter your Sentinel Hub API key"
                    className="w-full px-3 py-2 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Maxar API Key
                  </label>
                  <input
                    type="password"
                    value={settings.api.maxarApiKey}
                    onChange={(e) => handleSettingChange('api', 'maxarApiKey', e.target.value)}
                    placeholder="Enter your Maxar API key"
                    className="w-full px-3 py-2 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    API Rate Limit (requests per hour)
                  </label>
                  <input
                    type="number"
                    value={settings.api.rateLimitPerHour}
                    onChange={(e) => handleSettingChange('api', 'rateLimitPerHour', parseInt(e.target.value))}
                    className="w-full px-3 py-2 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start">
                  <Wifi className="h-5 w-5 text-blue-600 mt-0.5 mr-2" />
                  <div>
                    <h4 className="font-medium text-blue-900">API Status</h4>
                    <p className="text-sm text-blue-700 mt-1">
                      Open-Meteo: ✅ Connected (No API key required)<br />
                      Sentinel Hub: ❌ Not configured<br />
                      Maxar: ❌ Not configured
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Settings;