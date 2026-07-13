// import React, { useEffect, useState } from "react";
// import {
//   AlertTriangle,
//   Activity,
//   Clock,
//   MapPin,
//   RefreshCw,
// } from "lucide-react";

// import { fetchFloodRisk } from "../services/mlApi";
// import { priorityCities } from "../data/priorityCities";
// import { DisasterAlert } from "../types";

// /* =====================================================
//    DEMO / SIMULATION MODE (PERMANENT FEATURE)
// ===================================================== */

// // Toggle this ON for demos / testing
// // Toggle OFF for pure real-time ML
// const DEV_FORCE_RISK = true;

// // Forced risk levels (used only when DEV_FORCE_RISK = true)
// const DEV_RISK_OVERRIDES: Record<string, number> = {
//   Mumbai: 3,    // CRITICAL
//   Chennai: 2,   // HIGH
//   // Kolkata: 2,
// };

// /* ===================================================== */

// type DashboardProps = {
//   onNavigate: (section: string) => void;
//   onRiskUpdate: (data: Record<string, number>) => void;
// };

// const Dashboard: React.FC<DashboardProps> = ({
//   onNavigate,
//   onRiskUpdate,
// }) => {
//   const [alerts, setAlerts] = useState<DisasterAlert[]>([]);
//   const [loading, setLoading] = useState(false);
//   const [lastUpdated, setLastUpdated] = useState<string>("—");

//   useEffect(() => {
//     loadDashboardData();

//     // ⏱ Refresh every 10 minutes (realistic)
//     const interval = setInterval(loadDashboardData, 10 * 60_000);
//     return () => clearInterval(interval);
//   }, []);

//   const loadDashboardData = async () => {
//     setLoading(true);

//     const riskMap: Record<string, number> = {};
//     const newAlerts: DisasterAlert[] = [];

//     try {
//       for (const city of priorityCities) {
//         let riskLevel: number;

//         // 🔴 DEMO / OVERRIDE MODE
//         if (
//           DEV_FORCE_RISK &&
//           DEV_RISK_OVERRIDES[city.name] !== undefined
//         ) {
//           riskLevel = DEV_RISK_OVERRIDES[city.name];
//         } else {
//           const ml = await fetchFloodRisk(
//             city.coords[0],
//             city.coords[1]
//           );
//           riskLevel = ml.riskLevel;
//         }

//         // Store risk for LiveMap
//         riskMap[city.name] = riskLevel;

//         // Generate alerts
//         if (riskLevel >= 2) {
//           newAlerts.push({
//             id: `${city.name}-${Date.now()}`,
//             type: "flood",
//             location: `${city.name}, ${city.state}`,
//             coordinates: city.coords,
//             severity: riskLevel === 3 ? "critical" : "high",
//             timestamp: new Date().toISOString(),
//             description:
//               riskLevel === 3
//                 ? "CRITICAL flood risk detected (AI fusion model)"
//                 : "High flood risk detected (AI fusion model)",
//           });
//         }
//       }

//       // 🔑 Push risk data to App → LiveMap
//       onRiskUpdate(riskMap);

//       setAlerts(newAlerts);
//       setLastUpdated(new Date().toLocaleTimeString());
//     } catch (err) {
//       console.error("Dashboard ML error:", err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const criticalCount = alerts.filter(
//     (a) => a.severity === "critical"
//   ).length;

//   return (
//     <div className="p-6 space-y-6">
//       {/* HEADER */}
//       <div className="bg-gradient-to-br from-red-800 via-red-900 to-black text-white rounded-2xl p-8 flex justify-between items-center shadow-lg">
//         <div>
//           <h2 className="text-3xl font-extrabold tracking-tight">
//             National Emergency Command Center
//           </h2>
//           <p className="text-red-200 text-sm mt-1">
//             AI-driven flood risk intelligence • India
//           </p>
//           {DEV_FORCE_RISK && (
//             <p className="mt-2 text-xs text-yellow-300">
//               ⚠ Demo / Simulation Mode Enabled
//             </p>
//           )}
//         </div>

//         <button
//           onClick={loadDashboardData}
//           disabled={loading}
//           className="flex items-center gap-2 bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg transition"
//         >
//           <RefreshCw className={loading ? "animate-spin" : ""} />
//           Refresh
//         </button>
//       </div>

//       {/* STATUS STRIP */}
//       <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
//         <StatusCard
//           icon={<AlertTriangle />}
//           label="Critical Alerts"
//           value={criticalCount}
//           color="red"
//         />
//         <StatusCard
//           icon={<Activity />}
//           label="Cities Monitored"
//           value={priorityCities.length}
//           color="orange"
//         />
//         <StatusCard
//           icon={<MapPin />}
//           label="Active Risk Zones"
//           value={alerts.length}
//           color="yellow"
//         />
//         <StatusCard
//           icon={<Clock />}
//           label="Last Update"
//           value={lastUpdated}
//           color="blue"
//         />
//       </div>

//       {/* ALERT FEED */}
//       <div className="bg-white rounded-xl shadow p-6">
//         <h3 className="font-semibold mb-4 flex items-center text-lg">
//           <AlertTriangle className="mr-2 text-red-600" />
//           Live Flood Alerts
//         </h3>

//         {alerts.length === 0 && (
//           <div className="bg-green-50 border border-green-200 text-green-700 p-4 rounded-lg">
//             ✅ No AI-detected flood risk across monitored regions
//           </div>
//         )}

//         {alerts.map((alert) => (
//           <div
//             key={alert.id}
//             className={`relative p-5 rounded-xl mb-4 border-l-8 shadow
//               ${
//                 alert.severity === "critical"
//                   ? "border-red-700 bg-red-50 animate-pulse"
//                   : "border-orange-500 bg-orange-50"
//               }`}
//           >
//             <div className="flex justify-between items-center">
//               <span className="font-semibold text-lg">
//                 {alert.location}
//               </span>

//               <span
//                 className={`text-xs px-3 py-1 rounded-full font-bold
//                   ${
//                     alert.severity === "critical"
//                       ? "bg-red-700 text-white"
//                       : "bg-orange-500 text-white"
//                   }`}
//               >
//                 {alert.severity.toUpperCase()}
//               </span>
//             </div>

//             <p className="text-sm mt-2 text-gray-700">
//               {alert.description}
//             </p>

//             <p className="text-xs text-gray-500 mt-2">
//               ⏱ {new Date(alert.timestamp).toLocaleString()}
//             </p>
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// };

// export default Dashboard;

// /* ===================================================== */

// const StatusCard = ({
//   icon,
//   label,
//   value,
//   color,
// }: {
//   icon: React.ReactNode;
//   label: string;
//   value: number | string;
//   color: "red" | "orange" | "yellow" | "blue";
// }) => {
//   const styles = {
//     red: "border-red-600 text-red-600 bg-red-50",
//     orange: "border-orange-500 text-orange-500 bg-orange-50",
//     yellow: "border-yellow-500 text-yellow-600 bg-yellow-50",
//     blue: "border-blue-500 text-blue-600 bg-blue-50",
//   };

//   return (
//     <div
//       className={`relative p-5 rounded-xl shadow border-l-4 ${styles[color]}`}
//     >
//       <div className="text-3xl mb-3">{icon}</div>
//       <p className="text-sm text-gray-600">{label}</p>
//       <p className="text-3xl font-extrabold tracking-tight">
//         {value}
//       </p>
//     </div>
//   );
// };




import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  Activity,
  Clock,
  MapPin,
  RefreshCw,
} from "lucide-react";

import { fetchFloodRisk } from "../services/mlApi";
import { priorityCities } from "../data/priorityCities";
import { DisasterAlert } from "../types";

type DashboardProps = {
  onNavigate: (section: string) => void;
  onRiskUpdate: (data: Record<string, number>) => void;
};

const Dashboard: React.FC<DashboardProps> = ({ onRiskUpdate }) => {
  const [alerts, setAlerts] = useState<DisasterAlert[]>([]);
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string>("—");

  useEffect(() => {
    loadDashboardData();
    const interval = setInterval(loadDashboardData, 10 * 60_000); // 10 min
    return () => clearInterval(interval);
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);

    const riskMap: Record<string, number> = {};
    const newAlerts: DisasterAlert[] = [];

    for (const city of priorityCities) {
      // 🔴 FORCE HIGH RISK FOR DEMO REGION
      if (city.demo) {
        riskMap[city.name] = 3;

        newAlerts.push({
          id: `${city.name}-${Date.now()}`,
          type: "flood",
          location: city.name,
          coordinates: city.coords,
          severity: "critical",
          timestamp: new Date().toISOString(),
          description:
            "Damage mapping demo using SpaceNet8 Germany validation imagery",
        });

        continue;
      }

      // 🌧 Real ML risk for India
      const ml = await fetchFloodRisk(city.coords[0], city.coords[1]);
      riskMap[city.name] = ml.riskLevel;

      if (ml.riskLevel >= 2) {
        newAlerts.push({
          id: `${city.name}-${Date.now()}`,
          type: "flood",
          location: `${city.name}, ${city.state}`,
          coordinates: city.coords,
          severity: ml.riskLevel === 3 ? "critical" : "high",
          timestamp: new Date().toISOString(),
          description:
            ml.riskLevel === 3
              ? "CRITICAL flood risk detected (AI fusion model)"
              : "High flood risk detected (AI fusion model)",
        });
      }
    }

    onRiskUpdate(riskMap);
    setAlerts(newAlerts);
    setLastUpdated(new Date().toLocaleTimeString());
    setLoading(false);
  };

  const criticalCount = alerts.filter(
    (a) => a.severity === "critical"
  ).length;

  return (
    <div className="p-6 space-y-6">
      {/* HEADER */}
      <div className="bg-gradient-to-br from-red-900 via-gray-900 to-black text-white rounded-2xl p-8 flex justify-between items-center shadow-xl border border-red-900/50">
        <div>
          <h2 className="text-3xl font-extrabold">
            National Emergency Command Center
          </h2>
          <p className="text-red-200 text-sm mt-1">
            AI-driven flood risk intelligence
          </p>
        </div>

        <button
          onClick={loadDashboardData}
          disabled={loading}
          className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 border border-gray-700 px-4 py-2 rounded-lg transition-colors shadow-lg"
        >
          <RefreshCw className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* STATUS */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatusCard
          icon={<AlertTriangle />}
          label="Critical Alerts"
          value={criticalCount}
          color="red"
        />
        <StatusCard
          icon={<Activity />}
          label="Cities Monitored"
          value={priorityCities.length}
          color="orange"
        />
        <StatusCard
          icon={<MapPin />}
          label="Active Risk Zones"
          value={alerts.length}
          color="yellow"
        />
        <StatusCard
          icon={<Clock />}
          label="Last Update"
          value={lastUpdated}
          color="blue"
        />
      </div>

      {/* ALERTS */}
      <div className="bg-gray-900/60 backdrop-blur-sm rounded-xl shadow-xl shadow-black/50 border border-gray-800 p-6">
        <h3 className="font-semibold mb-4 flex items-center text-lg text-gray-200">
          <AlertTriangle className="mr-2 text-red-500" />
          Live Flood Alerts
        </h3>

        {alerts.map((alert) => (
          <div
            key={alert.id}
            className="p-4 mb-3 rounded-xl border-l-4 border-red-500 bg-red-950/30 text-red-200"
          >
            <b className="text-red-100">{alert.location}</b>
            <p className="text-sm mt-1 text-red-300/80">{alert.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

const StatusCard = ({
  icon,
  label,
  value,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: number | string;
  color: "red" | "orange" | "yellow" | "blue";
}) => {
  const styles = {
    red: "border-red-500 text-red-400 bg-red-950/30",
    orange: "border-orange-500 text-orange-400 bg-orange-950/30",
    yellow: "border-yellow-500 text-yellow-400 bg-yellow-950/30",
    blue: "border-blue-500 text-blue-400 bg-blue-950/30",
  };

  return (
    <div className={`p-5 rounded-xl shadow-lg border border-gray-800/50 border-l-4 backdrop-blur-sm ${styles[color]}`}>
      <div className="text-3xl mb-3">{icon}</div>
      <p className="text-sm text-gray-400 opacity-90">{label}</p>
      <p className="text-3xl font-extrabold text-gray-100">{value}</p>
    </div>
  );
};

export default Dashboard;
