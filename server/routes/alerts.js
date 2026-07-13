const express = require('express');
const { v4: uuidv4 } = require('uuid');
const router = express.Router();

// In-memory storage (replace with database in production)
let alerts = [
  {
    id: uuidv4(),
    type: 'flood',
    location: 'Mumbai Central, Maharashtra',
    coordinates: [19.0760, 72.8777],
    severity: 'critical',
    timestamp: new Date().toISOString(),
    description: 'Severe urban flooding due to heavy monsoon rains. Multiple areas waterlogged.',
    status: 'active',
    affectedPeople: 15000,
    responseTeams: 8,
    estimatedDuration: '6-12 hours',
    evacuationStatus: 'in-progress'
  },
  {
    id: uuidv4(),
    type: 'storm',
    location: 'Chennai Marina, Tamil Nadu',
    coordinates: [13.0827, 80.2707],
    severity: 'high',
    timestamp: new Date(Date.now() - 1800000).toISOString(),
    description: 'Cyclonic winds affecting coastal regions. Storm surge warning issued.',
    status: 'active',
    affectedPeople: 8500,
    responseTeams: 5,
    estimatedDuration: '12-24 hours',
    evacuationStatus: 'completed'
  },
  {
    id: uuidv4(),
    type: 'flood',
    location: 'Kolkata, West Bengal',
    coordinates: [22.5726, 88.3639],
    severity: 'medium',
    timestamp: new Date(Date.now() - 3600000).toISOString(),
    description: 'River water levels rising. Precautionary evacuation in low-lying areas.',
    status: 'monitoring',
    affectedPeople: 3200,
    responseTeams: 3,
    estimatedDuration: '4-8 hours',
    evacuationStatus: 'planned'
  },
  {
    id: uuidv4(),
    type: 'drought',
    location: 'Rajkot, Gujarat',
    coordinates: [22.3039, 70.8022],
    severity: 'high',
    timestamp: new Date(Date.now() - 7200000).toISOString(),
    description: 'Severe water shortage affecting agricultural areas. Emergency water supply needed.',
    status: 'active',
    affectedPeople: 12000,
    responseTeams: 6,
    estimatedDuration: '2-4 weeks',
    evacuationStatus: 'not-required'
  }
];

// Get all alerts
router.get('/', (req, res) => {
  const { severity, status, type } = req.query;
  
  let filteredAlerts = [...alerts];
  
  if (severity) {
    filteredAlerts = filteredAlerts.filter(alert => alert.severity === severity);
  }
  
  if (status) {
    filteredAlerts = filteredAlerts.filter(alert => alert.status === status);
  }
  
  if (type) {
    filteredAlerts = filteredAlerts.filter(alert => alert.type === type);
  }

  res.json({
    alerts: filteredAlerts,
    total: filteredAlerts.length,
    statistics: {
      critical: alerts.filter(a => a.severity === 'critical').length,
      high: alerts.filter(a => a.severity === 'high').length,
      medium: alerts.filter(a => a.severity === 'medium').length,
      low: alerts.filter(a => a.severity === 'low').length,
      totalAffected: alerts.reduce((sum, alert) => sum + alert.affectedPeople, 0),
      activeOperations: alerts.filter(a => a.status === 'active').length
    },
    lastUpdated: new Date().toISOString()
  });
});

// Create new alert
router.post('/', (req, res) => {
  const { type, location, coordinates, severity, description, affectedPeople } = req.body;
  
  if (!type || !location || !coordinates || !severity || !description) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const newAlert = {
    id: uuidv4(),
    type,
    location,
    coordinates,
    severity,
    description,
    timestamp: new Date().toISOString(),
    status: 'active',
    affectedPeople: affectedPeople || Math.floor(Math.random() * 20000) + 1000,
    responseTeams: Math.floor(Math.random() * 10) + 1,
    estimatedDuration: severity === 'critical' ? '6-12 hours' : severity === 'high' ? '12-24 hours' : '2-6 hours',
    evacuationStatus: severity === 'critical' ? 'in-progress' : 'planned'
  };

  alerts.unshift(newAlert);
  
  res.status(201).json({
    alert: newAlert,
    message: 'Alert created successfully'
  });
});

// Update alert status
router.patch('/:id', (req, res) => {
  const { id } = req.params;
  const { status, severity, description, evacuationStatus } = req.body;
  
  const alertIndex = alerts.findIndex(alert => alert.id === id);
  
  if (alertIndex === -1) {
    return res.status(404).json({ error: 'Alert not found' });
  }

  if (status) alerts[alertIndex].status = status;
  if (severity) alerts[alertIndex].severity = severity;
  if (description) alerts[alertIndex].description = description;
  if (evacuationStatus) alerts[alertIndex].evacuationStatus = evacuationStatus;
  
  alerts[alertIndex].lastUpdated = new Date().toISOString();

  res.json({
    alert: alerts[alertIndex],
    message: 'Alert updated successfully'
  });
});

// Delete alert
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  
  const alertIndex = alerts.findIndex(alert => alert.id === id);
  
  if (alertIndex === -1) {
    return res.status(404).json({ error: 'Alert not found' });
  }

  const deletedAlert = alerts.splice(alertIndex, 1)[0];

  res.json({
    alert: deletedAlert,
    message: 'Alert deleted successfully'
  });
});

// Get alert statistics
router.get('/stats', (req, res) => {
  const stats = {
    total: alerts.length,
    bySeverity: {
      critical: alerts.filter(a => a.severity === 'critical').length,
      high: alerts.filter(a => a.severity === 'high').length,
      medium: alerts.filter(a => a.severity === 'medium').length,
      low: alerts.filter(a => a.severity === 'low').length
    },
    byType: {
      flood: alerts.filter(a => a.type === 'flood').length,
      storm: alerts.filter(a => a.type === 'storm').length,
      drought: alerts.filter(a => a.type === 'drought').length,
      earthquake: alerts.filter(a => a.type === 'earthquake').length
    },
    byStatus: {
      active: alerts.filter(a => a.status === 'active').length,
      monitoring: alerts.filter(a => a.status === 'monitoring').length,
      resolved: alerts.filter(a => a.status === 'resolved').length
    },
    totalAffected: alerts.reduce((sum, alert) => sum + alert.affectedPeople, 0),
    lastUpdated: new Date().toISOString()
  };

  res.json(stats);
});

// Get real-time alert feed
router.get('/live-feed', (req, res) => {
  // Simulate real-time updates
  const recentAlerts = alerts
    .filter(alert => new Date(alert.timestamp) > new Date(Date.now() - 24*60*60*1000))
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 10);

  res.json({
    alerts: recentAlerts,
    lastUpdate: new Date().toISOString(),
    nextUpdate: new Date(Date.now() + 30000).toISOString(), // Next update in 30 seconds
    systemStatus: 'operational'
  });
});

module.exports = router;