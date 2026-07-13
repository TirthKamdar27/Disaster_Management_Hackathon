// export type PriorityCity = {
//   name: string;
//   state: string;
//   coords: [number, number]; // [lat, lon]
//   bbox?: [number, number, number, number]; // [minLon, minLat, maxLon, maxLat]
// };

// export const priorityCities: PriorityCity[] = [
//   {
//     name: "Mumbai",
//     state: "Maharashtra",
//     coords: [19.0760, 72.8777],
//     bbox: [72.85, 18.95, 72.95, 19.05],
//   },
//   {
//     name: "Chennai",
//     state: "Tamil Nadu",
//     coords: [13.0827, 80.2707],
//     bbox: [80.20, 13.00, 80.30, 13.10],
//   },
//   {
//     name: "Kolkata",
//     state: "West Bengal",
//     coords: [22.5726, 88.3639],
//     bbox: [88.30, 22.50, 88.45, 22.65],
//   },
//   {
//     name: "Delhi",
//     state: "Delhi",
//     coords: [28.6139, 77.2090],
//     bbox: [77.10, 28.55, 77.30, 28.70],
//   },

//   // Example city WITHOUT damage mapping
//   {
//     name: "Bengaluru",
//     state: "Karnataka",
//     coords: [12.9716, 77.5946],
//     // ❌ no bbox → damage mapping disabled
//   },
// ];


export type PriorityCity = {
  name: string;
  state: string;
  coords: [number, number];
  bbox?: [number, number, number, number];
  demo?: boolean;
};

/*
  bbox format: [minLon, minLat, maxLon, maxLat]
*/

export const priorityCities: PriorityCity[] = [
  // ===============================
  // 🇩🇪 GERMANY DEMO REGION (SpaceNet8)
  // ===============================
  {
    name: "SpaceNet8 Germany (Demo)",
    state: "Validation Region",
    coords: [50.51404845429343, 7.036932015555489], // Cologne-ish (SpaceNet8 Germany)
    bbox: [7.034499078327663, 50.5116155170656, 7.039364952783314, 50.51648139152125], // ✅ aligned with SpaceNet8 tiles
    demo: true,
  },

  // ===============================
  // 🇮🇳 INDIA (Risk Monitoring Only)
  // ===============================
  {
    name: "Mumbai",
    state: "Maharashtra",
    coords: [19.0760, 72.8777],
  },
  {
    name: "Chennai",
    state: "Tamil Nadu",
    coords: [13.0827, 80.2707],
  },
  {
    name: "Bengaluru",
    state: "Karnataka",
    coords: [12.9716, 77.5946],
  },
  {
    name: "Kolkata",
    state: "West Bengal",
    coords: [22.5726, 88.3639],
  },
];
