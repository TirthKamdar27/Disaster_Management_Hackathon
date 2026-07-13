import React from 'react';
import { 
  Home, 
  Map, 
  AlertTriangle, 
  Package, 
  BarChart3, 
  Settings, 
  Cloud,
  Truck,
  Satellite,
  Brain,
  Building2,
  Users,
  CreditCard,
  Landmark,
} from 'lucide-react';

interface SidebarProps {
  activeSection: string;
  onSectionChange: (section: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeSection, onSectionChange }) => {
  const navigationItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'banking-dashboard', label: 'BankShield', icon: Landmark },
    { id: 'branch-status', label: 'Branch Status', icon: Building2 },
    { id: 'officer-management', label: 'Officer Mgmt', icon: Users },
    { id: 'loan-restructuring', label: 'Loan Queue', icon: CreditCard },
    { id: 'live-map', label: 'Live Map', icon: Map },
    { id: 'flood-monitoring', label: 'Flood Monitoring', icon: Satellite },
    { id: 'alerts', label: 'Disaster Alerts', icon: AlertTriangle },
    { id: 'weather', label: 'Weather Data', icon: Cloud },
    { id: 'supplies', label: 'Supply Chain', icon: Package },
    { id: 'logistics', label: 'Logistics', icon: Truck },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'ml-models', label: 'ML Models', icon: Brain },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="bg-gray-900 text-white w-64 h-full p-4 flex flex-col border-r border-gray-800 shrink-0">
      <div className="mb-8 shrink-0">
        <h1 className="text-xl font-bold text-blue-400 mb-1">BankShield</h1>
        <p className="text-xs text-gray-400">AI Disaster Response Platform</p>
        <div className="mt-2 h-px bg-gray-700" />
        <p className="text-xs text-gray-500 mt-2">SBI Maharashtra Circle</p>
      </div>
      
      <nav className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
        <ul className="space-y-2">
          {navigationItems.map((item) => (
            <li key={item.id}>
              <button
                onClick={() => onSectionChange(item.id)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                  activeSection === item.id
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20'
                    : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                }`}
              >
                <item.icon className="h-5 w-5 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
};

export default Sidebar;