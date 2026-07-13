const express = require('express');
const { v4: uuidv4 } = require('uuid');
const router = express.Router();

// In-memory storage for logistics routes
let routes = [
  {
    id: uuidv4(),
    vehicleId: 'TRK-001',
    driver: 'Rajesh Kumar',
    driverContact: '+91-9876543210',
    origin: 'Mumbai Central Warehouse',
    destination: 'Thane Relief Center',
    coordinates: {
      origin: [19.0760, 72.8777],
      destination: [19.2183, 72.9781],
    },
    status: 'in-progress',
    distance: 35,
    estimatedTime: 90,
    actualTime: null,
    cargo: [
      { item: 'Water Bottles', quantity: 1000, weight: 500 },
      { item: 'Food Kits', quantity: 500, weight: 750 },
      { item: 'Medical Supplies', quantity: 200, weight: 100 }
    ],
    priority: 'critical',
    departureTime: new Date(Date.now() - 3600000).toISOString(),
    estimatedArrival: new Date(Date.now() + 1800000).toISOString(),
    fuelLevel: 75,
    currentLocation: [19.1234, 72.9123]
  },
  {
    id: uuidv4(),
    vehicleId: 'TRK-002',
    driver: 'Suresh Patel',
    driverContact: '+91-9876543211',
    origin: 'Chennai Distribution Hub',
    destination: 'Kanchipuram Emergency Camp',
    coordinates: {
      origin: [13.0827, 80.2707],
      destination: [12.8342, 79.7036],
    },
    status: 'planned',
    distance: 75,
    estimatedTime: 150,
    cargo: [
      { item: 'Blankets', quantity: 300, weight: 450 },
      { item: 'Tarpaulins', quantity: 150, weight: 300 },
      { item: 'Generators', quantity: 5, weight: 500 }
    ],
    priority: 'high',
    departureTime: new Date(Date.now() + 1800000).toISOString(),
    estimatedArrival: new Date(Date.now() + 10800000).toISOString(),
    fuelLevel: 95,
    currentLocation: [13.0827, 80.2707]
  }
];

// Get all routes
router.get('/', (req, res) => {
  const { status, priority, vehicleId } = req.query;
  
  let filtered = [...routes];
  
  if (status) filtered = filtered.filter(route => route.status === status);
  if (priority) filtered = filtered.filter(route => route.priority === priority);
  if (vehicleId) filtered = filtered.filter(route => route.vehicleId === vehicleId);

  res.json({
    routes: filtered,
    total: filtered.length,
    statistics: {
      planned: routes.filter(r => r.status === 'planned').length,
      inProgress: routes.filter(r => r.status === 'in-progress').length,
      completed: routes.filter(r => r.status === 'completed').length,
      delayed: routes.filter(r => r.status === 'delayed').length,
      totalDistance: routes.reduce((sum, route) => sum + route.distance, 0),
      averageFuelLevel: routes.reduce((sum, route) => sum + route.fuelLevel, 0) / routes.length
    },
    lastUpdated: new Date().toISOString()
  });
});

// Create new route
router.post('/', (req, res) => {
  const { vehicleId, driver, origin, destination, coordinates, cargo, priority } = req.body;
  
  if (!vehicleId || !driver || !origin || !destination || !coordinates || !cargo) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  // Calculate distance (simplified)
  const distance = calculateDistance(coordinates.origin, coordinates.destination);
  const estimatedTime = Math.round(distance * 2.5); // Rough estimate: 2.5 min per km

  const newRoute = {
    id: uuidv4(),
    vehicleId,
    driver,
    driverContact: `+91-${Math.floor(Math.random() * 9000000000) + 1000000000}`,
    origin,
    destination,
    coordinates,
    status: 'planned',
    distance,
    estimatedTime,
    cargo: cargo.map(item => ({
      ...item,
      weight: item.weight || Math.floor(Math.random() * 500) + 100
    })),
    priority: priority || 'medium',
    departureTime: new Date(Date.now() + 1800000).toISOString(),
    estimatedArrival: new Date(Date.now() + 1800000 + (estimatedTime * 60000)).toISOString(),
    fuelLevel: Math.floor(Math.random() * 30) + 70,
    currentLocation: coordinates.origin
  };

  routes.unshift(newRoute);
  
  res.status(201).json({
    route: newRoute,
    message: 'Route created successfully'
  });
});

// Update route status and location
router.patch('/:id', (req, res) => {
  const { id } = req.params;
  const { status, currentLocation, fuelLevel, actualTime } = req.body;
  
  const routeIndex = routes.findIndex(route => route.id === id);
  
  if (routeIndex === -1) {
    return res.status(404).json({ error: 'Route not found' });
  }

  if (status) routes[routeIndex].status = status;
  if (currentLocation) routes[routeIndex].currentLocation = currentLocation;
  if (fuelLevel) routes[routeIndex].fuelLevel = fuelLevel;
  if (actualTime) routes[routeIndex].actualTime = actualTime;
  
  routes[routeIndex].lastUpdated = new Date().toISOString();

  res.json({
    route: routes[routeIndex],
    message: 'Route updated successfully'
  });
});

// Get route optimization suggestions
router.get('/optimize', (req, res) => {
  const activeRoutes = routes.filter(r => r.status === 'in-progress' || r.status === 'planned');
  
  const suggestions = activeRoutes.map(route => ({
    routeId: route.id,
    vehicleId: route.vehicleId,
    currentEfficiency: Math.floor(Math.random() * 30) + 70,
    suggestedOptimizations: [
      'Alternative route via NH-48 saves 15 minutes',
      'Fuel stop recommended at next checkpoint',
      'Traffic congestion detected - rerouting suggested'
    ].slice(0, Math.floor(Math.random() * 3) + 1),
    estimatedTimeSaving: Math.floor(Math.random() * 30) + 5
  }));

  res.json({
    suggestions,
    totalRoutes: activeRoutes.length,
    averageEfficiency: suggestions.reduce((sum, s) => sum + s.currentEfficiency, 0) / suggestions.length,
    lastUpdated: new Date().toISOString()
  });
});

// Helper function to calculate distance between coordinates
function calculateDistance(coord1, coord2) {
  const [lat1, lon1] = coord1;
  const [lat2, lon2] = coord2;
  
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  const distance = R * c;
  
  return Math.round(distance);
}

module.exports = router;