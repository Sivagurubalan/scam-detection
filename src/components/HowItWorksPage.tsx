/**
 * ScamShield AI — How It Works & Threat Matrix Architecture
 */

import React from 'react';
import {
  Cpu,
  Layers,
  Sparkles,
  ShieldCheck,
  Zap,
  Globe,
  Sliders,
  CheckCircle2,
} from 'lucide-react';

export const HowItWorksPage: React.FC = () => {
  const heuristicWeights = [
    { signal: 'Advance Payment Demands', weight: '+28 Score', reason: 'Strongest predictor of recruitment & delivery scams' },
    { signal: 'Institutional Impersonation', weight: '+25 Score', reason: 'Falsely masquerading as RBI, SBI, Police, or Amazon' },
    { signal: 'Credential / OTP Interception', weight: '+32 Score', reason: 'Direct attempt to siphon 2FA codes or passwords' },
    { signal: 'Typosquatting Lookalike Domain', weight: '+30 Score', reason: 'Levenshtein similarity to authenticated brands' },
    { signal: 'Artificial Urgency & Fear Pressure', weight: '+22 Score', reason: 'Threats of immediate midnight account suspension' },
    { signal: 'Suspicious / Untrusted TLD (.top, .xyz)', weight: '+20 Score', reason: 'Low-reputation top-level domain extensions' },
    { signal: 'Task Scam / Extreme Earnings Lure', weight: '+24 Score', reason: 'Unrealistic ₹5,000/day YouTube like & Telegram jobs' },
    { signal: 'Insecure Plain HTTP Protocol', weight: '+25 Score', reason: 'Absence of encrypted transport layer' },
  ];

  return (
    <div className="min-h-[calc(100vh-64px)] pb-24 pt-8 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto space-y-10 animate-in fade-in duration-300">
      
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#C5A059]/10 border border-[#C5A059]/30 text-[#E5C378] text-xs font-semibold uppercase tracking-wider">
          <Cpu className="w-3.5 h-3.5" />
          Multi-Layer Architecture
        </div>
        <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-[#F3EFEA]">
          How ScamShield AI Analyzes Content
        </h1>
        <p className="text-xs sm:text-sm text-[#A09890]">
          Transparency by design. Our dual-engine pipeline combines client-side heuristic rules with Gemini 3.7 Flash reasoning.
        </p>
      </div>

      {/* Visual Pipeline Flow */}
      <div className="rounded-2xl bg-[#0A0A0A]/95 border border-white/[0.08] p-6 sm:p-8 backdrop-blur-xl space-y-6 shadow-xl">
        <h2 className="font-heading text-base font-bold text-[#F3EFEA] flex items-center gap-2">
          <Layers className="w-4 h-4 text-[#C5A059]" />
          End-to-End Verification Pipeline
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          
          {/* Step 1 */}
          <div className="p-4 rounded-xl bg-[#050505] border border-white/[0.06] space-y-2 relative">
            <div className="w-7 h-7 rounded-lg bg-[#C5A059]/20 text-[#E5C378] font-mono text-xs font-bold flex items-center justify-center">
              01
            </div>
            <h3 className="text-xs font-bold text-[#F3EFEA]">Input Classification</h3>
            <p className="text-[11px] text-[#A09890] leading-relaxed">
              Auto-classifies content into URL, Banking SMS, Work-From-Home Job, E-Commerce Deal, or Screenshot OCR.
            </p>
          </div>

          {/* Step 2 */}
          <div className="p-4 rounded-xl bg-[#050505] border border-white/[0.06] space-y-2 relative">
            <div className="w-7 h-7 rounded-lg bg-[#D4AF37]/20 text-[#E5C378] font-mono text-xs font-bold flex items-center justify-center">
              02
            </div>
            <h3 className="text-xs font-bold text-[#F3EFEA]">Heuristic Matrix</h3>
            <p className="text-[11px] text-[#A09890] leading-relaxed">
              Checks 80+ patterns including Levenshtein brand lookalikes, TLD reputation, and urgency language.
            </p>
          </div>

          {/* Step 3 */}
          <div className="p-4 rounded-xl bg-[#050505] border border-white/[0.06] space-y-2 relative">
            <div className="w-7 h-7 rounded-lg bg-[#C5A059]/20 text-[#E5C378] font-mono text-xs font-bold flex items-center justify-center">
              03
            </div>
            <h3 className="text-xs font-bold text-[#F3EFEA]">Gemini 3.7 Neural AI</h3>
            <p className="text-[11px] text-[#A09890] leading-relaxed">
              Synthesizes psychological social-engineering cues and extracts exact suspicious quotes.
            </p>
          </div>

          {/* Step 4 */}
          <div className="p-4 rounded-xl bg-[#050505] border border-white/[0.06] space-y-2 relative">
            <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 font-mono text-xs font-bold flex items-center justify-center">
              04
            </div>
            <h3 className="text-xs font-bold text-[#F3EFEA]">Risk Assessment</h3>
            <p className="text-[11px] text-[#A09890] leading-relaxed">
              Generates an evidence report, 0-100 animated risk score gauge, and emergency action checklist.
            </p>
          </div>

        </div>
      </div>

      {/* Heuristic Scoring Breakdown Table */}
      <div className="rounded-2xl bg-[#0A0A0A]/95 border border-white/[0.08] p-6 sm:p-8 backdrop-blur-xl space-y-5 shadow-xl">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-base font-bold text-[#F3EFEA] flex items-center gap-2">
            <Sliders className="w-4 h-4 text-[#C5A059]" />
            Heuristic Rule Weights & Rationale
          </h2>
          <span className="text-xs font-mono text-[#A09890]">Score Range: 0 - 100</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-white/[0.08] text-[#A09890] uppercase font-mono text-[10px]">
                <th className="pb-2.5 font-bold">Threat Indicator</th>
                <th className="pb-2.5 font-bold">Score Added</th>
                <th className="pb-2.5 font-bold">Security Rationale</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {heuristicWeights.map((hw, idx) => (
                <tr key={idx} className="hover:bg-white/[0.02] transition-colors">
                  <td className="py-3 pr-4 font-semibold text-[#E0D8D0]">{hw.signal}</td>
                  <td className="py-3 pr-4 font-mono font-bold text-red-400 whitespace-nowrap">{hw.weight}</td>
                  <td className="py-3 text-[#A09890]">{hw.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Risk Severity Scale */}
      <div className="rounded-2xl bg-[#0A0A0A]/95 border border-white/[0.08] p-6 sm:p-8 backdrop-blur-xl space-y-4 shadow-xl">
        <h2 className="font-heading text-base font-bold text-[#F3EFEA] flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          Risk Severity Categories
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 space-y-1">
            <span className="font-bold text-emerald-300 font-mono">0 — 20: Low Risk</span>
            <p className="text-[#C8C0B8] text-[11px]">Legitimate communication with standard protocol.</p>
          </div>
          <div className="p-3.5 rounded-xl bg-yellow-500/10 border border-yellow-500/25 space-y-1">
            <span className="font-bold text-yellow-300 font-mono">21 — 40: Caution</span>
            <p className="text-[#C8C0B8] text-[11px]">Minor anomalies or unverified elements detected.</p>
          </div>
          <div className="p-3.5 rounded-xl bg-orange-500/10 border border-orange-500/25 space-y-1">
            <span className="font-bold text-orange-300 font-mono">41 — 60: Suspicious</span>
            <p className="text-[#C8C0B8] text-[11px]">Multiple warning indicators. Verify independently.</p>
          </div>
          <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/25 space-y-1">
            <span className="font-bold text-red-300 font-mono">61 — 80: High Risk</span>
            <p className="text-[#C8C0B8] text-[11px]">Strong indicators of fraud. Do not proceed or pay.</p>
          </div>
          <div className="p-3.5 rounded-xl bg-red-950/80 border border-red-500/50 space-y-1">
            <span className="font-bold text-red-400 font-mono">81 — 100: Critical</span>
            <p className="text-[#C8C0B8] text-[11px]">Severe active threat to accounts or funds.</p>
          </div>
        </div>
      </div>

    </div>
  );
};
