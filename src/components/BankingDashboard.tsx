import React, { useEffect, useState, useCallback } from 'react';
import {
  AlertTriangle, Building2, Users, CreditCard, TrendingDown,
  CheckCircle2, XCircle, AlertCircle, Activity, RefreshCw,
  Landmark, ShieldAlert, Zap, IndianRupee, Clock, Shield,
} from 'lucide-react';
import { bankingApi } from '../services/api';
import type { BankingDashboardData, BankingAlert, Branch, LoanCustomer, DistrictRisk } from '../types';

// ─── Helpers ─────────────────────────────────────────────────
const SEVERITY_BADGE: Record<string, string> = {
  CRITICAL: 'bg-red-600 text-white',
  HIGH:     'bg-orange-500 text-white',
  MEDIUM:   'bg-yellow-500 text-gray-900',
  LOW:      'bg-green-500 text-white',
};

const STATUS_BADGE: Record<string, string> = {
  OPERATIONAL: 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30',
  MONITORING:  'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30',
  REDUCED:     'bg-orange-500/20 text-orange-400 border border-orange-500/30',
  CLOSED:      'bg-red-500/20 text-red-400 border border-red-500/30',
};

const REC_BADGE: Record<string, string> = {
  IMMEDIATE_MORATORIUM:    'bg-red-500/20 text-red-400 border border-red-500/30',
  EMERGENCY_RESTRUCTURING: 'bg-orange-500/20 text-orange-400 border border-orange-500/30',
  DEFERRED_PAYMENT:        'bg-yellow-500/20 text-yellow-300 border border-yellow-500/30',
  DIGITAL_ASSISTANCE:      'bg-blue-500/20 text-blue-400 border border-blue-500/30',
  NORMAL_REPAYMENT:        'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30',
};

const REC_LABEL: Record<string, string> = {
  IMMEDIATE_MORATORIUM:    'Moratorium',
  EMERGENCY_RESTRUCTURING: 'Restructuring',
  DEFERRED_PAYMENT:        'Deferred',
  DIGITAL_ASSISTANCE:      'Digital',
  NORMAL_REPAYMENT:        'Normal',
};

function fmt(n: number) {
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(1)}Cr`;
  if (n >= 100000)   return `₹${(n / 100000).toFixed(1)}L`;
  return `₹${n.toLocaleString('en-IN')}`;
}

// ─── KPI Card ─────────────────────────────────────────────────
interface KpiProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  sub?: string;
  color: string;
  pulse?: boolean;
}

const KpiCard: React.FC<KpiProps> = ({ icon, label, value, sub, color, pulse }) => (
  <div className={`relative overflow-hidden rounded-2xl border bg-gray-900/80 backdrop-blur-sm p-5 ${color}`}>
    {pulse && (
      <span className="absolute top-3 right-3 flex h-2 w-2">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
        <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
      </span>
    )}
    <div className="flex items-start gap-3">
      <div className="p-2 rounded-xl bg-white/5">{icon}</div>
      <div>
        <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">{label}</p>
        <p className="text-2xl font-bold text-white mt-0.5">{value}</p>
        {sub && <p className="text-xs text-gray-500 mt-1">{sub}</p>}
      </div>
    </div>
  </div>
);

// ─── Alert Banner ──────────────────────────────────────────────
const AlertBanner: React.FC<{ alert: BankingAlert }> = ({ alert }) => {
  const colors: Record<string, string> = {
    critical: 'bg-red-950/80 border-red-500/50 text-red-300',
    high:     'bg-orange-950/80 border-orange-500/50 text-orange-300',
    medium:   'bg-yellow-950/80 border-yellow-500/50 text-yellow-300',
    low:      'bg-emerald-950/80 border-emerald-500/50 text-emerald-300',
  };
  const icons: Record<string, React.ReactNode> = {
    critical: <XCircle className="h-4 w-4 text-red-400 shrink-0" />,
    high:     <AlertTriangle className="h-4 w-4 text-orange-400 shrink-0" />,
    medium:   <AlertCircle className="h-4 w-4 text-yellow-400 shrink-0" />,
    low:      <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />,
  };
  return (
    <div className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${colors[alert.severity]}`}>
      {icons[alert.severity]}
      <div>
        <p className="font-semibold">{alert.message}</p>
        <p className="text-xs opacity-70 mt-0.5">{alert.action}</p>
      </div>
    </div>
  );
};

// ─── District Risk Row ─────────────────────────────────────────
const DistrictRiskRow: React.FC<{ d: DistrictRisk }> = ({ d }) => {
  const barColors: Record<string, string> = { NO_RISK: 'bg-emerald-500', LOW: 'bg-yellow-400', MEDIUM: 'bg-orange-500', HIGH: 'bg-red-600' };
  const widths = { NO_RISK: 'w-1/12', LOW: 'w-3/12', MEDIUM: 'w-7/12', HIGH: 'w-full' };
  return (
    <div className="flex items-center gap-3 py-2">
      <span className="w-28 text-sm font-medium text-gray-300 truncate">{d.district}</span>
      <div className="flex-1 h-2 bg-gray-700 rounded-full overflow-hidden">
        <div className={`h-full rounded-full transition-all duration-700 ${barColors[d.riskLabel]} ${widths[d.riskLabel]}`} />
      </div>
      <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${SEVERITY_BADGE[d.riskLabel] || 'bg-gray-700 text-gray-300'}`}>
        {d.riskLabel}
      </span>
      <span className="text-xs text-gray-500 w-10 text-right">{d.rainForecastMm?.toFixed(0)}mm</span>
    </div>
  );
};

// ─── Branch Card (mini) ────────────────────────────────────────
const MiniBranchCard: React.FC<{ branch: Branch }> = ({ branch }) => (
  <div className="flex items-center justify-between py-2.5 border-b border-gray-800 last:border-0">
    <div className="min-w-0">
      <p className="text-sm font-medium text-white truncate">{branch.name}</p>
      <p className="text-xs text-gray-500">{branch.district} · {branch.managerName}</p>
    </div>
    <span className={`ml-3 shrink-0 text-xs font-semibold px-2 py-1 rounded-lg ${STATUS_BADGE[branch.operationalStatus]}`}>
      {branch.operationalStatus}
    </span>
  </div>
);

// ─── Priority Customer Row ─────────────────────────────────────
const PriorityCustomerRow: React.FC<{ c: LoanCustomer }> = ({ c }) => (
  <div className="flex items-center gap-3 py-2.5 border-b border-gray-800 last:border-0">
    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-red-500/20 text-red-400 text-xs font-bold shrink-0">
      P{c.priority}
    </div>
    <div className="min-w-0 flex-1">
      <p className="text-sm font-medium text-white truncate">{c.name}</p>
      <p className="text-xs text-gray-500">{c.loanType.replace(/_/g,' ')} · {c.district} · Due in {c.daysToDue}d</p>
    </div>
    <div className="text-right shrink-0">
      <p className="text-xs font-semibold text-white">{fmt(c.outstandingBalance)}</p>
      <span className={`text-xs px-1.5 py-0.5 rounded ${REC_BADGE[c.recommendation || 'NORMAL_REPAYMENT']}`}>
        {REC_LABEL[c.recommendation || 'NORMAL_REPAYMENT']}
      </span>
    </div>
  </div>
);

// ─── Main Banking Dashboard ────────────────────────────────────
interface Props { onNavigate: (s: string) => void }

const BankingDashboard: React.FC<Props> = ({ onNavigate }) => {
  const [data, setData]       = useState<BankingDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState<string | null>(null);
  const [lastRefresh, setLastRefresh] = useState<string>('—');

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await bankingApi.getDashboard();
      setData(res.data);
      setLastRefresh(new Date().toLocaleTimeString('en-IN'));
    } catch (e: any) {
      setError(e.message || 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); const t = setInterval(load, 5 * 60_000); return () => clearInterval(t); }, [load]);

  const severityColors: Record<string, string> = {
    CRITICAL: 'border-red-500/40',
    HIGH:     'border-orange-500/40',
    MEDIUM:   'border-yellow-500/40',
    LOW:      'border-emerald-500/40',
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Header */}
      <div className="border-b border-gray-800 bg-gray-900/60 backdrop-blur-sm px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-blue-600/20 border border-blue-500/30">
              <ShieldAlert className="h-6 w-6 text-blue-400" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white">BankShield — AI Disaster Response</h1>
              <p className="text-xs text-gray-400">
                {data?.bankName || 'State Bank of India — Maharashtra Circle'} &nbsp;·&nbsp;
                Last updated: {lastRefresh}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {data && (
              <span className={`px-3 py-1.5 rounded-full text-xs font-bold border ${SEVERITY_BADGE[data.incidentSeverity]} border-transparent`}>
                Incident: {data.incidentSeverity}
              </span>
            )}
            <button
              onClick={load}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium transition disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="p-6 space-y-6">
        {error && (
          <div className="rounded-xl border border-red-500/30 bg-red-950/40 px-4 py-3 text-sm text-red-400">
            ⚠ {error} — Running in fallback mode. Data may use proxy risk scores.
          </div>
        )}

        {loading && !data ? (
          <div className="flex items-center justify-center h-64">
            <div className="flex flex-col items-center gap-3">
              <RefreshCw className="h-8 w-8 text-blue-400 animate-spin" />
              <p className="text-gray-400 text-sm">Loading ML risk assessment...</p>
            </div>
          </div>
        ) : data ? (
          <>
            {/* Alert Banners */}
            {data.alerts.filter(a => a.severity === 'critical' || a.severity === 'high').length > 0 && (
              <div className="space-y-2">
                {data.alerts.filter(a => a.severity === 'critical' || a.severity === 'high').slice(0, 3).map(a => (
                  <AlertBanner key={a.id} alert={a} />
                ))}
              </div>
            )}

            {/* KPI Row */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <KpiCard
                icon={<Building2 className="h-5 w-5 text-blue-400" />}
                label="Operational Branches"
                value={`${data.branchStats.operational} / ${data.branchStats.total}`}
                sub={`${data.branchStats.closed} closed · ${data.branchStats.reduced} reduced`}
                color="border-blue-500/30"
                pulse={data.branchStats.closed > 0}
              />
              <KpiCard
                icon={<Users className="h-5 w-5 text-purple-400" />}
                label="Officers Available"
                value={`${data.officerStats.available + data.officerStats.reassigned} / ${data.officerStats.total}`}
                sub={`${data.officerStats.unavailable} unavailable · ${data.officerStats.reassigned} reassigned`}
                color="border-purple-500/30"
              />
              <KpiCard
                icon={<CreditCard className="h-5 w-5 text-red-400" />}
                label="Loan Action Queue"
                value={data.loanStats.immediateAction}
                sub={`${data.loanStats.moratorium} moratorium · ${data.loanStats.restructuring} restructuring`}
                color="border-red-500/30"
                pulse={data.loanStats.immediateAction > 0}
              />
              <KpiCard
                icon={<IndianRupee className="h-5 w-5 text-emerald-400" />}
                label="NPA Risk Prevented"
                value={fmt(data.estimatedNpaPrevented)}
                sub="Estimated portfolio protected"
                color="border-emerald-500/30"
              />
            </div>

            {/* Middle Row: Districts + Branches */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* District Risk */}
              <div className="rounded-2xl border border-gray-800 bg-gray-900/60 p-5">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-semibold text-white flex items-center gap-2">
                    <Activity className="h-4 w-4 text-blue-400" />
                    District Flood Risk (Live ML)
                  </h2>
                  <span className="text-xs text-gray-500 flex items-center gap-1">
                    <Zap className="h-3 w-3 text-yellow-400" /> SVM + VAR Fusion
                  </span>
                </div>
                <div className="divide-y divide-gray-800/50">
                  {data.districtRisks.map(d => (
                    <DistrictRiskRow key={d.district} d={d} />
                  ))}
                </div>
              </div>

              {/* Affected Branches */}
              <div className="rounded-2xl border border-gray-800 bg-gray-900/60 p-5">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-semibold text-white flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-orange-400" />
                    Affected Branches
                  </h2>
                  <button
                    onClick={() => onNavigate('branch-status')}
                    className="text-xs text-blue-400 hover:text-blue-300 transition"
                  >
                    View all →
                  </button>
                </div>
                {data.criticalBranches.length === 0 ? (
                  <div className="flex items-center gap-2 text-emerald-400 py-4">
                    <CheckCircle2 className="h-5 w-5" />
                    <span className="text-sm">All branches fully operational</span>
                  </div>
                ) : (
                  data.criticalBranches.map(b => <MiniBranchCard key={b.id} branch={b} />)
                )}
              </div>
            </div>

            {/* Bottom Row: Priority Customers + KPIs */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Priority Loan Queue */}
              <div className="rounded-2xl border border-gray-800 bg-gray-900/60 p-5">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-semibold text-white flex items-center gap-2">
                    <CreditCard className="h-4 w-4 text-red-400" />
                    Priority Loan Queue (P1 & P2)
                  </h2>
                  <button
                    onClick={() => onNavigate('loan-restructuring')}
                    className="text-xs text-blue-400 hover:text-blue-300 transition"
                  >
                    View full queue →
                  </button>
                </div>
                {data.topPriorityCustomers.length === 0 ? (
                  <div className="flex items-center gap-2 text-emerald-400 py-4">
                    <CheckCircle2 className="h-5 w-5" />
                    <span className="text-sm">No immediate restructuring required</span>
                  </div>
                ) : (
                  data.topPriorityCustomers.map(c => <PriorityCustomerRow key={c.id} c={c} />)
                )}
              </div>

              {/* Business Impact KPIs */}
              <div className="rounded-2xl border border-gray-800 bg-gray-900/60 p-5">
                <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
                  <TrendingDown className="h-4 w-4 text-emerald-400" />
                  AI Impact vs Manual Process
                </h2>
                <div className="space-y-4">
                  {[
                    { label: 'Operational Continuity', value: data.kpis.operationalContinuityPct, unit: '%', color: 'bg-blue-500' },
                    { label: 'Officer Utilization', value: data.kpis.officerUtilizationPct, unit: '%', color: 'bg-purple-500' },
                    { label: 'Customer Coverage', value: Math.min(data.kpis.customerCoveragePct, 100), unit: '%', color: 'bg-emerald-500' },
                    { label: 'Manual Effort Reduction', value: data.kpis.manualEffortReductionPct, unit: '%', color: 'bg-orange-500' },
                  ].map(kpi => (
                    <div key={kpi.label}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-gray-400">{kpi.label}</span>
                        <span className="text-white font-semibold">{kpi.value}{kpi.unit}</span>
                      </div>
                      <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-1000 ${kpi.color}`}
                          style={{ width: `${kpi.value}%` }}
                        />
                      </div>
                    </div>
                  ))}
                  <div className="mt-4 pt-4 border-t border-gray-800 flex items-center gap-2 text-emerald-400">
                    <Clock className="h-4 w-4" />
                    <span className="text-sm">
                      Decision time: <strong>{data.kpis.decisionTimeMinutes} min</strong>
                      <span className="text-gray-500 ml-1">vs 4–6 hrs manually</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Nav Tiles */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                { id: 'branch-status', label: 'Branch Status', icon: <Building2 className="h-5 w-5" />, color: 'from-blue-600/20 to-blue-800/20 border-blue-500/30 text-blue-400' },
                { id: 'officer-management', label: 'Officer Mgmt', icon: <Users className="h-5 w-5" />, color: 'from-purple-600/20 to-purple-800/20 border-purple-500/30 text-purple-400' },
                { id: 'loan-restructuring', label: 'Loan Queue', icon: <CreditCard className="h-5 w-5" />, color: 'from-red-600/20 to-red-800/20 border-red-500/30 text-red-400' },
                { id: 'analytics', label: 'Analytics', icon: <Landmark className="h-5 w-5" />, color: 'from-emerald-600/20 to-emerald-800/20 border-emerald-500/30 text-emerald-400' },
              ].map(tile => (
                <button
                  key={tile.id}
                  onClick={() => onNavigate(tile.id)}
                  className={`flex items-center gap-3 p-4 rounded-xl border bg-gradient-to-br ${tile.color} hover:brightness-110 transition text-left`}
                >
                  <span className={tile.color.split(' ').pop()}>{tile.icon}</span>
                  <span className="text-sm font-medium text-white">{tile.label}</span>
                </button>
              ))}
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
};

export default BankingDashboard;
