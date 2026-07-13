import React, { useEffect, useState, useCallback } from 'react';
import {
  Users, RefreshCw, Search, CheckCircle2, XCircle,
  AlertCircle, ArrowRightLeft, MapPin, Phone, Briefcase,
  Star, ChevronDown, ChevronUp,
} from 'lucide-react';
import { bankingApi } from '../services/api';
import type { FieldOfficer, OfficerAvailability } from '../types';

// ─── Availability Config ────────────────────────────────────────
const AVAIL_CONFIG: Record<OfficerAvailability, { label: string; bg: string; color: string; icon: React.ReactNode }> = {
  AVAILABLE:   { label: 'Available',   bg: 'bg-emerald-500/15 border-emerald-500/30', color: 'text-emerald-400', icon: <CheckCircle2  className="h-4 w-4 text-emerald-400"  /> },
  UNAVAILABLE: { label: 'Unavailable', bg: 'bg-red-500/15 border-red-500/30',         color: 'text-red-400',     icon: <XCircle       className="h-4 w-4 text-red-400"      /> },
  REASSIGNED:  { label: 'Reassigned',  bg: 'bg-blue-500/15 border-blue-500/30',       color: 'text-blue-400',    icon: <ArrowRightLeft className="h-4 w-4 text-blue-400"   /> },
};

const RISK_COLOR: Record<number, string> = { 0: 'text-emerald-400', 1: 'text-yellow-400', 2: 'text-orange-400', 3: 'text-red-400' };
const RISK_LABEL: Record<number, string> = { 0: 'No Risk', 1: 'Low', 2: 'Medium', 3: 'High' };

const SPEC_COLOR: Record<string, string> = {
  'Home Loan':         'bg-blue-900/30 text-blue-400 border-blue-700/40',
  'MSME Loan':         'bg-purple-900/30 text-purple-400 border-purple-700/40',
  'Agriculture Loan':  'bg-green-900/30 text-green-400 border-green-700/40',
  'Personal Loan':     'bg-yellow-900/30 text-yellow-400 border-yellow-700/40',
  'Auto Loan':         'bg-orange-900/30 text-orange-400 border-orange-700/40',
  'General':           'bg-gray-800 text-gray-400 border-gray-700',
};

// ─── Officer Card ──────────────────────────────────────────────
const OfficerCard: React.FC<{ officer: FieldOfficer; onReassign: (o: FieldOfficer) => void }> = ({ officer, onReassign }) => {
  const [expanded, setExpanded] = useState(false);
  const cfg = AVAIL_CONFIG[officer.availability];

  return (
    <div className={`rounded-2xl border bg-gray-900/70 overflow-hidden transition-all ${
      officer.availability === 'UNAVAILABLE' ? 'border-red-500/40 opacity-80' :
      officer.availability === 'REASSIGNED'  ? 'border-blue-500/40' :
      'border-gray-700/60'
    }`}>
      <div className="p-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {/* Avatar */}
            <div className={`h-10 w-10 rounded-full flex items-center justify-center text-sm font-bold border shrink-0 ${cfg.bg} ${cfg.color}`}>
              {officer.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-white text-sm truncate">{officer.name}</p>
              <p className="text-xs text-gray-400 truncate">{officer.role}</p>
            </div>
          </div>
          <span className={`shrink-0 text-xs font-semibold px-2 py-1 rounded-full border flex items-center gap-1 ${cfg.bg} ${cfg.color}`}>
            {cfg.icon}
            {cfg.label}
          </span>
        </div>

        {/* Meta Row */}
        <div className="grid grid-cols-2 gap-2 mt-3 text-xs">
          <div className="flex items-center gap-1.5 text-gray-400">
            <MapPin className="h-3 w-3 shrink-0" />
            <span className="truncate">{officer.district}</span>
          </div>
          <div className="flex items-center gap-1.5 text-gray-400">
            <Briefcase className="h-3 w-3 shrink-0" />
            <span className="truncate">{officer.employeeId}</span>
          </div>
        </div>

        {/* Specialization */}
        <div className="mt-2.5 flex items-center gap-2">
          <Star className="h-3 w-3 text-gray-500 shrink-0" />
          <span className={`text-xs px-2 py-0.5 rounded border ${SPEC_COLOR[officer.specialization] || SPEC_COLOR['General']}`}>
            {officer.specialization}
          </span>
        </div>

        {/* District Risk */}
        <div className="mt-3 flex items-center justify-between">
          <span className="text-xs text-gray-500">District Flood Risk</span>
          <span className={`text-xs font-bold ${RISK_COLOR[officer.districtFloodRisk]}`}>
            {RISK_LABEL[officer.districtFloodRisk]}
          </span>
        </div>

        {/* Reassignment Badge */}
        {officer.availability === 'REASSIGNED' && officer.reassignedTo && (
          <div className="mt-3 rounded-xl bg-blue-900/20 border border-blue-700/30 p-2.5">
            <p className="text-xs text-blue-400 font-medium">
              <ArrowRightLeft className="h-3 w-3 inline mr-1" />
              Reassigned to: <span className="font-bold">{officer.reassignedTo}</span>
            </p>
            {officer.reassignReason && (
              <p className="text-xs text-gray-400 mt-1 leading-relaxed">{officer.reassignReason}</p>
            )}
          </div>
        )}

        {/* Action Row */}
        <div className="mt-3 flex items-center justify-between gap-2">
          <button
            onClick={() => setExpanded(e => !e)}
            className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 transition"
          >
            AI Note {expanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
          </button>
          {officer.availability !== 'UNAVAILABLE' && (
            <button
              onClick={() => onReassign(officer)}
              className="text-xs px-3 py-1.5 rounded-lg bg-blue-600/80 hover:bg-blue-500 text-white font-medium transition"
            >
              Reassign
            </button>
          )}
        </div>
      </div>

      {/* AI Explanation Panel */}
      {expanded && (
        <div className="border-t border-gray-700/60 bg-gray-950/50 p-4">
          <p className="text-xs text-gray-500 font-medium uppercase tracking-wide mb-1.5">AI Assessment</p>
          <p className="text-sm text-gray-300 leading-relaxed">{officer.aiNote}</p>
          <div className="flex items-center gap-2 mt-3 text-xs text-gray-400">
            <Phone className="h-3 w-3" />
            <span>{officer.contact}</span>
          </div>
        </div>
      )}
    </div>
  );
};

// ─── Reassign Modal ────────────────────────────────────────────
const ReassignModal: React.FC<{
  officer: FieldOfficer | null;
  onClose: () => void;
  onConfirm: (officerId: string, branchId: string, reason: string) => void;
}> = ({ officer, onClose, onConfirm }) => {
  const [branchId, setBranchId] = useState('');
  const [reason,   setReason]   = useState('');

  const BRANCH_OPTIONS = [
    { id: 'BR-MH-005', label: 'SBI Thane Main Branch' },
    { id: 'BR-MH-007', label: 'SBI Kalyan Branch' },
    { id: 'BR-MH-008', label: 'SBI Pune Camp Branch' },
    { id: 'BR-MH-009', label: 'SBI Shivajinagar Branch' },
    { id: 'BR-MH-011', label: 'SBI Nashik Main Branch' },
    { id: 'BR-MH-014', label: 'SBI Aurangabad Main Branch' },
  ];

  if (!officer) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="bg-gray-900 border border-gray-700 rounded-2xl w-full max-w-md mx-4 p-6 shadow-2xl">
        <h2 className="text-lg font-bold text-white mb-1">Reassign Officer</h2>
        <p className="text-sm text-gray-400 mb-5">{officer.name} — {officer.employeeId}</p>

        <div className="space-y-4">
          <div>
            <label className="block text-xs text-gray-400 mb-1.5 font-medium">Target Branch</label>
            <select
              value={branchId}
              onChange={e => setBranchId(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
            >
              <option value="">Select branch…</option>
              {BRANCH_OPTIONS.map(b => <option key={b.id} value={b.id}>{b.label}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1.5 font-medium">Reason</label>
            <textarea
              value={reason}
              onChange={e => setReason(e.target.value)}
              rows={3}
              placeholder="Home branch closed due to flood. Reassigned to support overflow operations."
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 resize-none"
            />
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2.5 rounded-xl border border-gray-700 text-sm text-gray-300 hover:bg-gray-800 transition"
          >
            Cancel
          </button>
          <button
            onClick={() => branchId && onConfirm(officer.id, branchId, reason)}
            disabled={!branchId}
            className="flex-1 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Confirm Reassignment
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Main OfficerManagement Page ───────────────────────────────
interface Props { onNavigate: (s: string) => void }

const OfficerManagement: React.FC<Props> = () => {
  const [officers, setOfficers]         = useState<FieldOfficer[]>([]);
  const [stats,    setStats]            = useState<any>(null);
  const [loading,  setLoading]          = useState(true);
  const [search,   setSearch]           = useState('');
  const [filterAvail, setFilterAvail]   = useState<string>('ALL');
  const [filterDistrict, setFilterDistrict] = useState<string>('ALL');
  const [modalOfficer, setModalOfficer] = useState<FieldOfficer | null>(null);
  const [toast, setToast]               = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await bankingApi.getOfficers();
      setOfficers(res.data.officers);
      setStats(res.data.stats);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleReassign = async (officerId: string, branchId: string, reason: string) => {
    try {
      await bankingApi.reassignOfficer({ officerId, targetBranchId: branchId, reason });
      setToast('Officer successfully reassigned!');
      setModalOfficer(null);
      load();
      setTimeout(() => setToast(null), 3000);
    } catch (e) { console.error(e); }
  };

  const districts   = Array.from(new Set(officers.map(o => o.district)));
  const availOptions = ['ALL', 'AVAILABLE', 'UNAVAILABLE', 'REASSIGNED'];

  const filtered = officers.filter(o => {
    const matchSearch   = o.name.toLowerCase().includes(search.toLowerCase()) || o.employeeId.toLowerCase().includes(search.toLowerCase());
    const matchAvail    = filterAvail === 'ALL' || o.availability === filterAvail;
    const matchDistrict = filterDistrict === 'ALL' || o.district === filterDistrict;
    return matchSearch && matchAvail && matchDistrict;
  });

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Toast */}
      {toast && (
        <div className="fixed top-4 right-4 z-50 bg-emerald-600 text-white rounded-xl px-4 py-3 text-sm shadow-lg animate-pulse">
          ✓ {toast}
        </div>
      )}

      {/* Header */}
      <div className="border-b border-gray-800 bg-gray-900/60 backdrop-blur-sm px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Users className="h-6 w-6 text-purple-400" />
            <div>
              <h1 className="text-lg font-bold">Officer Management & Reallocation</h1>
              <p className="text-xs text-gray-400">AI-driven manpower optimization based on flood risk assessment</p>
            </div>
          </div>
          <button onClick={load} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-sm font-medium transition">
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {/* Stats Pills */}
        {stats && (
          <div className="flex gap-3 mt-4 flex-wrap">
            {[
              { label: 'Total',       value: stats.total,        color: 'bg-gray-700' },
              { label: 'Available',   value: stats.available,    color: 'bg-emerald-700/80' },
              { label: 'Unavailable', value: stats.unavailable,  color: 'bg-red-700/80' },
              { label: 'Reassigned',  value: stats.reassigned,   color: 'bg-blue-700/80' },
            ].map(s => (
              <button
                key={s.label}
                onClick={() => setFilterAvail(s.label === 'Total' ? 'ALL' : s.label.toUpperCase())}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold text-white ${s.color} hover:brightness-110 transition`}
              >
                {s.label}: {s.value}
              </button>
            ))}
            {stats && (
              <span className="px-3 py-1.5 rounded-full text-xs font-semibold bg-gray-800 text-gray-300">
                Utilization: {stats.utilizationPct}%
              </span>
            )}
          </div>
        )}
      </div>

      {/* Utilization Bar */}
      {stats && (
        <div className="px-6 py-3 border-b border-gray-800/60">
          <div className="flex items-center gap-3">
            <span className="text-xs text-gray-400 w-28 shrink-0">Officer Utilization</span>
            <div className="flex-1 h-2.5 bg-gray-700 rounded-full overflow-hidden flex gap-px">
              <div className="bg-emerald-500 h-full transition-all duration-1000" style={{ width: `${(stats.available / stats.total) * 100}%` }} />
              <div className="bg-blue-500 h-full transition-all duration-1000"    style={{ width: `${(stats.reassigned / stats.total) * 100}%` }} />
              <div className="bg-red-600 h-full transition-all duration-1000"     style={{ width: `${(stats.unavailable / stats.total) * 100}%` }} />
            </div>
            <span className="text-xs font-bold text-white shrink-0">{stats.utilizationPct}%</span>
          </div>
          <div className="flex gap-4 mt-1.5 text-xs text-gray-500">
            <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-emerald-500 inline-block" /> Available</span>
            <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-blue-500 inline-block" /> Reassigned</span>
            <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-red-600 inline-block" /> Unavailable</span>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="px-6 py-3 border-b border-gray-800/60 flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name or employee ID..."
            className="w-full bg-gray-800 border border-gray-700 rounded-xl pl-9 pr-4 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 transition"
          />
        </div>
        <select
          value={filterDistrict}
          onChange={e => setFilterDistrict(e.target.value)}
          className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-purple-500"
        >
          <option value="ALL">All Districts</option>
          {districts.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
        <select
          value={filterAvail}
          onChange={e => setFilterAvail(e.target.value)}
          className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-purple-500"
        >
          {availOptions.map(a => <option key={a} value={a}>{a === 'ALL' ? 'All Statuses' : a}</option>)}
        </select>
      </div>

      {/* Officer Grid */}
      <div className="p-6">
        {loading ? (
          <div className="flex justify-center items-center h-48">
            <RefreshCw className="h-8 w-8 text-purple-400 animate-spin" />
          </div>
        ) : (
          <>
            <p className="text-xs text-gray-500 mb-4">Showing {filtered.length} of {officers.length} officers</p>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">
              {filtered.map(o => (
                <OfficerCard key={o.id} officer={o} onReassign={setModalOfficer} />
              ))}
            </div>
            {filtered.length === 0 && (
              <div className="text-center py-20 text-gray-500">
                <Users className="h-12 w-12 mx-auto mb-3 opacity-30" />
                <p>No officers match the current filter.</p>
              </div>
            )}
          </>
        )}
      </div>

      {/* Reassign Modal */}
      <ReassignModal
        officer={modalOfficer}
        onClose={() => setModalOfficer(null)}
        onConfirm={handleReassign}
      />
    </div>
  );
};

export default OfficerManagement;
