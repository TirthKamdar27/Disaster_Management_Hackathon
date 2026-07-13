/**
 * BankShield — Banking API Routes
 *
 * All banking endpoints. Uses the existing /api/flood/risk endpoint
 * (which itself calls the Python ML model) to get per-district risk,
 * then feeds those scores through the bankingDecisionEngine.
 *
 * Endpoints:
 *   GET  /api/banking/dashboard
 *   GET  /api/banking/branches
 *   GET  /api/banking/branches/:id
 *   GET  /api/banking/districts/risk
 *   GET  /api/banking/officers
 *   POST /api/banking/officers/reassign
 *   GET  /api/banking/customers
 *   POST /api/banking/restructuring
 *   GET  /api/banking/alerts
 *   GET  /api/banking/impact
 */

'use strict';

const express = require('express');
const axios   = require('axios');
const router  = express.Router();

// ── Import domain data (deep-copied on each request to avoid mutation) ──
const { DISTRICTS, branches: BRANCHES_SEED, officers: OFFICERS_SEED, customers: CUSTOMERS_SEED } = require('../data/bankingData');

// ── Import decision engine ──
const {
  assessBranchImpact,
  assessOfficerAvailability,
  assessLoanRestructuring,
  generateOperationalImpact,
} = require('../engine/bankingDecisionEngine');

// ============================================================
// HELPERS
// ============================================================

/**
 * Fetch flood risk for a given [lat, lon] from the existing ML route.
 * Falls back to a deterministic proxy if ML service is unavailable.
 */
async function getDistrictRisk(lat, lon, districtName) {
  try {
    // Call existing flood route (which uses real Open-Meteo data + SVM/VAR fusion)
    const response = await axios.get(`http://localhost:5000/api/flood/risk?city=${districtName}`, {
      timeout: 8000,
    });
    const data = response.data;
    return {
      riskLevel:      data.risk_label  || 0,
      finalScore:     data.final_risk_score || 0,
      svmScore:       data.svm_score   || 0,
      rainScore:      data.rain_score  || 0,
      rainForecastMm: data.rain_forecast_mm || 0,
    };
  } catch {
    // Fallback: use a proxy based on district known base risk
    // This ensures demo works even without Python runtime
    const baseRisks = { Mumbai: 0.72, Thane: 0.65, Pune: 0.42, Nashik: 0.35, Aurangabad: 0.18 };
    const score = baseRisks[districtName] || 0.3;
    return {
      riskLevel:      score >= 0.75 ? 3 : score >= 0.5 ? 2 : score >= 0.25 ? 1 : 0,
      finalScore:     score,
      svmScore:       score * 0.9,
      rainScore:      score * 0.8,
      rainForecastMm: score * 80,
    };
  }
}

/**
 * Collect district risk scores for all 5 districts.
 * Runs concurrently for speed.
 */
async function getAllDistrictRisks() {
  const entries = await Promise.all(
    Object.entries(DISTRICTS).map(async ([key, dist]) => {
      const risk = await getDistrictRisk(dist.coordinates[0], dist.coordinates[1], dist.name);
      return [dist.name, risk];
    })
  );
  return Object.fromEntries(entries);
}

/** Deep clone arrays to avoid mutation of seed data */
function cloneBranches()   { return JSON.parse(JSON.stringify(BRANCHES_SEED)); }
function cloneOfficers()   { return JSON.parse(JSON.stringify(OFFICERS_SEED)); }
function cloneCustomers()  { return JSON.parse(JSON.stringify(CUSTOMERS_SEED)); }

// ============================================================
// GET /api/banking/districts/risk
// Returns per-district ML risk scores (feeds LiveMap)
// ============================================================
router.get('/districts/risk', async (req, res) => {
  try {
    const districtRisks = await getAllDistrictRisks();

    const result = Object.entries(districtRisks).map(([districtName, risk]) => {
      const distInfo = Object.values(DISTRICTS).find(d => d.name === districtName);
      return {
        district:       districtName,
        state:          'Maharashtra',
        coordinates:    distInfo?.coordinates,
        riskLevel:      risk.riskLevel,
        finalScore:     risk.finalScore,
        svmScore:       risk.svmScore,
        rainScore:      risk.rainScore,
        rainForecastMm: risk.rainForecastMm,
        riskLabel:      ['NO_RISK','LOW','MEDIUM','HIGH'][risk.riskLevel] || 'NO_RISK',
      };
    });

    res.json({ districts: result, lastUpdated: new Date().toISOString() });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch district risks', message: err.message });
  }
});

// ============================================================
// GET /api/banking/branches
// All branches with AI-assessed operational status
// ============================================================
router.get('/branches', async (req, res) => {
  try {
    const { district, status } = req.query;
    const districtRisks = await getAllDistrictRisks();

    let branches = cloneBranches().map(b => {
      const risk = districtRisks[b.district] || { riskLevel: 0, finalScore: 0 };
      return assessBranchImpact(b, risk.riskLevel, risk.finalScore);
    });

    if (district) branches = branches.filter(b => b.district.toLowerCase() === district.toLowerCase());
    if (status)   branches = branches.filter(b => b.operationalStatus === status.toUpperCase());

    const stats = {
      total:       branches.length,
      operational: branches.filter(b => b.operationalStatus === 'OPERATIONAL').length,
      monitoring:  branches.filter(b => b.operationalStatus === 'MONITORING').length,
      reduced:     branches.filter(b => b.operationalStatus === 'REDUCED').length,
      closed:      branches.filter(b => b.operationalStatus === 'CLOSED').length,
    };

    res.json({ branches, stats, lastUpdated: new Date().toISOString() });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch branches', message: err.message });
  }
});

// ============================================================
// GET /api/banking/branches/:id
// Single branch with full AI explanation
// ============================================================
router.get('/branches/:id', async (req, res) => {
  try {
    const branch = cloneBranches().find(b => b.id === req.params.id);
    if (!branch) return res.status(404).json({ error: 'Branch not found' });

    const districtRisks = await getAllDistrictRisks();
    const risk = districtRisks[branch.district] || { riskLevel: 0, finalScore: 0 };
    const assessed = assessBranchImpact(branch, risk.riskLevel, risk.finalScore);

    // Attach officers assigned to this branch
    const officers = cloneOfficers()
      .filter(o => o.homeBranch === branch.id)
      .map(o => assessOfficerAvailability(o, { [o.district]: risk.riskLevel }, { [branch.id]: assessed.operationalStatus }));

    res.json({ branch: assessed, officers, lastUpdated: new Date().toISOString() });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch branch', message: err.message });
  }
});

// ============================================================
// GET /api/banking/officers
// All officers with availability status
// ============================================================
router.get('/officers', async (req, res) => {
  try {
    const { district, availability } = req.query;
    const districtRisks = await getAllDistrictRisks();

    // Build district risk score map (name → riskLevel)
    const districtRiskMap = Object.fromEntries(
      Object.entries(districtRisks).map(([name, r]) => [name, r.riskLevel])
    );

    // Build branch status map first
    const branchStatusMap = {};
    cloneBranches().forEach(b => {
      const risk = districtRisks[b.district] || { riskLevel: 0, finalScore: 0 };
      const assessed = assessBranchImpact(b, risk.riskLevel, risk.finalScore);
      branchStatusMap[b.id] = assessed.operationalStatus;
    });

    let officers = cloneOfficers().map(o =>
      assessOfficerAvailability(o, districtRiskMap, branchStatusMap)
    );

    if (district)     officers = officers.filter(o => o.district.toLowerCase() === district.toLowerCase());
    if (availability) officers = officers.filter(o => o.availability === availability.toUpperCase());

    const stats = {
      total:       officers.length,
      available:   officers.filter(o => o.availability === 'AVAILABLE').length,
      unavailable: officers.filter(o => o.availability === 'UNAVAILABLE').length,
      reassigned:  officers.filter(o => o.availability === 'REASSIGNED').length,
    };
    stats.utilizationPct = Math.round(((stats.available + stats.reassigned) / stats.total) * 100);

    res.json({ officers, stats, lastUpdated: new Date().toISOString() });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch officers', message: err.message });
  }
});

// ============================================================
// POST /api/banking/officers/reassign
// Execute officer reassignment (updates in-session)
// ============================================================
router.post('/officers/reassign', async (req, res) => {
  try {
    const { officerId, targetBranchId, reason } = req.body;
    if (!officerId || !targetBranchId) {
      return res.status(400).json({ error: 'officerId and targetBranchId are required' });
    }

    const officer = OFFICERS_SEED.find(o => o.id === officerId);
    if (!officer) return res.status(404).json({ error: 'Officer not found' });

    const targetBranch = BRANCHES_SEED.find(b => b.id === targetBranchId);
    if (!targetBranch) return res.status(404).json({ error: 'Target branch not found' });

    // Update in-memory (session-level)
    officer.currentBranch  = targetBranchId;
    officer.reassignedTo   = targetBranchId;
    officer.availability   = 'REASSIGNED';
    officer.reassignReason = reason || `Manual reassignment to ${targetBranch.name}`;
    officer.lastUpdated    = new Date().toISOString();

    res.json({
      success: true,
      officer,
      targetBranch: { id: targetBranch.id, name: targetBranch.name, district: targetBranch.district },
      message: `Officer ${officer.name} successfully reassigned to ${targetBranch.name}`,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    res.status(500).json({ error: 'Reassignment failed', message: err.message });
  }
});

// ============================================================
// GET /api/banking/customers
// Customer list with risk assessment (paginated)
// ============================================================
router.get('/customers', async (req, res) => {
  try {
    const {
      district, loanType, recommendation, priority,
      page = 1, limit = 50,
    } = req.query;

    const districtRisks = await getAllDistrictRisks();
    const districtRiskMap = Object.fromEntries(
      Object.entries(districtRisks).map(([name, r]) => [name, r.riskLevel])
    );

    const branchStatusMap = {};
    cloneBranches().forEach(b => {
      const risk = districtRisks[b.district] || { riskLevel: 0, finalScore: 0 };
      const assessed = assessBranchImpact(b, risk.riskLevel, risk.finalScore);
      branchStatusMap[b.id] = assessed.operationalStatus;
    });

    let customers = cloneCustomers().map(c =>
      assessLoanRestructuring(c, districtRiskMap, branchStatusMap)
    );

    // Filters
    if (district)       customers = customers.filter(c => c.district.toLowerCase() === district.toLowerCase());
    if (loanType)       customers = customers.filter(c => c.loanType === loanType.toUpperCase());
    if (recommendation) customers = customers.filter(c => c.recommendation === recommendation.toUpperCase());
    if (priority)       customers = customers.filter(c => c.priority === parseInt(priority));

    // Sort by priority (ascending)
    customers.sort((a, b) => a.priority - b.priority);

    // Pagination
    const total  = customers.length;
    const start  = (parseInt(page) - 1) * parseInt(limit);
    const paged  = customers.slice(start, start + parseInt(limit));

    const stats = {
      total,
      moratorium:    customers.filter(c => c.recommendation === 'IMMEDIATE_MORATORIUM').length,
      restructuring: customers.filter(c => c.recommendation === 'EMERGENCY_RESTRUCTURING').length,
      deferred:      customers.filter(c => c.recommendation === 'DEFERRED_PAYMENT').length,
      digital:       customers.filter(c => c.recommendation === 'DIGITAL_ASSISTANCE').length,
      normal:        customers.filter(c => c.recommendation === 'NORMAL_REPAYMENT').length,
      immediateAction: customers.filter(c => c.priority <= 2).length,
      totalExposure:   customers.reduce((s, c) => s + c.outstandingBalance, 0),
    };

    res.json({
      customers: paged,
      stats,
      pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / parseInt(limit)) },
      lastUpdated: new Date().toISOString(),
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch customers', message: err.message });
  }
});

// ============================================================
// POST /api/banking/restructuring
// Generate restructuring recommendations for specific customers
// Body: { customerIds: string[] } or {} for all P1/P2
// ============================================================
router.post('/restructuring', async (req, res) => {
  try {
    const { customerIds, maxPriority = 3 } = req.body;

    const districtRisks = await getAllDistrictRisks();
    const districtRiskMap = Object.fromEntries(
      Object.entries(districtRisks).map(([name, r]) => [name, r.riskLevel])
    );

    const branchStatusMap = {};
    cloneBranches().forEach(b => {
      const risk = districtRisks[b.district] || { riskLevel: 0, finalScore: 0 };
      const assessed = assessBranchImpact(b, risk.riskLevel, risk.finalScore);
      branchStatusMap[b.id] = assessed.operationalStatus;
    });

    let customers = cloneCustomers().map(c =>
      assessLoanRestructuring(c, districtRiskMap, branchStatusMap)
    );

    if (customerIds && customerIds.length > 0) {
      customers = customers.filter(c => customerIds.includes(c.id));
    } else {
      customers = customers.filter(c => c.priority <= parseInt(maxPriority));
    }

    customers.sort((a, b) => a.priority - b.priority);

    const totalExposure = customers.reduce((s, c) => s + c.outstandingBalance, 0);

    res.json({
      recommendations: customers,
      summary: {
        total: customers.length,
        totalExposureLakhs: parseFloat((totalExposure / 100000).toFixed(2)),
        byRecommendation: {
          IMMEDIATE_MORATORIUM:    customers.filter(c => c.recommendation === 'IMMEDIATE_MORATORIUM').length,
          EMERGENCY_RESTRUCTURING: customers.filter(c => c.recommendation === 'EMERGENCY_RESTRUCTURING').length,
          DEFERRED_PAYMENT:        customers.filter(c => c.recommendation === 'DEFERRED_PAYMENT').length,
          DIGITAL_ASSISTANCE:      customers.filter(c => c.recommendation === 'DIGITAL_ASSISTANCE').length,
        },
      },
      generatedAt: new Date().toISOString(),
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to generate restructuring recommendations', message: err.message });
  }
});

// ============================================================
// GET /api/banking/alerts
// Banking operational alerts derived from ML risk
// ============================================================
router.get('/alerts', async (req, res) => {
  try {
    const districtRisks = await getAllDistrictRisks();

    const branches = cloneBranches().map(b => {
      const risk = districtRisks[b.district] || { riskLevel: 0, finalScore: 0 };
      return assessBranchImpact(b, risk.riskLevel, risk.finalScore);
    });

    const alerts = [];

    branches.forEach(b => {
      if (b.operationalStatus === 'CLOSED') {
        alerts.push({
          id: `ALT-${b.id}-CLOSE`,
          type: 'BRANCH_CLOSURE',
          severity: 'critical',
          branchId: b.id,
          branchName: b.name,
          district: b.district,
          message: `${b.name} is CLOSED due to HIGH flood risk in ${b.district}`,
          action: 'Activate emergency helpline. Route customers to digital banking.',
          aiReasoning: b.aiExplanation?.reason,
          timestamp: new Date().toISOString(),
        });
      } else if (b.operationalStatus === 'REDUCED') {
        alerts.push({
          id: `ALT-${b.id}-REDUCED`,
          type: 'REDUCED_CAPACITY',
          severity: 'high',
          branchId: b.id,
          branchName: b.name,
          district: b.district,
          message: `${b.name} operating at ${b.capacityPercent}% capacity`,
          action: 'Priority customers only. Enable remote working for non-essential staff.',
          aiReasoning: b.aiExplanation?.reason,
          timestamp: new Date().toISOString(),
        });
      } else if (b.operationalStatus === 'MONITORING') {
        alerts.push({
          id: `ALT-${b.id}-MON`,
          type: 'MONITORING_ALERT',
          severity: 'medium',
          branchId: b.id,
          branchName: b.name,
          district: b.district,
          message: `${b.name} under flood monitoring. Contingency plan activated.`,
          action: 'Brief staff. Prepare for rapid capacity reduction if risk escalates.',
          aiReasoning: b.aiExplanation?.reason,
          timestamp: new Date().toISOString(),
        });
      }
    });

    // High risk district general alerts
    Object.entries(districtRisks).forEach(([district, risk]) => {
      if (risk.riskLevel >= 2) {
        alerts.push({
          id: `ALT-DIST-${district.replace(' ','')}`,
          type: 'DISTRICT_RISK',
          severity: risk.riskLevel >= 3 ? 'critical' : 'high',
          district,
          message: `District ${district} has ${['NO_RISK','LOW','MEDIUM','HIGH'][risk.riskLevel]} flood risk (Score: ${risk.finalScore.toFixed(2)})`,
          action: 'All branch managers in district notified. Loan restructuring queue activated.',
          timestamp: new Date().toISOString(),
        });
      }
    });

    alerts.sort((a, b) => {
      const order = { critical: 0, high: 1, medium: 2, low: 3 };
      return (order[a.severity] || 3) - (order[b.severity] || 3);
    });

    res.json({
      alerts,
      total: alerts.length,
      critical: alerts.filter(a => a.severity === 'critical').length,
      high:     alerts.filter(a => a.severity === 'high').length,
      medium:   alerts.filter(a => a.severity === 'medium').length,
      lastUpdated: new Date().toISOString(),
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to generate alerts', message: err.message });
  }
});

// ============================================================
// GET /api/banking/impact
// 7-day operational impact forecast
// ============================================================
router.get('/impact', async (req, res) => {
  try {
    const districtRisks = await getAllDistrictRisks();
    const districtRiskMap = Object.fromEntries(
      Object.entries(districtRisks).map(([name, r]) => [name, r.riskLevel])
    );

    const branchStatusMap = {};
    const assessedBranches = cloneBranches().map(b => {
      const risk = districtRisks[b.district] || { riskLevel: 0, finalScore: 0 };
      const assessed = assessBranchImpact(b, risk.riskLevel, risk.finalScore);
      branchStatusMap[b.id] = assessed.operationalStatus;
      return assessed;
    });

    const assessedOfficers = cloneOfficers().map(o =>
      assessOfficerAvailability(o, districtRiskMap, branchStatusMap)
    );

    const assessedCustomers = cloneCustomers().map(c =>
      assessLoanRestructuring(c, districtRiskMap, branchStatusMap)
    );

    const impact = generateOperationalImpact(assessedBranches, assessedOfficers, assessedCustomers);

    // 7-day forecast (risk dissipates over time — realistic flood timeline)
    const forecast = Array.from({ length: 7 }, (_, i) => {
      const decayFactor = Math.max(0, 1 - i * 0.18); // risk reduces ~18%/day post-flood
      const closedBranches = Math.round(impact.branchStats.closed * decayFactor);
      const unavailableOfficers = Math.round(impact.officerStats.unavailable * decayFactor);
      return {
        day: i + 1,
        date: new Date(Date.now() + i * 86400000).toISOString().split('T')[0],
        closedBranches,
        unavailableOfficers,
        operationalCapacityPct: Math.min(100, impact.operationalCapacityPct + i * 12),
        projectedLoanQueueSize: Math.max(0, impact.loanStats.immediateAction - i * Math.floor(impact.loanStats.immediateAction * 0.15)),
      };
    });

    res.json({ ...impact, forecast, lastUpdated: new Date().toISOString() });
  } catch (err) {
    res.status(500).json({ error: 'Failed to generate impact assessment', message: err.message });
  }
});

// ============================================================
// GET /api/banking/dashboard
// Single endpoint for executive dashboard (all KPIs)
// ============================================================
router.get('/dashboard', async (req, res) => {
  try {
    const districtRisks = await getAllDistrictRisks();
    const districtRiskMap = Object.fromEntries(
      Object.entries(districtRisks).map(([name, r]) => [name, r.riskLevel])
    );

    const branchStatusMap = {};
    const assessedBranches = cloneBranches().map(b => {
      const risk = districtRisks[b.district] || { riskLevel: 0, finalScore: 0 };
      const assessed = assessBranchImpact(b, risk.riskLevel, risk.finalScore);
      branchStatusMap[b.id] = assessed.operationalStatus;
      return assessed;
    });

    const assessedOfficers = cloneOfficers().map(o =>
      assessOfficerAvailability(o, districtRiskMap, branchStatusMap)
    );

    const assessedCustomers = cloneCustomers()
      .map(c => assessLoanRestructuring(c, districtRiskMap, branchStatusMap))
      .sort((a, b) => a.priority - b.priority);

    const impact = generateOperationalImpact(assessedBranches, assessedOfficers, assessedCustomers);

    // Top 5 priority customers for dashboard preview
    const topCustomers = assessedCustomers.filter(c => c.priority <= 2).slice(0, 5);

    // Top alerts
    const criticalBranches = assessedBranches.filter(b => b.operationalStatus === 'CLOSED' || b.operationalStatus === 'REDUCED');

    // District risk summary
    const districtSummary = Object.entries(districtRisks).map(([name, risk]) => ({
      district: name,
      riskLevel: risk.riskLevel,
      riskLabel: ['NO_RISK','LOW','MEDIUM','HIGH'][risk.riskLevel],
      finalScore: risk.finalScore,
      rainForecastMm: risk.rainForecastMm,
    }));

    res.json({
      incidentSeverity:       impact.incidentSeverity,
      operationalCapacityPct: impact.operationalCapacityPct,
      branchStats:            impact.branchStats,
      officerStats:           impact.officerStats,
      loanStats:              impact.loanStats,
      kpis:                   impact.kpis,
      estimatedNpaPrevented:  impact.estimatedNpaPrevented,
      alerts:                 impact.alerts,
      districtRisks:          districtSummary,
      criticalBranches:       criticalBranches.slice(0, 5),
      topPriorityCustomers:   topCustomers,
      lastUpdated:            new Date().toISOString(),
      bankName:               'State Bank of India — Maharashtra Circle',
      platformName:           'BankShield AI Disaster Response Platform',
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load dashboard', message: err.message });
  }
});

module.exports = router;
