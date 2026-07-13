// import L from "leaflet";
// import React, { useEffect, useState } from "react";
// import {
//   MapContainer,
//   TileLayer,
//   Marker,
//   Popup,
//   useMap,
// } from "react-leaflet";
// import "leaflet/dist/leaflet.css";
// import "leaflet.heat";

// import { priorityCities } from "../data/priorityCities";
// import { fetchFloodRisk } from "../services/mlApi";

// /* ============================= */
// /* Heatmap Layer */
// /* ============================= */
// const HeatmapLayer = ({ points }: { points: number[][] }) => {
//   const map = useMap();

//   useEffect(() => {
//     if (points.length === 0) return;

//     const heat = (L as any).heatLayer(points, {
//       radius: 30,
//       blur: 18,
//       maxZoom: 6,
//     }).addTo(map);

//     return () => {
//       map.removeLayer(heat);
//     };
//   }, [points, map]);

//   return null;
// };

// /* ============================= */
// /* Risk Marker Icon */
// /* ============================= */
// const getRiskIcon = (risk: number) =>
//   L.divIcon({
//     className: "pulse",
//     html: `
//       <div style="
//         width: 14px;
//         height: 14px;
//         border-radius: 9999px;
//         background: ${
//           risk >= 3 ? "#dc2626" : risk === 2 ? "#f97316" : "#16a34a"
//         };
//         border: 2px solid white;
//       "></div>
//     `,
//     iconSize: [14, 14],
//     iconAnchor: [7, 7],
//   });

// /* ============================= */
// /* Live Map Component */
// /* ============================= */
// const LiveMap: React.FC = () => {
//   const [heatPoints, setHeatPoints] = useState<number[][]>([]);
//   const [cityRisk, setCityRisk] = useState<Record<string, number>>(
//     {}
//   );

//   useEffect(() => {
//     loadMapData();
//   }, []);

//   const loadMapData = async () => {
//     const points: number[][] = [];
//     const risks: Record<string, number> = {};

//     for (const city of priorityCities) {
//       try {
//         const ml = await fetchFloodRisk(
//           city.coords[0],
//           city.coords[1]
//         );

//         risks[city.name] = ml.riskLevel;

//         if (ml.riskLevel > 0) {
//           points.push([
//             city.coords[0],
//             city.coords[1],
//             ml.riskLevel * 0.7,
//           ]);
//         }
//       } catch {}
//     }

//     setCityRisk(risks);
//     setHeatPoints(points);
//   };


//   export function addDamageOverlay(
//     map: L.Map,
//     maskUrl: string,
//     bbox: number[]
//   ) {
//     const bounds: L.LatLngBoundsExpression = [
//       [bbox[1], bbox[0]], // south-west
//       [bbox[3], bbox[2]], // north-east
//     ];

//     const overlay = L.imageOverlay(
//       `http://localhost:5000${maskUrl}`,
//       bounds,
//       { opacity: 0.6 }
//     );

//     overlay.addTo(map);
//   }


//   return (
//     <div className="relative h-[650px] rounded-xl overflow-hidden shadow">
//       <MapContainer
//         center={[22.5, 79]}
//         zoom={5}
//         style={{ height: "100%" }}
//       >
//         {/* LIGHT MAP BASE */}
//         <TileLayer
//           attribution="© OpenStreetMap"
//           url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
//         />

//         <HeatmapLayer points={heatPoints} />

//         {priorityCities.map(city => {
//           const risk = cityRisk[city.name] || 0;

//           return (
//             <Marker
//               key={city.name}
//               position={city.coords}
//               icon={getRiskIcon(risk)}
//             >
//               <Popup>
//                 <b>{city.name}</b>
//                 <br />
//                 {city.state}
//                 <br />
//                 <span className="font-semibold">
//                   Risk Level: {risk}
//                 </span>
//               </Popup>
//             </Marker>
//           );
//         })}
//       </MapContainer>

//       {/* MAP LEGEND */}
//       <div className="map-legend">
//         <div className="map-legend-item">
//           <span className="map-legend-dot red" />
//           Critical Risk
//         </div>
//         <div className="map-legend-item">
//           <span className="map-legend-dot orange" />
//           High Risk
//         </div>
//         <div className="map-legend-item">
//           <span className="map-legend-dot green" />
//           Normal
//         </div>
//       </div>
//     </div>
//   );
// };

// export default LiveMap;




import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { priorityCities, PriorityCity } from "../data/priorityCities";

const MAP_CENTER: [number, number] = [20.5937, 78.9629];
const MAP_ZOOM = 5;
const COOLDOWN_MS = 10 * 60 * 1000; // 10 minutes

type LiveMapProps = {
  riskData: Record<string, number>;
};

export default function LiveMap({ riskData }: LiveMapProps) {
  const mapRef = useRef<L.Map | null>(null);
  const overlayRef = useRef<L.ImageOverlay | null>(null);

  const [runningCity, setRunningCity] = useState<string | null>(null);
  const [cooldowns, setCooldowns] = useState<Record<string, number>>({});

  /* =====================================================
     CREATE MAP ONCE
  ===================================================== */
  useEffect(() => {
    if (mapRef.current) return;

    const map = L.map("live-map", {
      center: MAP_CENTER,
      zoom: MAP_ZOOM,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "© OpenStreetMap contributors",
    }).addTo(map);

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  /* =====================================================
     ADD / UPDATE MARKERS (SAFE)
  ===================================================== */
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Clear only markers (NOT overlays)
    map.eachLayer((layer) => {
      if (layer instanceof L.CircleMarker) {
        map.removeLayer(layer);
      }
    });

    priorityCities.forEach((city) => {
      const risk = riskData[city.name] ?? 0;
      const [lat, lon] = city.coords;

      const marker = L.circleMarker([lat, lon], {
        radius: 7,
        color: risk >= 2 ? "#dc2626" : "#2563eb",
        fillColor: risk >= 2 ? "#ef4444" : "#3b82f6",
        fillOpacity: 0.9,
      }).addTo(map);

      marker.on("click", () => {
        openPopup(marker, city, risk);
      });
    });
  }, [riskData, cooldowns]);

  /* =====================================================
     POPUP LOGIC
  ===================================================== */
  function openPopup(marker: L.CircleMarker, city: PriorityCity, risk: number) {
    const lastRun = cooldowns[city.name] ?? 0;
    const inCooldown = Date.now() - lastRun < COOLDOWN_MS;

    let html = `
      <b>${city.name}</b><br/>
      ${city.state}<br/>
      <b>Risk:</b> ${risk >= 3 ? "CRITICAL" : risk === 2 ? "HIGH" : "LOW"}<br/><br/>
    `;

    if (risk >= 2 && city.bbox) {
      html += `
        <button
          id="run-damage-btn"
          style="
            width:100%;
            padding:8px;
            border-radius:10px;
            font-weight:600;
            background:${inCooldown ? "#9ca3af" : "#dc2626"};
            color:white;
            border:none;
            cursor:${inCooldown ? "not-allowed" : "pointer"};
          "
        >
          ${inCooldown ? "Cooldown active" : "Run Damage Mapping"}
        </button>
      `;
    } else {
      html += `<span style="color:gray">Damage mapping disabled</span>`;
    }

    marker.bindPopup(html).openPopup();

    setTimeout(() => {
      const btn = document.getElementById("run-damage-btn");
      if (!btn || inCooldown) return;

      btn.onclick = async () => {
        btn.innerHTML = "Processing…";
        btn.style.opacity = "0.7";
        btn.style.transform = "scale(0.95)";

        setCooldowns((p) => ({
          ...p,
          [city.name]: Date.now(),
        }));

        await runDamageMapping(city);
      };
    }, 0);
  }

  /* =====================================================
     DAMAGE MAPPING CALL
  ===================================================== */
  async function runDamageMapping(city: PriorityCity) {
    setRunningCity(city.name);

    try {
      const res = await fetch("http://localhost:5000/api/damage/map", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          city: city.name,
          bbox: city.bbox,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.maskUrl || !data.bbox) {
        throw new Error("Invalid damage API response");
      }

      addDamageOverlay(data.maskUrl, data.bbox);
    } catch (err) {
      console.error(err);
      alert("Damage mapping failed. Check backend logs.");
    } finally {
      setRunningCity(null);
    }
  }

  /* =====================================================
     OVERLAY (CRASH-PROOF)
  ===================================================== */
  function addDamageOverlay(
    maskUrl: string,
    bbox: [number, number, number, number]
  ) {
    const map = mapRef.current;
    if (!map) return;

    const bounds: L.LatLngBoundsExpression = [
      [bbox[1], bbox[0]],
      [bbox[3], bbox[2]],
    ];

    // Remove old overlay safely
    if (overlayRef.current && map.hasLayer(overlayRef.current)) {
      map.removeLayer(overlayRef.current);
      overlayRef.current = null;
    }

    map.whenReady(() => {
      const overlay = L.imageOverlay(
        `http://localhost:5000${maskUrl}`,
        bounds,
        { opacity: 0.6 }
      );

      overlay.addTo(map);
      overlayRef.current = overlay;
      map.fitBounds(bounds);
    });
  }

  /* =====================================================
     RENDER
  ===================================================== */
  return (
    <div className="relative w-full h-[calc(100vh-80px)]">
      <div id="live-map" className="w-full h-full rounded-xl shadow" />

      {/* AESTHETIC LOADER */}
      {runningCity && (
        <div className="absolute inset-0 z-[1000] backdrop-blur-md bg-black/40 flex items-center justify-center">
          <div className="bg-gray-900/60 backdrop-blur-sm border border-gray-800/90 rounded-2xl p-8 shadow-xl text-center animate-pulse">
            <h2 className="text-xl font-bold mb-2">
              Damage Mapping in Progress
            </h2>
            <p className="text-sm text-gray-400">
              Processing satellite imagery for <b>{runningCity}</b>
            </p>
            <div className="mt-4 h-2 w-48 bg-gray-200 rounded-full overflow-hidden mx-auto">
              <div className="h-full bg-red-600 animate-progress" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}




