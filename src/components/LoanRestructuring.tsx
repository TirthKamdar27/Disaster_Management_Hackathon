import React, { useEffect, useState, useCallback, useMemo } from 'react';
import {
  CreditCard, RefreshCw, Search, ChevronDown, ChevronUp,
  AlertTriangle, Info, IndianRupee, Clock, MapPin,
  CheckCircle2, Shield, FileText, TrendingDown,
} from 'lucide-react';
import { bankingApi } from '../services/api';
import type { LoanCustomer, RestructuringCategory } from '../types';

// ─── Recommendation Config ──────────────────────────────────────
type RecKey = RestructuringCategory;

const REC_CONFIG: Record<RecKey, { label: string; shortLabel: string; bg: string; color: string; icon: React.ReactNode; priority: number }> = {
  IMMEDIATE_MORATORIUM:    { label: 'Immediate Moratorium',    shortLabel: 'Moratorium',    bg: 'bg-red-500/15 border-red-500/40',     color: 'text-red-400',     icon: <AlertTriangle  className="h-3.5 w-3.5" />, priority: 1 },
  EMERGENCY_RESTRUCTURING: { label: 'Emergency Restructuring', shortLabel: 'Restructuring', bg: 'bg-orange-500/15 border-orange-500/40',color: 'text-orange-400', icon: <TrendingDown    className="h-3.5 w-3.5" />, priority: 2 },
  DEFERRED_PAYMENT:        { label: 'Deferred Payment',        shortLabel: 'Deferred',      bg: 'bg-yellow-500/15 border-yellow-500/40',color: 'text-yellow-300', icon: <Clock           className="h-3.5 w-3.5" />, priority: 3 },
  DIGITAL_ASSISTANCE:      { label: 'Digital Assistance',      shortLabel: 'Digital',       bg: 'bg-blue-500/15 border-blue-500/40',   color: 'text-blue-400',   icon: <Shield          className="h-3.5 w-3.5" />, priority: 4 },
  NORMAL_REPAYMENT:        { label: 'Normal Repayment',        shortLabel: 'Normal',        bg: 'bg-emerald-500/15 border-emerald-500/40',color: 'text-emerald-400',icon: <CheckCircle2  className="h-3.5 w-3.5" />, priority: 5 },
};

const LOAN_LABEL: Record<string, string> = {
  HOME_LOAN: 'Home Loan', MSME_LOAN: 'MSME Loan', AGRICULTURE_LOAN: 'Agriculture Loan',
  PERSONAL_LOAN: 'Personal Loan', AUTO_LOAN: 'Auto Loan',
};

const PRIORITY_COLORS: Record<number, string> = {
  1: 'bg-red-600 text-white', 2: 'bg-orange-500 text-white',
  3: 'bg-yellow-500 text-gray-900', 4: 'bg-blue-600 text-white', 5: 'bg-gray-700 text-gray-300',
};

function fmt(n: number) {
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(2)}Cr`;
  if (n >= 100000)   return `₹${(n / 100000).toFixed(2)}L`;
  return `₹${n.toLocaleString('en-IN')}`;
}

// ─── Customer Row ──────────────────────────────────────────────
const CustomerRow: React.FC<{ customer: LoanCustomer }> = ({ customer }) => {
  const [expanded, setExpanded] = useState(false);
  const rec   = customer.recommendation as RecKey;
  const cfg   = rec ? REC_CONFIG[rec] : null;

  return (
    <>
      <tr
        className={`border-b border-gray-800/60 transition hover:bg-gray-800/30 cursor-pointer ${
          customer.priority === 1 ? 'bg-red-950/10' :
          customer.priority === 2 ? 'bg-orange-950/10' : ''
        }`}
        onClick={() => setExpanded(e => !e)}
      >
        {/* Priority */}
        <td className="px-4 py-3 text-center">
          <span className={`inline-flex items-center justify-center h-6 w-6 rounded-full text-xs font-bold ${PRIORITY_COLORS[customer.priority]}`}>
            {customer.priority}
          </span>
        </td>
        {/* Name + Account */}
        <td className="px-4 py-3">
          <p className="text-sm font-medium text-white">{customer.name}</p>
          <p className="text-xs text-gray-500">{customer.accountNumber}</p>
        </td>
        {/* District */}
        <td className="px-4 py-3">
          <span className="text-xs text-gray-300 flex items-center gap-1">
            <MapPin className="h-3 w-3 text-gray-500" />
            {customer.district}
          </span>
        </td>
        {/* Loan Type */}
        <td className="px-4 py-3">
          <span className="text-xs text-gray-300">{LOAN_LABEL[customer.loanType]}</span>
        </td>
        {/* Outstanding */}
        <td className="px-4 py-3 text-right">
          <p className="text-sm font-semibold text-white">{fmt(customer.outstandingBalance)}</p>
          <p className="text-xs text-gray-500">EMI: {fmt(customer.emiAmount)}/mo</p>
        </td>
        {/* Due */}
        <td className="px-4 py-3 text-center">
          <span className={`text-xs font-medium ${customer.daysToDue <= 7 ? 'text-red-400' : customer.daysToDue <= 15 ? 'text-orange-400' : 'text-gray-300'}`}>
            {customer.daysToDue}d
          </span>
        </td>
        {/* Recommendation */}
        <td className="px-4 py-3">
          {cfg && (
            <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-lg border ${cfg.bg} ${cfg.color}`}>
              {cfg.icon}
              {cfg.shortLabel}
            </span>
          )}
        </td>
        {/* Confidence */}
        <td className="px-4 py-3 text-center">
          <span className="text-xs text-gray-400">
            {customer.aiExplanation ? `${Math.round(customer.aiExplanation.confidenceScore * 100)}%` : '—'}
          </span>
        </td>
        {/* Expand */}
        <td className="px-4 py-3 text-center">
          {expanded ? <ChevronUp className="h-4 w-4 text-gray-400" /> : <ChevronDown className="h-4 w-4 text-gray-400" />}
        </td>
      </tr>

      {/* Expanded AI Explanation */}
      {expanded && customer.aiExplanation && (
        <tr className="bg-gray-950/60 border-b border-gray-700/60">
          <td colSpan={9} className="px-6 py-5">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Recommendation Box */}
              {cfg && (
                <div className={`rounded-xl border p-4 col-span-full md:col-span-1 ${cfg.bg}`}>
                  <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-2">AI Recommendation</p>
                  <p className={`text-sm font-bold ${cfg.color}`}>{cfg.label}</p>
                  <p className="text-xs text-gray-300 mt-2 leading-relaxed">{customer.aiExplanation.recommendedAction}</p>
                  {customer.aiExplanation.regulatoryBasis && (
                    <p className="text-xs text-gray-500 mt-2 italic border-t border-gray-700/50 pt-2">
                      <FileText className="h-3 w-3 inline mr-1" />
                      {customer.aiExplanation.regulatoryBasis}
                    </p>
                  )}
                </div>
              )}

              {/* Reason + Impact */}
              <div className="space-y-3">
                <div>
                  <p className="text-xs text-gray-500 font-medium mb-1">Reason</p>
                  <p className="text-xs text-gray-300 leading-relaxed">{customer.aiExplanation.reason}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-medium mb-1">Business Impact</p>
                  <p className="text-xs text-gray-300 leading-relaxed">{customer.aiExplanation.businessImpact}</p>
                </div>
              </div>

              {/* Outcome + Rules */}
              <div className="space-y-3">
                <div>
                  <p className="text-xs text-gray-500 font-medium mb-1">Expected Outcome</p>
                  <p className="text-xs text-gray-300 leading-relaxed">{customer.aiExplanation.expectedOutcome}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 font-medium mb-1">Rules Applied</p>
                  <div className="flex flex-wrap gap-1">
                    {customer.aiExplanation.rulesApplied.map(r => (
                      <span key={r} className="text-xs bg-blue-900/30 border border-blue-700/40 text-blue-400 rounded px-1.5 py-0.5">
                        {r}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-gray-700/50">
                  <span className="text-xs text-gray-500">AI Confidence</span>
                  <div className="flex items-center gap-2">
                    <div className="w-20 h-1.5 bg-gray-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-500 rounded-full"
                        style={{ width: `${customer.aiExplanation.confidenceScore * 100}%` }}
                      />
                    </div>
                    <span className="text-xs font-bold text-white">
                      {Math.round(customer.aiExplanation.confidenceScore * 100)}%
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
};

// ─── Stats Bar ─────────────────────────────────────────────────
const StatsBar: React.FC<{ stats: any }> = ({ stats }) => (
  <div className="grid grid-cols-2 md:grid-cols-5 gap-3 px-6 py-4 border-b border-gray-800">
    {[
      { label: 'Moratorium',    value: stats.moratorium,    color: 'text-red-400',     filter: 'IMMEDIATE_MORATORIUM'    },
      { label: 'Restructuring', value: stats.restructuring, color: 'text-orange-400',  filter: 'EMERGENCY_RESTRUCTURING' },
      { label: 'Deferred',      value: stats.deferred,      color: 'text-yellow-300',  filter: 'DEFERRED_PAYMENT'        },
      { label: 'Digital',       value: stats.digital,       color: 'text-blue-400',    filter: 'DIGITAL_ASSISTANCE'      },
      { label: 'Normal',        value: stats.normal,        color: 'text-emerald-400', filter: 'NORMAL_REPAYMENT'        },
    ].map(s => (
      <div key={s.label} className="text-center">
        <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
        <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
      </div>
    ))}
  </div>
);

// ─── Main LoanRestructuring Page ───────────────────────────────
interface Props { onNavigate: (s: string) => void }

const LoanRestructuring: React.FC<Props> = () => {
  const [customers,   setCustomers]   = useState<LoanCustomer[]>([]);
  const [stats,       setStats]       = useState<any>(null);
  const [loading,     setLoading]     = useState(true);
  const [search,      setSearch]      = useState('');
  const [filterRec,   setFilterRec]   = useState<string>('ALL');
  const [filterDist,  setFilterDist]  = useState<string>('ALL');
  const [filterLoan,  setFilterLoan]  = useState<string>('ALL');
  const [page,        setPage]        = useState(1);
  const limit = 30;

  const load = useCallback(async (p = 1) => {
    setLoading(true);
    try {
      const params: Record<string,string> = { page: String(p), limit: String(limit) };
      if (filterRec  !== 'ALL') params.recommendation = filterRec;
      if (filterDist !== 'ALL') params.district        = filterDist;
      if (filterLoan !== 'ALL') params.loanType        = filterLoan;
      const res = await bankingApi.getCustomers(params);
      setCustomers(res.data.customers);
      setStats(res.data.stats);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [filterRec, filterDist, filterLoan]);

  useEffect(() => { setPage(1); load(1); }, [filterRec, filterDist, filterLoan]);

  const districts  = ['ALL', 'Mumbai', 'Thane', 'Pune', 'Nashik', 'Aurangabad'];
  const loanTypes  = ['ALL', 'HOME_LOAN', 'MSME_LOAN', 'AGRICULTURE_LOAN', 'PERSONAL_LOAN', 'AUTO_LOAN'];
  const recFilters = ['ALL', 'IMMEDIATE_MORATORIUM', 'EMERGENCY_RESTRUCTURING', 'DEFERRED_PAYMENT', 'DIGITAL_ASSISTANCE', 'NORMAL_REPAYMENT'];

  const displayed = useMemo(() =>
    customers.filter(c =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.accountNumber.includes(search)
    ), [customers, search]);

  const totalExposure = stats ? stats.totalExposure : 0;

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col">
      {/* Header */}
      <div className="border-b border-gray-800 bg-gray-900/60 backdrop-blur-sm px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <CreditCard className="h-6 w-6 text-red-400" />
            <div>
              <h1 className="text-lg font-bold">Loan Restructuring Priority Queue</h1>
              <p className="text-xs text-gray-400">AI-powered recommendations based on ML flood risk. Click any row to expand AI explanation.</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {stats && (
              <div className="text-right hidden md:block">
                <p className="text-xs text-gray-500">Total Exposure</p>
                <p className="text-sm font-bold text-white">{fmt(totalExposure)}</p>
              </div>
            )}
            <button onClick={() => load(page)} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-sm font-medium transition">
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Stats Bar */}
      {stats && <StatsBar stats={stats} />}

      {/* Filters */}
      <div className="px-6 py-3 border-b border-gray-800/60 flex gap-3 flex-wrap bg-gray-900/30">
        <div className="relative flex-1 min-w-52">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search name or account number..."
            className="w-full bg-gray-800 border border-gray-700 rounded-xl pl-9 pr-4 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-red-500 transition"
          />
        </div>
        <select value={filterRec}  onChange={e => setFilterRec(e.target.value)}
          className="bg-gray-800 border border-gray-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-red-500">
          {recFilters.map(r => <option key={r} value={r}>{r === 'ALL' ? 'All Recommendations' : REC_CONFIG[r as RecKey]?.shortLabel || r}</option>)}
        </select>
        <select value={filterDist} onChange={e => setFilterDist(e.target.value)}
          className="bg-gray-800 border border-gray-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-red-500">
          {districts.map(d => <option key={d} value={d}>{d === 'ALL' ? 'All Districts' : d}</option>)}
        </select>
        <select value={filterLoan} onChange={e => setFilterLoan(e.target.value)}
          className="bg-gray-800 border border-gray-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-red-500">
          {loanTypes.map(l => <option key={l} value={l}>{l === 'ALL' ? 'All Loan Types' : LOAN_LABEL[l] || l}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto">
        {loading ? (
          <div className="flex justify-center items-center h-48">
            <RefreshCw className="h-8 w-8 text-red-400 animate-spin" />
          </div>
        ) : (
          <table className="w-full min-w-[900px] text-sm">
            <thead className="sticky top-0 bg-gray-900/95 backdrop-blur-sm border-b border-gray-700">
              <tr>
                {['Priority', 'Customer', 'District', 'Loan Type', 'Outstanding', 'Due In', 'Action', 'Confidence', ''].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {displayed.map(c => <CustomerRow key={c.id} customer={c} />)}
            </tbody>
          </table>
        )}

        {!loading && displayed.length === 0 && (
          <div className="text-center py-20 text-gray-500">
            <CreditCard className="h-12 w-12 mx-auto mb-3 opacity-30" />
            <p>No customers match the current filters.</p>
          </div>
        )}
      </div>

      {/* Pagination */}
      {stats && (
        <div className="border-t border-gray-800 px-6 py-3 flex items-center justify-between bg-gray-900/60">
          <span className="text-xs text-gray-500">
            Showing {displayed.length} of {stats.total} customers · {stats.immediateAction} require immediate action
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => { const p = Math.max(1, page - 1); setPage(p); load(p); }}
              disabled={page === 1}
              className="px-3 py-1.5 rounded-lg bg-gray-800 text-sm text-gray-300 hover:bg-gray-700 disabled:opacity-40 transition"
            >
              ← Prev
            </button>
            <span className="text-xs text-gray-400">Page {page}</span>
            <button
              onClick={() => { const p = page + 1; setPage(p); load(p); }}
              disabled={displayed.length < limit}
              className="px-3 py-1.5 rounded-lg bg-gray-800 text-sm text-gray-300 hover:bg-gray-700 disabled:opacity-40 transition"
            >
              Next →
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default LoanRestructuring;
