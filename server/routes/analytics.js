const express = require('express');
const router = express.Router();

// Generate realistic analytics data
function generateAnalyticsData(timeRange = '30d') {
  const days = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : timeRange === '90d' ? 90 : 365;
  
  return {
    responseMetrics: {
      averageResponseTime: 2.4 + (Math.random() * 1.5),
      targetResponseTime: 3.0,
      improvementPercentage: 15.3,
      totalOperations: Math.floor(Math.random() * 100) + 150
    },
    disasterDistribution: {
      floods: 45 + Math.floor(Math.random() * 10),
      storms: 25 + Math.floor(Math.random() * 10),
      droughts: 15 + Math.floor(Math.random() * 5),
      earthquakes: 10 + Math.floor(Math.random() * 5),
      landslides: 5 + Math.floor(Math.random() * 3)
    },
    supplyEfficiency: {
      delivered: Array.from({ length: 6 }, () => Math.floor(Math.random() * 1000) + 1500),
      requested: Array.from({ length: 6 }, () => Math.floor(Math.random() * 500) + 2000),
      efficiency: 87.5 + (Math.random() * 10)
    },
    regionalPerformance: [
      { region: 'Maharashtra', score: 94.2, change: '+2.1%', operations: 45 },
      { region: 'Tamil Nadu', score: 91.8, change: '+1.5%', operations: 38 },
      { region: 'Karnataka', score: 89.5, change: '+3.2%', operations: 32 },
      { region: 'West Bengal', score: 87.3, change: '-0.8%', operations: 28 },
      { region: 'Gujarat', score: 85.9, change: '+1.9%', operations: 25 }
    ],
    resourceUtilization: {
      vehicles: { used: 45, total: 60, efficiency: 75 },
      personnel: { used: 234, total: 300, efficiency: 78 },
      equipment: { used: 89, total: 120, efficiency: 74 },
      supplies: { used: 1250, total: 1500, efficiency: 83 }
    },
    timeRange,
    lastUpdated: new Date().toISOString()
  };
}

// Get analytics overview
router.get('/overview', (req, res) => {
  const { timeRange = '30d' } = req.query;
  
  const data = generateAnalyticsData(timeRange);
  
  res.json(data);
});

// Get response time trends
router.get('/response-trends', (req, res) => {
  const { timeRange = '30d' } = req.query;
  const days = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : 90;
  
  const trends = Array.from({ length: days }, (_, i) => ({
    date: new Date(Date.now() - (days - i) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    responseTime: 2.0 + Math.random() * 2.0,
    operations: Math.floor(Math.random() * 20) + 5,
    successRate: 85 + Math.random() * 15
  }));

  res.json({
    trends,
    summary: {
      averageResponseTime: trends.reduce((sum, t) => sum + t.responseTime, 0) / trends.length,
      totalOperations: trends.reduce((sum, t) => sum + t.operations, 0),
      averageSuccessRate: trends.reduce((sum, t) => sum + t.successRate, 0) / trends.length
    },
    timeRange,
    lastUpdated: new Date().toISOString()
  });
});

// Get disaster prediction insights
router.get('/predictions', (req, res) => {
  const predictions = {
    floodRisk: {
      next7Days: [
        { date: new Date(Date.now() + 24*60*60*1000).toISOString().split('T')[0], risk: 'medium', confidence: 78 },
        { date: new Date(Date.now() + 2*24*60*60*1000).toISOString().split('T')[0], risk: 'high', confidence: 85 },
        { date: new Date(Date.now() + 3*24*60*60*1000).toISOString().split('T')[0], risk: 'critical', confidence: 92 }
      ]
    },
    supplyShortages: {
      predicted: [
        { item: 'Drinking Water', shortage: 2500, location: 'Mumbai', probability: 85 },
        { item: 'Medical Supplies', shortage: 150, location: 'Chennai', probability: 72 },
        { item: 'Food Kits', shortage: 800, location: 'Kolkata', probability: 68 }
      ]
    },
    resourceNeeds: {
      vehicles: { current: 45, predicted: 65, shortfall: 20 },
      personnel: { current: 234, predicted: 320, shortfall: 86 },
      equipment: { current: 89, predicted: 110, shortfall: 21 }
    },
    lastUpdated: new Date().toISOString()
  };

  res.json(predictions);
});

module.exports = router;