const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { v4: uuidv4 } = require('uuid');

// Import route modules
const weatherRoutes = require('./routes/weather');
const alertsRoutes = require('./routes/alerts');
const supplyRoutes = require('./routes/supply');
const logisticsRoutes = require('./routes/logistics');
const analyticsRoutes = require('./routes/analytics');
const floodRoutes = require('./routes/flood');
const mlRoutes = require("./routes/ml");
const damageRoutes = require("./routes/damage");
const bankingRoutes = require('./routes/banking');


dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// console.log("weatherRoutes:", weatherRoutes);
// console.log("alertsRoutes:", alertsRoutes);
// console.log("supplyRoutes:", supplyRoutes);
// console.log("logisticsRoutes:", logisticsRoutes);
// console.log("analyticsRoutes:", analyticsRoutes);
// console.log("floodRoutes:", floodRoutes);
// console.log("mlRoutes:", mlRoutes);


// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/weather', weatherRoutes);
app.use('/api/alerts', alertsRoutes);
app.use('/api/supply', supplyRoutes);
app.use('/api/logistics', logisticsRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/flood', floodRoutes);
app.use("/api/ml", mlRoutes);
app.use("/api/damage", damageRoutes);
app.use('/api/banking', bankingRoutes);
app.use("/outputs", express.static("outputs"));


// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: 'Something went wrong!',
    message: err.message
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Route not found',
    path: req.originalUrl
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Disaster Response API Server running on port ${PORT}`);
  // console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
  // console.log(`🌊 Flood API: http://localhost:${PORT}/api/flood/scan`);
  // console.log(`🌤️ Weather API: http://localhost:${PORT}/api/weather/summary`);
});