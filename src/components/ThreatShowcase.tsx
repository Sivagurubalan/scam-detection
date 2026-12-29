import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FileText, Mail, Globe, Smartphone, AlertTriangle, ArrowRight, Eye } from 'lucide-react';

type SpecimenId = 'pdf' | 'payment' | 'email' | 'url';

interface SpecimenIndicator {
  label: string;
  location: string;
  explanation: string;
}

interface ThreatSpecimen {
  id: SpecimenId;
  tabLabel: string;
  title: string;
  icon: React.FC<{ className?: string }>;
  riskLabel: 'HIGH RISK' | 'SUSPICIOUS';
  riskTone: 'red' | 'amber';
  artifactType: string;
  summary: string;
  indicators: SpecimenIndicator[];
  recommendedAction: string;
}

const SPECIMENS: ThreatSpecimen[] = [
  {
    id: 'pdf',
    tabLabel: 'Fake PDF Notice',
    title: 'Fabricated Compliance & Account Freeze Notice',
    icon: FileText,
    riskLabel: 'HIGH RISK',
    riskTone: 'red',
    artifactType: 'PDF Document — Simulated Example',
    summary:
      'Threat actors reproduce institutional typography and reference numbers to compel immediate wire transfers or credential submissions before the recipient verifies the notice.',
    indicators: [
      {
        label: 'Coercive deadline framing',
        location: 'Header & Paragraph 2',
        explanation: 'Demands settlement within 4 hours under threat of automatic suspension, bypassing normal review procedures.',
      },
      {
        label: 'Unverified return routing',
        location: 'Payment Instructions Block',
        explanation: 'Directs funds to an unassociated beneficiary account rather than the organization’s established portal.',
      },
      {
        label: 'Mismatched contact domain',
        location: 'Footer Signature',
        explanation: 'Lists a lookalike reply address differing subtly from the official corporate domain.',
      },
    ],
    recommendedAction: 'Do not use phone numbers or links inside the PDF. Independently navigate to the organization’s official website.',
  },
  {
    id: 'payment',
    tabLabel: 'Payment Screenshot',
    title: 'Altered Transfer Confirmation Capture',
    icon: Smartphone,
    riskLabel: 'HIGH RISK',
    riskTone: 'red',
    artifactType: 'Image Screenshot — Simulated Example',
    summary:
      'Edited mobile banking receipts replace amounts, recipient labels, or timestamps to persuade sellers or peers to release goods and funds before settlement clears.',
    indicators: [
      {
        label: 'Typographic inconsistency',
        location: 'Transfer Amount Row',
        explanation: 'Numeric glyphs exhibit different vertical alignment and kerning relative to adjacent status labels.',
      },
      {
        label: 'Timestamp & reference mismatch',
        location: 'Transaction Metadata',
        explanation: 'Shows a completed clearing timestamp alongside a placeholder or non-sequential confirmation identifier.',
      },
      {
        label: 'Missing settlement verification',
        location: 'Status Header',
        explanation: 'Screenshots cannot prove funds settled — only your own bank ledger confirms receipt.',
      },
    ],
    recommendedAction: 'Never release assets or send refunds based solely on a screenshot. Log directly into your financial institution to confirm.',
  },
  {
    id: 'email',
    tabLabel: 'Phishing Email',
    title: 'Executive Credential Harvesting Message',
    icon: Mail,
    riskLabel: 'HIGH RISK',
    riskTone: 'red',
    artifactType: 'Email Message — Simulated Example',
    summary:
      'Spoofed display names paired with urgent IT security language lure recipients into entering corporate or banking passwords on cloned authentication pages.',
    indicators: [
      {
        label: 'Spoofed sender envelope',
        location: 'From / Reply-To Header',
        explanation: 'Display name reads "Security Desk" while the underlying domain uses a deceptive spelling.',
      },
      {
        label: 'Obfuscated anchor destination',
        location: 'Primary Action Button',
        explanation: 'Visible label mimics an internal SSO path while the hyperlink redirects externally.',
      },
      {
        label: 'Generic salutation & urgency',
        location: 'Opening Line',
        explanation: 'Avoids recipient-specific context and pressures immediate re-authentication to prevent lockout.',
      },
    ],
    recommendedAction: 'Inspect the full sender domain and report the message to your IT security contact without clicking embedded buttons.',
  },
  {
    id: 'url',
    tabLabel: 'Suspicious URL',
    title: 'Typosquatted Portal & Redirect Chain',
    icon: Globe,
    riskLabel: 'SUSPICIOUS',
    riskTone: 'amber',
    artifactType: 'Website Link — Simulated Example',
    summary:
      'Deceptive links embed trusted brand names inside subdomains or substitute visually similar characters (homoglyphs) to mask the true registered domain.',
    indicators: [
      {
        label: 'Brand-stuffed subdomain',
        location: 'Host Prefix',
        explanation: 'Places a recognizable institution name to the left of an unrelated root domain.',
      },
      {
        label: 'Character substitution',
        location: 'Registered Root Domain',
        explanation: 'Swaps letters with digits or similar glyphs that read normally at a glance on mobile displays.',
      },
      {
        label: 'High-risk path parameters',
        location: 'Query String',
        explanation: 'Appends base64-encoded tracking identifiers commonly used to target individual victims.',
      },
    ],
    recommendedAction: 'Avoid visiting suspicious links directly. Type the known official domain manually in your browser.',
  },
];

interface ThreatShowcaseProps {
  onJumpToAnalyze: () => void;
}

export const ThreatShowcase: React.FC<ThreatShowcaseProps> = ({ onJumpToAnalyze }) => {
  const [activeId, setActiveId] = useState<SpecimenId>('pdf');
  const active = SPECIMENS.find((s) => s.id === activeId) ?? SPECIMENS[0];

  return (
    <section
      id="threats"
      className="relative z-10 py-24 sm:py-32 px-5 sm:px-8 border-t border-slate-200/[0.08] bg-[#04060a]/82"
    >
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-3xl mb-12 sm:mb-14"
        >
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#60a5fa] mb-4">
            Simulated Threat Analysis
          </p>
          <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight text-white leading-[1.08] mb-5">
            Threats are designed to look trustworthy.
          </h2>
          <p className="text-base sm:text-lg text-[#94a3b8] leading-relaxed">
            Inspect how ScamShield highlights structural deception across common digital artifacts.
            All examples below are clearly labeled simulations for demonstration purposes.
          </p>
        </motion.div>

        {/* Minimal underline selector */}
        <div className="flex items-center gap-6 sm:gap-8 overflow-x-auto border-b border-slate-200/10 mb-10 pb-px">
          {SPECIMENS.map((item) => {
            const Icon = item.icon;
            const isSelected = item.id === activeId;
            return (
              <button
                key={item.id}
                onClick={() => setActiveId(item.id)}
                className={`relative flex items-center gap-2.5 pb-4 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isSelected ? 'text-white' : 'text-[#64748b] hover:text-[#cbd5e1]'
                }`}
              >
                <Icon className={`w-4 h-4 ${isSelected ? 'text-[#60a5fa]' : 'text-[#64748b]'}`} />
                <span>{item.tabLabel}</span>
                {isSelected && (
                  <motion.div
                    layoutId="threat-tab-underline"
                    className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#3b82f6]"
                    transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Main showcase panel */}
        <AnimatePresence mode="wait">
          <motion.div
            key={active.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="grid lg:grid-cols-12 border border-slate-200/10 bg-[#070b14]/92"
          >
            {/* Left: Realistic dark simulated artifact viewport with scan beam */}
            <div className="lg:col-span-7 relative overflow-hidden p-6 sm:p-10 border-b lg:border-b-0 lg:border-r border-slate-200/10 bg-[#05080f] flex flex-col justify-between min-h-[420px]">
              {/* Sweeping electric-blue scan beam */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-20 ss-scan-beam z-20"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(59,130,246,0) 0%, rgba(59,130,246,0.14) 75%, rgba(96,165,250,0.45) 100%)',
                  borderBottom: '1px solid rgba(96,165,250,0.55)',
                }}
              />

              {/* Simulation notice top bar */}
              <div className="relative z-10 flex items-center justify-between gap-4 pb-5 mb-6 border-b border-slate-200/[0.08]">
                <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.14em] text-[#94a3b8]">
                  <Eye className="w-3.5 h-3.5 text-[#60a5fa]" />
                  <span>{active.artifactType}</span>
                </div>
                <span className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#64748b] whitespace-nowrap">
                  Not a real scan
                </span>
              </div>

              {/* Artifact body */}
              <div className="relative z-10 flex-1 flex flex-col justify-center">
                {active.id === 'pdf' && (
                  <div className="border border-slate-200/15 bg-[#0b1019] p-6 sm:p-8 space-y-5 font-sans">
                    <div className="flex items-start justify-between border-b border-slate-200/10 pb-4">
                      <div>
                        <p className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#94a3b8]">
                          REF: SEC-88412-HOLD
                        </p>
                        <h4 className="text-base sm:text-lg font-semibold text-white mt-1">
                          Final Settlement &amp; Account Hold Notice
                        </h4>
                      </div>
                      <span className="text-[11px] font-mono text-[#64748b]">PDF • 184 KB</span>
                    </div>

                    <p className="text-sm text-[#cbd5e1] leading-relaxed">
                      Your commercial account has been flagged for irregular compliance filings.
                    </p>

                    <div className="p-3.5 border border-[#dc2626]/55 bg-[#dc2626]/[0.09] text-sm text-[#fca5a5]">
                      <span className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#f87171] block mb-1">
                        Flagged Indicator — Coercive Urgency
                      </span>
                      Failure to remit the outstanding balance within 4 hours will result in permanent suspension and public penalty notice.
                    </div>

                    <div className="p-3.5 border border-[#dc2626]/55 bg-[#dc2626]/[0.09] text-sm font-mono text-[#e2e8f0]">
                      <span className="text-[10px] uppercase tracking-[0.14em] text-[#f87171] block mb-1">
                        Flagged Indicator — Unverified Routing
                      </span>
                      Beneficiary: Global Clear Escrow Ltd. • Reply: billing@corp-secure-notice.example
                    </div>
                  </div>
                )}

                {active.id === 'payment' && (
                  <div className="max-w-md mx-auto w-full border border-slate-200/15 bg-[#0b1019] p-6 space-y-5">
                    <div className="flex items-center justify-between border-b border-slate-200/10 pb-3.5">
                      <span className="text-xs font-medium text-[#cbd5e1]">Transfer Receipt</span>
                      <span className="text-[11px] font-mono text-[#14b8a6]">Sent</span>
                    </div>

                    <div className="p-4 border border-[#dc2626]/55 bg-[#dc2626]/[0.08]">
                      <span className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#f87171] block mb-1">
                        Flagged Indicator — Font Alignment Variance
                      </span>
                      <div className="font-mono text-3xl text-white tracking-tight tabular-nums">
                        $4,<span className="text-[#fca5a5] underline decoration-[#dc2626]">850</span>.00
                      </div>
                    </div>

                    <div className="space-y-3 text-xs font-mono">
                      <div className="flex justify-between py-2 border-b border-slate-200/[0.07]">
                        <span className="text-[#64748b]">Recipient</span>
                        <span className="text-[#e2e8f0]">Escrow Release Account</span>
                      </div>
                      <div className="flex justify-between py-2 border border-[#d97706]/45 bg-[#d97706]/[0.07] px-2.5">
                        <span className="text-[#fbbf24]">Ref ID (Anomaly)</span>
                        <span className="text-[#fde68a]">TXN-0000-DEMO-99</span>
                      </div>
                      <div className="flex justify-between py-2 border-b border-slate-200/[0.07]">
                        <span className="text-[#64748b]">Ledger Status</span>
                        <span className="text-[#94a3b8]">Unverified Screenshot</span>
                      </div>
                    </div>
                  </div>
                )}

                {active.id === 'email' && (
                  <div className="border border-slate-200/15 bg-[#0b1019] p-6 sm:p-8 space-y-5">
                    <div className="space-y-2 border-b border-slate-200/10 pb-4 text-xs font-mono">
                      <div className="flex flex-wrap gap-2">
                        <span className="text-[#64748b] w-16">From:</span>
                        <span className="text-[#fca5a5] bg-[#dc2626]/12 border border-[#dc2626]/45 px-2 py-0.5">
                          IT Security Desk &lt;alerts@account-verify-portal.example&gt;
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <span className="text-[#64748b] w-16">Subject:</span>
                        <span className="text-white">Action Required: Password Expires Today</span>
                      </div>
                    </div>

                    <p className="text-sm text-[#cbd5e1] leading-relaxed">
                      Dear Employee,
                      <br />
                      <br />
                      We detected an unrecognized sign-in attempt on your workstation. Confirm your current credentials immediately to avoid losing access.
                    </p>

                    <div className="p-4 border border-[#dc2626]/55 bg-[#dc2626]/[0.09] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <span className="text-xs font-mono text-[#fca5a5]">
                        Hidden link target: https://login-check.example/sso?id=8f2a
                      </span>
                      <span className="inline-flex items-center px-3 py-1.5 text-xs font-medium bg-[#1e293b] text-[#e2e8f0] border border-slate-200/15 shrink-0">
                        Verify Credentials
                      </span>
                    </div>
                  </div>
                )}

                {active.id === 'url' && (
                  <div className="border border-slate-200/15 bg-[#0b1019] p-6 sm:p-8 space-y-6">
                    <div>
                      <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#64748b] block mb-2.5">
                        Inspected Link Structure
                      </span>
                      <div className="p-4 bg-[#05080f] border border-[#d97706]/50 font-mono text-sm sm:text-base break-all leading-relaxed">
                        <span className="text-[#64748b]">https://</span>
                        <span className="text-[#fbbf24] bg-[#d97706]/15 px-1">secure-bank-portal.</span>
                        <span className="text-[#f87171] bg-[#dc2626]/18 px-1 border border-[#dc2626]/50">
                          account-reauth-example.invalid
                        </span>
                        <span className="text-[#94a3b8]">/login?token=ZXhhbXBsZV9yZWRpcmVjdA==</span>
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-3 gap-4 pt-2 border-t border-slate-200/10 text-xs font-mono">
                      <div>
                        <span className="text-[#64748b] block mb-1">Subdomain Prefix</span>
                        <span className="text-[#fbbf24]">Brand Impersonation</span>
                      </div>
                      <div>
                        <span className="text-[#64748b] block mb-1">Root Domain</span>
                        <span className="text-[#f87171]">Unrelated Host</span>
                      </div>
                      <div>
                        <span className="text-[#64748b] block mb-1">Query Payload</span>
                        <span className="text-[#cbd5e1]">Encoded Redirect</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="relative z-10 flex items-center justify-between pt-5 mt-6 border-t border-slate-200/[0.08] text-xs text-[#64748b]">
                <span>Simulated visual walkthrough — illustrative indicators only.</span>
                <span className="font-mono uppercase tracking-[0.12em] text-[#94a3b8]">
                  Layer 01 / 04
                </span>
              </div>
            </div>

            {/* Right: Findings & Recommended Action */}
            <div className="lg:col-span-5 p-6 sm:p-10 flex flex-col justify-between bg-[#070b14]">
              <div className="space-y-6">
                <div className="flex items-center justify-between gap-4">
                  <span
                    className={`inline-flex items-center gap-2 text-xs font-mono font-medium uppercase tracking-[0.14em] px-2.5 py-1 border ${
                      active.riskTone === 'red'
                        ? 'text-[#f87171] border-[#dc2626]/45 bg-[#dc2626]/10'
                        : 'text-[#fbbf24] border-[#d97706]/45 bg-[#d97706]/10'
                    }`}
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                    {active.riskLabel}
                  </span>
                  <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#64748b]">
                    Simulated Result
                  </span>
                </div>

                <div>
                  <h3 className="text-xl sm:text-2xl font-semibold text-white tracking-tight mb-2.5">
                    {active.title}
                  </h3>
                  <p className="text-sm text-[#94a3b8] leading-relaxed">{active.summary}</p>
                </div>

                <div className="space-y-4 pt-2 border-t border-slate-200/10">
                  <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#64748b]">
                    Identified Indicators
                  </p>
                  {active.indicators.map((ind, idx) => (
                    <div key={idx} className="pb-4 border-b border-slate-200/[0.06] last:border-b-0 last:pb-0">
                      <div className="flex items-baseline justify-between gap-3 mb-1">
                        <span className="text-sm font-medium text-[#e2e8f0]">{ind.label}</span>
                        <span className="text-[10px] font-mono uppercase tracking-[0.12em] text-[#64748b] shrink-0">
                          {ind.location}
                        </span>
                      </div>
                      <p className="text-xs text-[#94a3b8] leading-relaxed">{ind.explanation}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-slate-200/10 space-y-5">
                <div>
                  <p className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#60a5fa] mb-1.5">
                    Recommended Action
                  </p>
                  <p className="text-sm text-[#cbd5e1] leading-relaxed">{active.recommendedAction}</p>
                </div>

                <button
                  onClick={onJumpToAnalyze}
                  className="inline-flex items-center gap-2 text-sm font-medium text-white hover:text-[#60a5fa] transition-colors cursor-pointer group"
                >
                  <span>Verify your own content</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                </button>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
};
