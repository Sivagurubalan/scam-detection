/**
 * ScamShield AI — Security Dashboard & Scan Analytics
 */

import React, { useState } from 'react';
import {
  LayoutDashboard,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Search,
  Trash2,
  Download,
  Filter,
  ArrowRight,
  Clock,
  Globe,
  Mail,
  MessageSquare,
  Briefcase,
  ShoppingBag,
  Camera,
  Layers,
} from 'lucide-react';
import { HistoryEntry, RiskSeverity, AnalysisResult } from '../types';

interface DashboardPageProps {
  history: HistoryEntry[];
  onSelectReport: (result: AnalysisResult) => void;
  onClearHistory: () => void;
  onShowToast: (msg: string, type?: 'success' | 'info' | 'error' | 'warn') => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  history,
  onSelectReport,
  onClearHistory,
  onShowToast,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<'all' | RiskSeverity>('all');
  const [confirmClear, setConfirmClear] = useState(false);

  // Stats
  const total = history.length;
  const criticalAndHigh = history.filter(h => h.score > 60).length;
  const suspiciousAndCaution = history.filter(h => h.score > 20 && h.score <= 60).length;
  const safe = history.filter(h => h.score <= 20).length;
  const avgScore = total > 0 ? Math.round(history.reduce((acc, h) => acc + h.score, 0) / total) : 0;

  const filteredHistory = history.filter(item => {
    const matchesSearch = item.inputPreview.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.type.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (selectedFilter === 'all') return matchesSearch;
    if (selectedFilter === 'critical') return matchesSearch && item.score > 80;
    if (selectedFilter === 'high') return matchesSearch && item.score > 60 && item.score <= 80;
    if (selectedFilter === 'suspicious') return matchesSearch && item.score > 40 && item.score <= 60;
    if (selectedFilter === 'caution') return matchesSearch && item.score > 20 && item.score <= 40;
    if (selectedFilter === 'low') return matchesSearch && item.score <= 20;
    return matchesSearch;
  });

  const handleExportCsv = () => {
    if (history.length === 0) {
      onShowToast('No history records to export', 'warn');
      return;
    }

    const headers = ['ID', 'Date', 'Type', 'RiskScore', 'RiskLevel', 'Preview'];
    const rows = history.map(h => [
      h.id,
      new Date(h.timestamp).toISOString(),
      h.type,
      h.score,
      h.riskLevel,
      `"${h.inputPreview.replace(/"/g, '""')}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `scamshield-history-${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    onShowToast('Exported scan history to CSV', 'success');
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'url': return <Globe className="w-4 h-4 text-[#C5A059]" />;
      case 'email': return <Mail className="w-4 h-4 text-[#E5C378]" />;
      case 'sms': return <MessageSquare className="w-4 h-4 text-amber-400" />;
      case 'job': return <Briefcase className="w-4 h-4 text-[#D4AF37]" />;
      case 'product': return <ShoppingBag className="w-4 h-4 text-rose-400" />;
      case 'screenshot': return <Camera className="w-4 h-4 text-emerald-400" />;
      default: return <Layers className="w-4 h-4 text-[#A09890]" />;
    }
  };

  const timeAgo = (timestamp: number) => {
    const diffMs = Date.now() - timestamp;
    const mins = Math.floor(diffMs / (1000 * 60));
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  return (
    <div className="min-h-[calc(100vh-64px)] pb-24 pt-8 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-8 animate-in fade-in duration-300">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C5A059]/10 border border-[#C5A059]/30 text-[#E5C378] text-xs font-semibold uppercase tracking-wider mb-2">
            <LayoutDashboard className="w-3.5 h-3.5" />
            Security Intelligence
          </div>
          <h1 className="font-heading text-2xl sm:text-4xl font-extrabold text-[#F3EFEA]">
            Security & Threat Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-[#A09890]">
            Real-time audit log of all inspected URLs, messages, job postings, and media attachments.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCsv}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-[#E0D8D0] border border-white/[0.08] text-xs font-medium transition-all hover:border-[#C5A059]/30"
          >
            <Download className="w-3.5 h-3.5 text-[#C5A059]" />
            <span>Export CSV</span>
          </button>
          {confirmClear ? (
            <div className="flex items-center gap-1.5 p-1 rounded-xl bg-red-950/70 border border-red-500/40">
              <span className="text-[11px] text-red-200 px-2 font-medium">Clear all?</span>
              <button
                onClick={() => {
                  onClearHistory();
                  setConfirmClear(false);
                }}
                className="px-2.5 py-1 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold transition-colors"
              >
                Yes
              </button>
              <button
                onClick={() => setConfirmClear(false)}
                className="px-2 py-1 rounded-lg bg-white/10 text-[#E0D8D0] text-xs transition-colors"
              >
                No
              </button>
            </div>
          ) : (
            <button
              onClick={() => setConfirmClear(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-300 border border-red-500/20 text-xs font-medium transition-all"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear History</span>
            </button>
          )}
        </div>
      </div>

      {/* Metrics Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-[#0A0A0A]/95 border border-white/[0.08] backdrop-blur-xl space-y-1 shadow-xl">
          <div className="flex items-center justify-between text-[#A09890] text-xs font-medium">
            <span>Total Inspected</span>
            <Layers className="w-4 h-4 text-[#C5A059]" />
          </div>
          <p className="font-heading text-3xl font-black text-[#F3EFEA]">{total}</p>
          <span className="text-[11px] text-[#A09890]">Payload checks recorded</span>
        </div>

        <div className="p-5 rounded-2xl bg-[#0A0A0A]/95 border border-red-500/20 backdrop-blur-xl space-y-1 shadow-xl">
          <div className="flex items-center justify-between text-red-400 text-xs font-medium">
            <span>Critical / High Risk</span>
            <ShieldAlert className="w-4 h-4 text-red-400" />
          </div>
          <p className="font-heading text-3xl font-black text-red-400">{criticalAndHigh}</p>
          <span className="text-[11px] text-red-400/70">Severe phishing & scams</span>
        </div>

        <div className="p-5 rounded-2xl bg-[#0A0A0A]/95 border border-amber-500/20 backdrop-blur-xl space-y-1 shadow-xl">
          <div className="flex items-center justify-between text-amber-400 text-xs font-medium">
            <span>Suspicious / Caution</span>
            <AlertTriangle className="w-4 h-4 text-amber-400" />
          </div>
          <p className="font-heading text-3xl font-black text-amber-400">{suspiciousAndCaution}</p>
          <span className="text-[11px] text-amber-400/70">Elevated caution needed</span>
        </div>

        <div className="p-5 rounded-2xl bg-[#0A0A0A]/95 border border-emerald-500/20 backdrop-blur-xl space-y-1 shadow-xl">
          <div className="flex items-center justify-between text-emerald-400 text-xs font-medium">
            <span>Safe / Low Risk</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="font-heading text-3xl font-black text-emerald-400">{safe}</p>
          <span className="text-[11px] text-emerald-400/70">Authentic & verified</span>
        </div>
      </div>

      {/* History Log Section */}
      <div className="rounded-2xl bg-[#0A0A0A]/95 border border-white/[0.08] p-5 sm:p-6 backdrop-blur-xl space-y-5 shadow-xl">
        
        {/* Search & Filter Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#A09890] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search historical scans by keyword or type..."
              className="w-full pl-10 pr-4 py-2 bg-[#050505] border border-white/[0.08] rounded-xl text-xs sm:text-sm text-[#E0D8D0] placeholder:text-[#6E665E] focus:outline-none focus:border-[#C5A059]/50"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
            <span className="text-xs text-[#A09890] flex items-center gap-1 shrink-0 mr-1">
              <Filter className="w-3.5 h-3.5" />
            </span>
            {[
              { id: 'all', label: 'All' },
              { id: 'critical', label: 'Critical' },
              { id: 'high', label: 'High' },
              { id: 'suspicious', label: 'Suspicious' },
              { id: 'low', label: 'Safe' },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setSelectedFilter(f.id as any)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all shrink-0 ${
                  selectedFilter === f.id
                    ? 'bg-[#C5A059]/20 text-[#E5C378] border border-[#C5A059]/40'
                    : 'text-[#A09890] hover:text-[#E0D8D0] hover:bg-white/[0.03]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* History Item Cards */}
        {filteredHistory.length === 0 ? (
          <div className="text-center py-16 text-[#A09890] space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-white/[0.04] flex items-center justify-center mx-auto text-[#7E7770]">
              <Search className="w-6 h-6" />
            </div>
            <p className="text-sm font-medium">No analysis records matching filter criteria.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredHistory.map((item) => {
              let scoreColor = 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10';
              if (item.score > 60) scoreColor = 'text-red-400 border-red-500/30 bg-red-500/10';
              else if (item.score > 40) scoreColor = 'text-amber-400 border-amber-500/30 bg-amber-500/10';
              else if (item.score > 20) scoreColor = 'text-yellow-400 border-yellow-500/30 bg-yellow-500/10';

              return (
                <div
                  key={item.id}
                  onClick={() => onSelectReport(item.result)}
                  className="group p-4 rounded-xl bg-[#050505] hover:bg-[#0E0E0E] border border-white/[0.06] hover:border-[#C5A059]/30 transition-all cursor-pointer flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/[0.06] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                      {getTypeIcon(item.type)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-semibold text-[#E0D8D0] truncate group-hover:text-[#E5C378] transition-colors">
                        {item.inputPreview}
                      </p>
                      <div className="flex items-center gap-3 text-[11px] text-[#A09890] mt-0.5">
                        <span className="capitalize font-mono">{item.type}</span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-[#A09890]" />
                          {timeAgo(item.timestamp)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className={`px-3 py-1 rounded-full text-xs font-mono font-bold border ${scoreColor}`}>
                      {item.score}/100
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#A09890] group-hover:text-[#C5A059] group-hover:translate-x-1 transition-all hidden sm:block" />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
};
