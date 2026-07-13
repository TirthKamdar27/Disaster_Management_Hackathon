import React, { useEffect, useState, useCallback } from 'react';
import {
  Building2, RefreshCw, Search, Filter, MapPin, Phone,
  Users, CheckCircle2, XCircle, AlertCircle, Clock,
  ChevronDown, ChevronUp, Wifi, WifiOff, Info,
} from 'lucide-react';
import { bankingApi } from '../services/api';
import type { Branch, OperationalStatus } from '../types';

// ─── Status Config ─────────────────────────────────────────────
const STATUS_CONFIG: Record<OperationalStatus, { label: string; color: string; bg: string; icon: React.ReactNode; barColor: string }> = {
  OPERATIONAL: { label: 'Operational',  color: 'text-emerald-400', bg: 'bg-emerald-500/15 border-emerald-500/30', icon: <CheckCircle2 className="h-4 w-4 text-emerald-400" />, barColor: 'bg-emerald-500' },
  MONITORING:  { label: 'Monitoring',   color: 'text-yellow-400',  bg: 'bg-yellow-500/15 border-yellow-500/30',  icon: <AlertCircle  className="h-4 w-4 text-yellow-400"  />, barColor: 'bg-yellow-400'  },
  REDUCED:     { label: 'Reduced Ops',  color: 'text-orange-400',  bg: 'bg-orange-500/15 border-orange-500/30',  icon: <AlertCircle  className="h-4 w-4 text-orange-400"  />, barColor: 'bg-orange-500'  },
  CLOSED:      { label: 'Closed',       color: 'text-red-400',     bg: 'bg-red-500/15 border-red-500/30',        icon: <XCircle      className="h-4 w-4 text-red-400"      />, barColor: 'bg-red-600'     },
};

const RISK_COLOR: Record<string, string> = {
  NO_RISK: 'text-emerald-400', LOW: 'text-yellow-400', MEDIUM: 'text-orange-400', HIGH: 'text-red-400',
};

const SERVICES_ICON: Record<string, string> = {
  loans: '💳', deposits: '🏦', forex: '💱', lockers: '🔒', online: '🌐', emergency_loans: '🚨',
};

// ─── Expandable Branch Card ────────────────────────────────────
const BranchCard: React.FC<{ branch: Branch }> = ({ branch }) => {
  const [expanded, setExpanded] = useState(false);
  const cfg = STATUS_CONFIG[branch.operationalStatus];

  return (
    <div className={`rounded-2xl border bg-gray-900/70 backdrop-blur-sm overflow-hidden transition-all duration-300 ${
      branch.operationalStatus === 'CLOSED'   ? 'border-red-500/40 shadow-lg shadow-red-900/20' :
      branch.operationalStatus === 'REDUCED'  ? 'border-orange-500/40' :
      branch.operationalStatus === 'MONITORING'? 'border-yellow-500/40' :
      'border-gray-700/60'
    }`}>
      {/* Card Header */}
      <div className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3 min-w-0">
            <div className={`mt-0.5 p-2 rounded-xl border ${cfg.bg}`}>{cfg.icon}</div>
            <div className="min-w-0">
              <p className="font-semibold text-white truncate">{branch.name}</p>
              <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                <MapPin className="h-3 w-3" />
                {branch.address}
              </p>
            </div>
          </div>
          <span className={`shrink-0 text-xs font-bold px-2.5 py-1 rounded-full border ${cfg.bg} ${cfg.color}`}>
            {cfg.label}
          </span>
        </div>

        {/* Capacity Bar */}
        <div className="mt-4">
          <div className="flex justify-between text-xs mb-1.5">
            <span className="text-gray-400">Operational Capacity</span>
            <span className={`font-bold ${cfg.color}`}>{branch.capacityPercent}%</span>
          </div>
          <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-1000 ${cfg.barColor}`}
              style={{ width: `${branch.capacityPercent}%` }}
            />
          </div>
        </div>

        {/* Quick Stats Row */}
        <div className="grid grid-cols-3 gap-3 mt-4">
          <div className="text-center">
            <p className="text-xs text-gray-500">Flood Risk</p>
            <p className={`text-sm font-bold ${RISK_COLOR[branch.riskLevel]}`}>{branch.riskLevel}</p>
          </div>
          <div className="text-center border-x border-gray-700">
            <p className="text-xs text-gray-500">Staff</p>
            <p className="text-sm font-bold text-white">{branch.totalStaff}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-gray-500">Risk Score</p>
            <p className="text-sm font-bold text-white">{branch.floodRiskScore.toFixed(2)}</p>
          </div>
        </div>

        {/* Services */}
        <div className="flex flex-wrap gap-1.5 mt-3">
          {branch.servicesAvailable.map(s => (
            <span key={s} className="text-xs bg-gray-800 border border-gray-700 rounded-lg px-2 py-0.5 text-gray-300">
              {SERVICES_ICON[s] || '•'} {s.replace('_', ' ')}
            </span>
          ))}
        </div>

        {/* Expand Toggle */}
        <button
          onClick={() => setExpanded(e => !e)}
          className="mt-4 w-full flex items-center justify-between text-xs text-blue-400 hover:text-blue-300 transition py-1"
        >
          <span>AI Recommendation & Explanation</span>
          {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </button>
      </div>

      {/* Expanded AI Panel */}
      {expanded && (
        <div className="border-t border-gray-700/60 bg-gray-950/50 p-5 space-y-3">
          {/* Recommendation */}
          <div className={`rounded-xl border p-3 ${cfg.bg}`}>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">AI Recommendation</p>
            <p className={`text-sm font-medium ${cfg.color}`}>{branch.aiRecommendation}</p>
          </div>

          {/* Explanation Fields */}
          {branch.aiExplanation && (
            <div className="space-y-2 text-sm">
              {[
                { label: 'Flood Risk',        value: branch.aiExplanation.floodRisk },
                { label: 'Operational Risk',  value: branch.aiExplanation.operationalRisk },
                { label: 'Business Impact',   value: branch.aiExplanation.businessImpact },
                { label: 'Reason',            value: branch.aiExplanation.reason },
                { label: 'Expected Outcome',  value: branch.aiExplanation.expectedOutcome },
              ].map(f => (
                <div key={f.label}>
                  <p className="text-xs text-gray-500 font-medium">{f.label}</p>
                  <p className="text-gray-300 text-xs mt-0.5 leading-relaxed">{f.value}</p>
                </div>
              ))}
              {/* Rules Applied */}
              <div>
                <p className="text-xs text-gray-500 font-medium">Rules Applied</p>
                <div className="flex flex-wrap gap-1 mt-1">
                  {branch.aiExplanation.rulesApplied.map(r => (
                    <span key={r} className="text-xs bg-blue-900/30 border border-blue-700/40 text-blue-400 rounded px-1.5 py-0.5">{r}</span>
                  ))}
                </div>
              </div>
              {/* Confidence */}
              <div className="flex items-center justify-between pt-2 border-t border-gray-700/50">
                <span className="text-xs text-gray-500">AI Confidence</span>
                <span className="text-xs font-bold text-white">
                  {Math.round(branch.aiExplanation.confidenceScore * 100)}%
                </span>
              </div>
            </div>
          )}

          {/* Manager Contact */}
          <div className="flex items-center gap-2 pt-2 border-t border-gray-700/50">
            <Phone className="h-3.5 w-3.5 text-gray-400" />
            <span className="text-xs text-gray-400">{branch.managerName}</span>
            <span className="text-xs text-blue-400">{branch.managerContact}</span>
          </div>
        </div>
      )}
    </div>
  );
};

// ─── Main BranchStatus Page ────────────────────────────────────
interface Props { onNavigate: (s: string) => void }

const BranchStatus: React.FC<Props> = ({ onNavigate: _onNavigate }) => {
  const [branches, setBranches]   = useState<Branch[]>([]);
  const [stats, setStats]         = useState<any>(null);
  const [loading, setLoading]     = useState(true);
  const [search, setSearch]       = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [filterDistrict, setFilterDistrict] = useState<string>('ALL');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await bankingApi.getBranches();
      setBranches(res.data.branches);
      setStats(res.data.stats);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const districts = Array.from(new Set(branches.map(b => b.district)));
  const statuses  = ['ALL', 'OPERATIONAL', 'MONITORING', 'REDUCED', 'CLOSED'];

  const filtered = branches.filter(b => {
    const matchSearch   = b.name.toLowerCase().includes(search.toLowerCase()) || b.district.toLowerCase().includes(search.toLowerCase());
    const matchStatus   = filterStatus === 'ALL' || b.operationalStatus === filterStatus;
    const matchDistrict = filterDistrict === 'ALL' || b.district === filterDistrict;
    return matchSearch && matchStatus && matchDistrict;
  });

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Header */}
      <div className="border-b border-gray-800 bg-gray-900/60 backdrop-blur-sm px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Building2 className="h-6 w-6 text-blue-400" />
            <div>
              <h1 className="text-lg font-bold">Branch Operational Status</h1>
              <p className="text-xs text-gray-400">AI-assessed using live SVM + VAR flood risk scores</p>
            </div>
          </div>
          <button onClick={load} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-sm font-medium transition">
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {/* Stat Pills */}
        {stats && (
          <div className="flex gap-3 mt-4 flex-wrap">
            {[
              { label: 'Total',       value: stats.total,       color: 'bg-gray-700 text-white'         },
              { label: 'Operational', value: stats.operational, color: 'bg-emerald-600/80 text-white'   },
              { label: 'Monitoring',  value: stats.monitoring,  color: 'bg-yellow-600/80 text-white'    },
              { label: 'Reduced',     value: stats.reduced,     color: 'bg-orange-600/80 text-white'    },
              { label: 'Closed',      value: stats.closed,      color: 'bg-red-600/80 text-white'       },
            ].map(s => (
              <button
                key={s.label}
                onClick={() => setFilterStatus(s.label === 'Total' ? 'ALL' : s.label.toUpperCase())}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold ${s.color} hover:brightness-110 transition`}
              >
                {s.label}: {s.value}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="px-6 py-3 border-b border-gray-800/60 flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search branch or district..."
            className="w-full bg-gray-800 border border-gray-700 rounded-xl pl-9 pr-4 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition"
          />
        </div>
        <select
          value={filterDistrict}
          onChange={e => setFilterDistrict(e.target.value)}
          className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
        >
          <option value="ALL">All Districts</option>
          {districts.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
        <select
          value={filterStatus}
          onChange={e => setFilterStatus(e.target.value)}
          className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
        >
          {statuses.map(s => <option key={s} value={s}>{s === 'ALL' ? 'All Statuses' : s}</option>)}
        </select>
      </div>

      {/* Branch Grid */}
      <div className="p-6">
        {loading ? (
          <div className="flex justify-center items-center h-48">
            <RefreshCw className="h-8 w-8 text-blue-400 animate-spin" />
          </div>
        ) : (
          <>
            <p className="text-xs text-gray-500 mb-4">Showing {filtered.length} of {branches.length} branches</p>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filtered.map(b => <BranchCard key={b.id} branch={b} />)}
            </div>
            {filtered.length === 0 && (
              <div className="text-center py-20 text-gray-500">
                <Building2 className="h-12 w-12 mx-auto mb-3 opacity-30" />
                <p>No branches match the current filter.</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default BranchStatus;
