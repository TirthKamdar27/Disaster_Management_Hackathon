import React, { useState, useEffect } from 'react';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { TrendingUp, BarChart3, PieChart, Calendar, Download, RefreshCw } from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

interface AnalyticsProps {
  onNavigate: (section: string) => void;
}

const Analytics: React.FC<AnalyticsProps> = ({ onNavigate }) => {
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | '1y'>('30d');
  const [loading, setLoading] = useState(false);

  const refreshData = () => {
    setLoading(true);
    setTimeout(() => setLoading(false), 1000);
  };

  // Response Time Trends
  const responseTimeData = {
    labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
    datasets: [
      {
        label: 'Average Response Time (hours)',
        data: [4.2, 3.8, 3.1, 2.9],
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
        fill: true,
      },
      {
        label: 'Target Response Time',
        data: [3, 3, 3, 3],
        borderColor: 'rgb(239, 68, 68)',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        borderDash: [5, 5],
      },
    ],
  };

  // Disaster Types Distribution
  const disasterTypesData = {
    labels: ['Floods', 'Storms', 'Droughts', 'Earthquakes', 'Landslides'],
    datasets: [
      {
        data: [45, 25, 15, 10, 5],
        backgroundColor: [
          'rgba(59, 130, 246, 0.8)',
          'rgba(16, 185, 129, 0.8)',
          'rgba(245, 158, 11, 0.8)',
          'rgba(239, 68, 68, 0.8)',
          'rgba(139, 92, 246, 0.8)',
        ],
        borderWidth: 2,
        borderColor: '#fff',
      },
    ],
  };

  // Supply Distribution Efficiency
  const supplyEfficiencyData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [
      {
        label: 'Supplies Delivered',
        data: [1200, 1900, 3000, 2500, 2200, 2800],
        backgroundColor: 'rgba(16, 185, 129, 0.8)',
      },
      {
        label: 'Supplies Requested',
        data: [1500, 2100, 3200, 2800, 2400, 3000],
        backgroundColor: 'rgba(245, 158, 11, 0.8)',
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
        beginAtZero: true,
      },
    },
  };

  const doughnutOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'right' as const,
      },
    },
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-lg shadow-black/40 p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-100">Response Analytics</h2>
            <p className="text-gray-400">Performance metrics and insights for disaster response operations</p>
          </div>
          <div className="flex space-x-2">
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value as any)}
              className="px-4 py-2 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
              <option value="90d">Last 90 Days</option>
              <option value="1y">Last Year</option>
            </select>
            <button
              onClick={refreshData}
              disabled={loading}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
            <button className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
              <Download className="h-4 w-4" />
              <span>Export</span>
            </button>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-lg shadow-black/40 p-6 border-l-4 border-blue-500">
          <div className="flex items-center">
            <TrendingUp className="h-8 w-8 text-blue-500 mr-3" />
            <div>
              <p className="text-sm font-medium text-gray-400">Avg Response Time</p>
              <p className="text-2xl font-bold text-gray-100">2.9 hrs</p>
              <p className="text-xs text-green-600">↓ 31% from last month</p>
            </div>
          </div>
        </div>

        <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-lg shadow-black/40 p-6 border-l-4 border-green-500">
          <div className="flex items-center">
            <BarChart3 className="h-8 w-8 text-green-500 mr-3" />
            <div>
              <p className="text-sm font-medium text-gray-400">Success Rate</p>
              <p className="text-2xl font-bold text-gray-100">94.2%</p>
              <p className="text-xs text-green-600">↑ 2.1% from last month</p>
            </div>
          </div>
        </div>

        <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-lg shadow-black/40 p-6 border-l-4 border-yellow-500">
          <div className="flex items-center">
            <PieChart className="h-8 w-8 text-yellow-500 mr-3" />
            <div>
              <p className="text-sm font-medium text-gray-400">Resource Efficiency</p>
              <p className="text-2xl font-bold text-gray-100">87.5%</p>
              <p className="text-xs text-yellow-600">↑ 5.3% from last month</p>
            </div>
          </div>
        </div>

        <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-lg shadow-black/40 p-6 border-l-4 border-purple-500">
          <div className="flex items-center">
            <Calendar className="h-8 w-8 text-purple-500 mr-3" />
            <div>
              <p className="text-sm font-medium text-gray-400">Active Operations</p>
              <p className="text-2xl font-bold text-gray-100">23</p>
              <p className="text-xs text-red-600">↑ 15% from last month</p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Response Time Trends */}
        <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-lg shadow-black/40 p-6">
          <h3 className="text-lg font-semibold text-gray-100 mb-4">Response Time Trends</h3>
          <Line data={responseTimeData} options={chartOptions} />
        </div>

        {/* Disaster Types Distribution */}
        <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-lg shadow-black/40 p-6">
          <h3 className="text-lg font-semibold text-gray-100 mb-4">Disaster Types Distribution</h3>
          <Doughnut data={disasterTypesData} options={doughnutOptions} />
        </div>
      </div>

      {/* Supply Chain Analytics */}
      <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-lg shadow-black/40 p-6">
        <h3 className="text-lg font-semibold text-gray-100 mb-4">Supply Distribution Efficiency</h3>
        <Bar data={supplyEfficiencyData} options={chartOptions} />
      </div>

      {/* Performance Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-lg shadow-black/40 p-6">
          <h3 className="text-lg font-semibold text-gray-100 mb-4">Top Performing Regions</h3>
          <div className="space-y-3">
            {[
              { region: 'Maharashtra', score: 94.2, change: '+2.1%' },
              { region: 'Tamil Nadu', score: 91.8, change: '+1.5%' },
              { region: 'Karnataka', score: 89.5, change: '+3.2%' },
              { region: 'West Bengal', score: 87.3, change: '-0.8%' },
              { region: 'Gujarat', score: 85.9, change: '+1.9%' },
            ].map((item, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg">
                <div>
                  <span className="font-medium text-gray-100">{item.region}</span>
                  <span className="text-sm text-gray-500 ml-2">Score: {item.score}%</span>
                </div>
                <span className={`text-sm font-medium ${
                  item.change.startsWith('+') ? 'text-green-600' : 'text-red-600'
                }`}>
                  {item.change}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-lg shadow-lg shadow-black/40 p-6">
          <h3 className="text-lg font-semibold text-gray-100 mb-4">Resource Utilization</h3>
          <div className="space-y-4">
            {[
              { resource: 'Emergency Vehicles', utilization: 78, total: 150 },
              { resource: 'Medical Supplies', utilization: 92, total: 100 },
              { resource: 'Food & Water', utilization: 65, total: 100 },
              { resource: 'Rescue Personnel', utilization: 85, total: 100 },
            ].map((item, index) => (
              <div key={index} className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="font-medium text-gray-100">{item.resource}</span>
                  <span className="text-gray-400">{item.utilization}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${item.utilization}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;