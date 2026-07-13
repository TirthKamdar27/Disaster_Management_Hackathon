// import React, { useState } from 'react';
// import Sidebar from './components/Sidebar';
// import Header from './components/Header';
// import Dashboard from './components/Dashboard';
// import LiveMap from './components/LiveMap';
// import WeatherData from './components/WeatherData';
// // import FloodMonitoring from './components/FloodMonitoring';
// import DisasterAlerts from './components/DisasterAlerts';
// import SupplyChain from './components/SupplyChain';
// import Logistics from './components/Logistics';
// import Analytics from './components/Analytics';
// import Settings from './components/Settings';
// // import MLModelDashboard from './components/MLModelDashboard';

// function App() {
//   const [activeSection, setActiveSection] = useState('dashboard');

//   const handleNavigation = (section: string) => {
//     setActiveSection(section);
//   };

//   const renderContent = () => {
//     switch (activeSection) {
//       case 'dashboard':
//         return <Dashboard onNavigate={handleNavigation} />;
//       case 'live-map':
//         return <LiveMap onNavigate={handleNavigation} />;
//       case 'weather':
//         return <WeatherData onNavigate={handleNavigation} />;
//       // case 'flood-monitoring':
//       //   return <FloodMonitoring onNavigate={handleNavigation} />;
//       case 'alerts':
//         return <DisasterAlerts onNavigate={handleNavigation} />;
//       case 'supplies':
//         return <SupplyChain onNavigate={handleNavigation} />;
//       case 'logistics':
//         return <Logistics onNavigate={handleNavigation} />;
//       case 'analytics':
//         return <Analytics onNavigate={handleNavigation} />;
//       case 'settings':
//         return <Settings onNavigate={handleNavigation} />;
//       // case 'ml-models':
//       //   return <MLModelDashboard onNavigate={handleNavigation} />;
//       default:
//         return <Dashboard onNavigate={handleNavigation} />;
//     }
//   };

//   return (
//     <div className="flex h-screen bg-gray-50">
//       <Sidebar activeSection={activeSection} onSectionChange={handleNavigation} />
//       <div className="flex-1 flex flex-col overflow-hidden">
//         <Header activeSection={activeSection} onNavigate={handleNavigation} />
//         <main className="flex-1 overflow-auto">
//           {renderContent()}
//         </main>
//       </div>
//     </div>
//   );
// }

// export default App;


import React, { useState } from "react";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";

import Dashboard from "./components/Dashboard";
import LiveMap from "./components/LiveMap";
import WeatherData from "./components/WeatherData";
import DisasterAlerts from "./components/DisasterAlerts";
import SupplyChain from "./components/SupplyChain";
import Logistics from "./components/Logistics";
import Analytics from "./components/Analytics";
import Settings from "./components/Settings";
import BankingDashboard from "./components/BankingDashboard";
import BranchStatus from "./components/BranchStatus";
import OfficerManagement from "./components/OfficerManagement";
import LoanRestructuring from "./components/LoanRestructuring";

function App() {
  const [activeSection, setActiveSection] = useState("dashboard");

  // 🔑 GLOBAL RISK STATE (Dashboard → LiveMap)
  const [riskData, setRiskData] = useState<Record<string, number>>({});

  const handleNavigation = (section: string) => {
    setActiveSection(section);
  };

  const renderContent = () => {
    switch (activeSection) {
      case "dashboard":
        return (
          <Dashboard
            onNavigate={handleNavigation}
            onRiskUpdate={setRiskData}
          />
        );

      case "live-map":
        return <LiveMap riskData={riskData} />;

      case "weather":
        return <WeatherData onNavigate={handleNavigation} />;

      case "alerts":
        return <DisasterAlerts onNavigate={handleNavigation} />;

      case "supplies":
        return <SupplyChain onNavigate={handleNavigation} />;

      case "logistics":
        return <Logistics onNavigate={handleNavigation} />;

      case "analytics":
        return <Analytics onNavigate={handleNavigation} />;

      case "settings":
        return <Settings onNavigate={handleNavigation} />;

      case "banking-dashboard":
        return <BankingDashboard onNavigate={handleNavigation} />;

      case "branch-status":
        return <BranchStatus onNavigate={handleNavigation} />;

      case "officer-management":
        return <OfficerManagement onNavigate={handleNavigation} />;

      case "loan-restructuring":
        return <LoanRestructuring onNavigate={handleNavigation} />;

      default:
        return (
          <Dashboard
            onNavigate={handleNavigation}
            onRiskUpdate={setRiskData}
          />
        );
    }
  };

  return (
    <div className="flex h-screen bg-gray-950 text-gray-200">
      <Sidebar
        activeSection={activeSection}
        onSectionChange={handleNavigation}
      />

      <div className="flex-1 flex flex-col overflow-hidden">
        <Header
          activeSection={activeSection}
          onNavigate={handleNavigation}
        />

        <main className="flex-1 overflow-auto">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}

export default App;
