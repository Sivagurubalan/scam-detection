import React, { useState, useEffect } from 'react';
import {
  Search,
  Globe,
  ExternalLink,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Building2,
  PhoneCall,
  FileWarning,
  Sparkles,
  RefreshCw,
  Info,
  CheckCircle2,
} from 'lucide-react';
import { EntityGroundingVerification, GroundingSource } from '../types';

interface EntityVerificationCardProps {
  initialEntity?: string;
  claimedContact?: string;
  contextSnippet?: string;
  initialReport?: EntityGroundingVerification | null;
  onVerifyComplete?: (report: EntityGroundingVerification) => void;
  className?: string;
}

export const EntityVerificationCard: React.FC<EntityVerificationCardProps> = ({
  initialEntity = '',
  claimedContact = '',
  contextSnippet = '',
  initialReport = null,
  onVerifyComplete,
  className = '',
}) => {
  const [query, setQuery] = useState(initialEntity || '');
  const [claimedInfo, setClaimedInfo] = useState(claimedContact || '');
  const [report, setReport] = useState<EntityGroundingVerification | null>(initialReport);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Auto-run verification on mount if initialEntity is provided and no report is passed
  useEffect(() => {
    if (initialEntity && !initialReport && !report && !isLoading) {
      runGoogleSearchVerification(initialEntity, claimedContact);
    }
  }, [initialEntity]);

  const runGoogleSearchVerification = async (targetEntity: string, targetContact?: string) => {
    const trimmed = (targetEntity || query).trim();
    if (!trimmed) return;

    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/verify-entity-grounding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: trimmed,
          entityName: trimmed,
          claimedDomainOrContact: targetContact || claimedInfo,
          fullContext: contextSnippet,
        }),
      });

      if (!res.ok) {
        throw new Error(`Verification service returned HTTP ${res.status}`);
      }

      const data = await res.json();
      const verifiedReport: EntityGroundingVerification = {
        query: data.query || trimmed,
        entityName: data.entityName || trimmed,
        claimedDomainOrContact: targetContact || claimedInfo,
        verificationStatus: data.verificationStatus || 'unregistered_suspicious',
        summary: data.summary || 'No summary available.',
        officialDomain: data.officialDomain,
        officialContacts: data.officialContacts || [],
        regulatorAlerts: data.regulatorAlerts || [],
        riskAssessment: data.riskAssessment || '',
        sources: data.sources || [],
        modelUsed: data.modelUsed || 'Google Search Grounding',
        timestamp: data.timestamp || Date.now(),
      };

      setReport(verifiedReport);
      if (onVerifyComplete) {
        onVerifyComplete(verifiedReport);
      }
    } catch (err: any) {
      console.error('Google search grounding error:', err);
      setError(err?.message || 'Failed to complete Google Search entity verification');
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusBadge = (status: EntityGroundingVerification['verificationStatus']) => {
    switch (status) {
      case 'verified_legitimate':
        return {
          icon: ShieldCheck,
          text: 'Verified Legitimate Organization',
          color: 'text-emerald-400',
          bg: 'bg-emerald-500/10 border-emerald-500/30',
        };
      case 'impersonation_risk':
        return {
          icon: AlertTriangle,
          text: 'High Impersonation Risk',
          color: 'text-amber-400',
          bg: 'bg-amber-500/10 border-amber-500/30',
        };
      case 'known_scam_alert':
        return {
          icon: ShieldAlert,
          text: 'Known Scam / Police Warning',
          color: 'text-red-400',
          bg: 'bg-red-500/15 border-red-500/30',
        };
      case 'unregistered_suspicious':
        return {
          icon: FileWarning,
          text: 'Unregistered / Unverified Entity',
          color: 'text-orange-400',
          bg: 'bg-orange-500/10 border-orange-500/30',
        };
      default:
        return {
          icon: Info,
          text: 'Inconclusive / Limited Data',
          color: 'text-[#94A3B8]',
          bg: 'bg-white/5 border-white/10',
        };
    }
  };

  const quickPresets = [
    { label: 'FedEx Courier', query: 'FedEx Customs Parcel', contact: 'customs-clearance-dept@gmail.com' },
    { label: 'Cyber Police', query: 'Cyber Crime Police Digital Arrest', contact: 'Skype Video Hearing' },
    { label: 'Tax Dept', query: 'Income Tax Department Refund', contact: 'refund-approval-claim.com' },
    { label: 'Bank KYC', query: 'State Bank KYC Verification', contact: 'http://sbi-kyc-update.apk' },
  ];

  return (
    <div
      id="google-search-entity-verification-card"
      className={`rounded-2xl bg-[#070B14]/95 border border-[#3B82F6]/30 p-5 sm:p-6 space-y-4 shadow-xl text-left ${className}`}
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/[0.08]">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-[#3B82F6]/15 border border-[#3B82F6]/30 text-[#93C5FD]">
            <Globe className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-sans text-base font-bold text-[#F1F5F9]">
                Google Search Grounding & Entity Verification
              </h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#3B82F6]/15 text-[#93C5FD] border border-[#3B82F6]/30">
                gemini-3.5-flash
              </span>
            </div>
            <p className="text-xs text-[#94A3B8] mt-0.5">
              Live web verification to uncover official domains, fake impersonations, and regulatory fraud warnings.
            </p>
          </div>
        </div>

        {report && (
          <button
            onClick={() => runGoogleSearchVerification(query, claimedInfo)}
            disabled={isLoading}
            className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-mono text-[#CBD5E1] border border-white/10 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Re-Verify</span>
          </button>
        )}
      </div>

      {/* Interactive Search Input */}
      <div className="space-y-2">
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && runGoogleSearchVerification(query, claimedInfo)}
              placeholder="Enter company, agency, bank, or claimed organization name..."
              className="w-full pl-10 pr-3.5 py-2 rounded-xl bg-[#04060A] border border-white/10 text-sm text-[#F1F5F9] placeholder-[#64748B] focus:outline-none focus:border-[#3B82F6] transition-colors"
            />
          </div>

          <button
            onClick={() => runGoogleSearchVerification(query, claimedInfo)}
            disabled={isLoading || !query.trim()}
            className="px-4 py-2 rounded-xl bg-[#3B82F6] hover:bg-[#D4B069] text-white font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md shrink-0"
          >
            {isLoading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Searching Web...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Search Google Grounding</span>
              </>
            )}
          </button>
        </div>

        {/* Quick presets */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-[11px] font-mono text-[#64748B] mr-1">Quick check:</span>
          {quickPresets.map((preset, i) => (
            <button
              key={i}
              onClick={() => {
                setQuery(preset.query);
                setClaimedInfo(preset.contact);
                runGoogleSearchVerification(preset.query, preset.contact);
              }}
              className="px-2.5 py-1 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-[11px] font-mono text-[#C0B8B0] hover:text-[#F1F5F9] transition-colors"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-300 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Loading state skeleton */}
      {isLoading && (
        <div className="p-5 rounded-xl bg-[#04060A] border border-white/[0.06] space-y-3 animate-pulse">
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 rounded-full bg-white/10" />
            <div className="h-4 w-48 bg-white/10 rounded" />
          </div>
          <div className="h-3 w-full bg-white/5 rounded" />
          <div className="h-3 w-3/4 bg-white/5 rounded" />
          <div className="pt-2 flex gap-2">
            <div className="h-6 w-28 bg-white/10 rounded-full" />
            <div className="h-6 w-36 bg-white/10 rounded-full" />
          </div>
        </div>
      )}

      {/* Grounding Report Results */}
      {!isLoading && report && (
        <div className="space-y-4 pt-1">
          {/* Status Banner */}
          {(() => {
            const badge = getStatusBadge(report.verificationStatus);
            const Icon = badge.icon;
            return (
              <div className={`p-4 rounded-xl border ${badge.bg} flex flex-col sm:flex-row sm:items-center justify-between gap-3`}>
                <div className="flex items-start sm:items-center gap-3">
                  <div className={`p-2 rounded-lg bg-black/40 ${badge.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <span className={`text-xs font-mono font-bold uppercase tracking-wider ${badge.color}`}>
                      {badge.text}
                    </span>
                    <h4 className="font-sans text-sm font-bold text-[#F1F5F9] mt-0.5">
                      Entity: {report.entityName}
                    </h4>
                  </div>
                </div>

                <div className="shrink-0">
                  <span className="text-[11px] font-mono text-[#94A3B8] bg-black/30 px-2.5 py-1 rounded-md border border-white/5">
                    {report.modelUsed || 'Google Search Grounding'}
                  </span>
                </div>
              </div>
            );
          })()}

          {/* Executive Summary */}
          <div className="p-3.5 rounded-xl bg-[#04060A] border border-white/[0.06] space-y-2">
            <h5 className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#94A3B8]">
              Google Search Verification Summary
            </h5>
            <p className="text-xs text-[#CBD5E1] leading-relaxed">
              {report.summary}
            </p>
          </div>

          {/* Detail Columns: Official Contacts vs Alerts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* Official Credentials */}
            <div className="p-3.5 rounded-xl bg-[#04060A] border border-white/[0.06] space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
                <Building2 className="w-4 h-4" />
                <span>Verified Official Channels</span>
              </div>

              <div className="space-y-1.5 text-xs text-[#C0B8B0]">
                {report.officialDomain ? (
                  <div className="flex items-center justify-between gap-2 p-2 rounded-lg bg-emerald-500/[0.07] border border-emerald-500/20">
                    <span className="text-[11px] text-[#94A3B8]">Official Domain:</span>
                    <a
                      href={report.officialDomain.startsWith('http') ? report.officialDomain : `https://${report.officialDomain}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono text-emerald-300 hover:underline inline-flex items-center gap-1 font-bold truncate max-w-[200px]"
                    >
                      <span>{report.officialDomain.replace(/^https?:\/\//, '')}</span>
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                  </div>
                ) : (
                  <p className="text-xs text-[#64748B] italic">No verified official domain found.</p>
                )}

                {report.officialContacts && report.officialContacts.length > 0 && (
                  <div className="space-y-1 pt-1">
                    <span className="text-[11px] text-[#94A3B8] block">Official Helplines / Contacts:</span>
                    {report.officialContacts.map((c, i) => (
                      <div key={i} className="flex items-center gap-2 text-xs text-[#E2E8F0] font-mono pl-1">
                        <PhoneCall className="w-3 h-3 text-[#3B82F6] shrink-0" />
                        <span>{c}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Regulatory Warnings & Scam Alerts */}
            <div className="p-3.5 rounded-xl bg-[#04060A] border border-white/[0.06] space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                <AlertTriangle className="w-4 h-4" />
                <span>Regulatory & Scam Advisories</span>
              </div>

              {report.regulatorAlerts && report.regulatorAlerts.length > 0 ? (
                <div className="space-y-1.5">
                  {report.regulatorAlerts.map((alert, i) => (
                    <div key={i} className="p-2 rounded-lg bg-amber-500/[0.08] border border-amber-500/20 text-xs text-amber-200 leading-snug flex items-start gap-2">
                      <FileWarning className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                      <span>{alert}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#64748B] italic">No active regulatory warnings registered for this exact query.</p>
              )}
            </div>
          </div>

          {/* Risk Assessment & Grounding Explanation */}
          {report.riskAssessment && (
            <div className="p-3.5 rounded-xl bg-[#0B1019] border border-[#3B82F6]/20 space-y-1 text-xs">
              <span className="font-mono font-bold uppercase tracking-wider text-[#93C5FD] text-[10px]">
                Intelligence Assessment:
              </span>
              <p className="text-[#CBD5E1] leading-relaxed">
                {report.riskAssessment}
              </p>
            </div>
          )}

          {/* Web Grounding Citations */}
          {report.sources && report.sources.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-white/[0.06]">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#94A3B8] flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-[#3B82F6]" />
                  <span>Google Search Grounding Sources ({report.sources.length})</span>
                </span>
                <span className="text-[10px] text-[#64748B] font-mono">Live Web Citations</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {report.sources.map((src, i) => (
                  <a
                    key={i}
                    href={src.uri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2.5 rounded-lg bg-[#04060A] hover:bg-white/[0.05] border border-white/[0.06] hover:border-[#3B82F6]/40 flex items-center justify-between gap-2 group transition-all"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#E2E8F0] group-hover:text-[#F1F5F9] truncate">
                        {src.title || src.uri}
                      </p>
                      <p className="text-[10px] font-mono text-[#64748B] truncate mt-0.5">
                        {src.uri}
                      </p>
                    </div>
                    <ExternalLink className="w-3.5 h-3.5 text-[#64748B] group-hover:text-[#3B82F6] shrink-0 transition-colors" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
