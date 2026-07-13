const express = require('express');
const { v4: uuidv4 } = require('uuid');
const router = express.Router();

// In-memory storage for supply requests
let supplyRequests = [
  {
    id: uuidv4(),
    location: 'Mumbai Relief Center',
    coordinates: [19.0760, 72.8777],
    items: [
      { name: 'Drinking Water (Bottles)', quantity: 1000, priority: 'critical', unit: 'bottles' },
      { name: 'Emergency Food Kits', quantity: 500, priority: 'high', unit: 'kits' },
      { name: 'Medical Supplies', quantity: 200, priority: 'critical', unit: 'units' },
    ],
    status: 'pending',
    requestedAt: new Date().toISOString(),
    requestedBy: 'Mumbai Emergency Coordinator',
    estimatedDelivery: new Date(Date.now() + 7200000).toISOString(),
    urgencyLevel: 'immediate'
  },
  {
    id: uuidv4(),
    location: 'Chennai Flood Relief Camp',
    coordinates: [13.0827, 80.2707],
    items: [
      { name: 'Blankets', quantity: 300, priority: 'medium', unit: 'pieces' },
      { name: 'Tarpaulins', quantity: 150, priority: 'high', unit: 'sheets' },
      { name: 'Water Purification Tablets', quantity: 1000, priority: 'high', unit: 'tablets' },
    ],
    status: 'in-transit',
    requestedAt: new Date(Date.now() - 3600000).toISOString(),
    requestedBy: 'Chennai Relief Coordinator',
    estimatedDelivery: new Date(Date.now() + 3600000).toISOString(),
    urgencyLevel: 'high'
  }
];

// Get all supply requests
router.get('/', (req, res) => {
  const { status, priority, urgency } = req.query;
  
  let filtered = [...supplyRequests];
  
  if (status) filtered = filtered.filter(req => req.status === status);
  if (priority) filtered = filtered.filter(req => 
    req.items.some(item => item.priority === priority)
  );
  if (urgency) filtered = filtered.filter(req => req.urgencyLevel === urgency);

  res.json({
    requests: filtered,
    total: filtered.length,
    statistics: {
      pending: supplyRequests.filter(r => r.status === 'pending').length,
      inTransit: supplyRequests.filter(r => r.status === 'in-transit').length,
      delivered: supplyRequests.filter(r => r.status === 'delivered').length,
      totalItems: supplyRequests.reduce((sum, req) => 
        sum + req.items.reduce((itemSum, item) => itemSum + item.quantity, 0), 0
      )
    },
    lastUpdated: new Date().toISOString()
  });
});

// Create new supply request
router.post('/', (req, res) => {
  const { location, coordinates, items, requestedBy, urgencyLevel } = req.body;
  
  if (!location || !coordinates || !items || !Array.isArray(items)) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const newRequest = {
    id: uuidv4(),
    location,
    coordinates,
    items: items.map(item => ({
      ...item,
      unit: item.unit || 'units'
    })),
    status: 'pending',
    requestedAt: new Date().toISOString(),
    requestedBy: requestedBy || 'Emergency Coordinator',
    estimatedDelivery: new Date(Date.now() + Math.random() * 14400000 + 3600000).toISOString(),
    urgencyLevel: urgencyLevel || 'medium'
  };

  supplyRequests.unshift(newRequest);
  
  res.status(201).json({
    request: newRequest,
    message: 'Supply request created successfully'
  });
});

// Update supply request status
router.patch('/:id', (req, res) => {
  const { id } = req.params;
  const { status, estimatedDelivery, actualDelivery } = req.body;
  
  const requestIndex = supplyRequests.findIndex(req => req.id === id);
  
  if (requestIndex === -1) {
    return res.status(404).json({ error: 'Supply request not found' });
  }

  if (status) supplyRequests[requestIndex].status = status;
  if (estimatedDelivery) supplyRequests[requestIndex].estimatedDelivery = estimatedDelivery;
  if (actualDelivery) supplyRequests[requestIndex].actualDelivery = actualDelivery;
  
  supplyRequests[requestIndex].lastUpdated = new Date().toISOString();

  res.json({
    request: supplyRequests[requestIndex],
    message: 'Supply request updated successfully'
  });
});

// Get supply statistics
router.get('/stats', (req, res) => {
  const stats = {
    totalRequests: supplyRequests.length,
    byStatus: {
      pending: supplyRequests.filter(r => r.status === 'pending').length,
      inTransit: supplyRequests.filter(r => r.status === 'in-transit').length,
      delivered: supplyRequests.filter(r => r.status === 'delivered').length
    },
    byUrgency: {
      immediate: supplyRequests.filter(r => r.urgencyLevel === 'immediate').length,
      high: supplyRequests.filter(r => r.urgencyLevel === 'high').length,
      medium: supplyRequests.filter(r => r.urgencyLevel === 'medium').length,
      low: supplyRequests.filter(r => r.urgencyLevel === 'low').length
    },
    totalItems: supplyRequests.reduce((sum, req) => 
      sum + req.items.reduce((itemSum, item) => itemSum + item.quantity, 0), 0
    ),
    criticalItems: supplyRequests.reduce((sum, req) => 
      sum + req.items.filter(item => item.priority === 'critical').reduce((itemSum, item) => itemSum + item.quantity, 0), 0
    ),
    lastUpdated: new Date().toISOString()
  };

  res.json(stats);
});

module.exports = router;