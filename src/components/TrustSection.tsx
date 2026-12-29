import React from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Lock, FileCheck2, ShieldAlert, BookOpen, History } from 'lucide-react';

interface TrustSectionProps {
  onNavigate: (page: 'dashboard' | 'learn' | 'emergency' | 'privacy' | 'how') => void;
}

export const TrustSection: React.FC<TrustSectionProps> = ({ onNavigate }) => {
  return (
    <section
      id="about"
      className="relative z-10 py-24 sm:py-32 px-5 sm:px-8 border-t border-slate-200/[0.08] bg-[#04060a]/88"
    >
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="grid lg:grid-cols-12 gap-10 lg:gap-16 pb-16 border-b border-slate-200/10"
        >
          <div className="lg:col-span-5">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#60a5fa] mb-4">
              Transparency &amp; Scope
            </p>
            <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight text-white leading-[1.08] mb-5">
              Security should never be a guess.
            </h2>
            <p className="text-base text-[#94a3b8] leading-relaxed">
              ScamShield pairs deterministic forensic heuristics with structured document, image,
              email, and URL inspection—and is upfront about what automated analysis can and cannot prove.
            </p>
          </div>

          <div className="lg:col-span-7 grid sm:grid-cols-2 gap-x-10 gap-y-10">
            <div>
              <h3 className="text-xs font-mono uppercase tracking-[0.16em] text-white mb-3">
                Supported Formats
              </h3>
              <p className="text-sm text-[#94a3b8] leading-relaxed">
                PDF notices and invoices, PNG/JPEG/WEBP screenshots and payment receipts, pasted email
                headers and message bodies, suspicious URLs, and multi-file folder batches.
              </p>
            </div>

            <div>
              <h3 className="text-xs font-mono uppercase tracking-[0.16em] text-white mb-3">
                Detection Methods
              </h3>
              <p className="text-sm text-[#94a3b8] leading-relaxed">
                Structural domain and homoglyph checks, urgency and impersonation phrase scoring,
                temporal date verification, PDF/image inspection, and optional public entity grounding.
              </p>
            </div>

            <div>
              <h3 className="text-xs font-mono uppercase tracking-[0.16em] text-white mb-3">
                Privacy &amp; Data Handling
              </h3>
              <p className="text-sm text-[#94a3b8] leading-relaxed">
                No sign-in is required. Local PII redaction lets you mask sensitive fields before
                submission, and scan history is stored only inside your browser unless you clear it.
              </p>
            </div>

            <div>
              <h3 className="text-xs font-mono uppercase tracking-[0.16em] text-white mb-3">
                Honest Limitations
              </h3>
              <p className="text-sm text-[#94a3b8] leading-relaxed">
                A low-risk classification does not guarantee content is safe. Novel social engineering,
                private bank ledgers, and compromised legitimate accounts always require independent confirmation.
              </p>
            </div>
          </div>
        </motion.div>

        {/* Clean architectural row linking to platform resources */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200/10 border-b border-slate-200/10">
          <button
            onClick={() => onNavigate('dashboard')}
            className="group text-left py-8 sm:pr-6 flex flex-col justify-between gap-4 cursor-pointer transition-colors hover:bg-slate-200/[0.02]"
          >
            <div className="flex items-center justify-between w-full">
              <History className="w-4 h-4 text-[#60a5fa]" />
              <ArrowUpRight className="w-4 h-4 text-[#64748b] group-hover:text-white transition-colors" />
            </div>
            <div>
              <p className="text-sm font-medium text-white mb-1">Inspection History</p>
              <p className="text-xs text-[#94a3b8] leading-relaxed">
                Review prior analyses saved locally in this browser.
              </p>
            </div>
          </button>

          <button
            onClick={() => onNavigate('learn')}
            className="group text-left py-8 sm:px-6 flex flex-col justify-between gap-4 cursor-pointer transition-colors hover:bg-slate-200/[0.02]"
          >
            <div className="flex items-center justify-between w-full">
              <BookOpen className="w-4 h-4 text-[#60a5fa]" />
              <ArrowUpRight className="w-4 h-4 text-[#64748b] group-hover:text-white transition-colors" />
            </div>
            <div>
              <p className="text-sm font-medium text-white mb-1">Scam Awareness Hub</p>
              <p className="text-xs text-[#94a3b8] leading-relaxed">
                Reference patterns for phishing, impersonation, and payment fraud.
              </p>
            </div>
          </button>

          <button
            onClick={() => onNavigate('emergency')}
            className="group text-left py-8 sm:px-6 flex flex-col justify-between gap-4 cursor-pointer transition-colors hover:bg-slate-200/[0.02]"
          >
            <div className="flex items-center justify-between w-full">
              <ShieldAlert className="w-4 h-4 text-[#f87171]" />
              <ArrowUpRight className="w-4 h-4 text-[#64748b] group-hover:text-white transition-colors" />
            </div>
            <div>
              <p className="text-sm font-medium text-white mb-1">Emergency Recovery</p>
              <p className="text-xs text-[#94a3b8] leading-relaxed">
                Step-by-step triage if you already clicked, replied, or sent funds.
              </p>
            </div>
          </button>

          <button
            onClick={() => onNavigate('privacy')}
            className="group text-left py-8 sm:pl-6 flex flex-col justify-between gap-4 cursor-pointer transition-colors hover:bg-slate-200/[0.02]"
          >
            <div className="flex items-center justify-between w-full">
              <Lock className="w-4 h-4 text-[#14b8a6]" />
              <ArrowUpRight className="w-4 h-4 text-[#64748b] group-hover:text-white transition-colors" />
            </div>
            <div>
              <p className="text-sm font-medium text-white mb-1">Privacy Sandbox</p>
              <p className="text-xs text-[#94a3b8] leading-relaxed">
                How documents and redaction are handled during inspection.
              </p>
            </div>
          </button>
        </div>

        {/* Subtle methodology link */}
        <div className="pt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#64748b]">
          <div className="flex items-center gap-2.5">
            <FileCheck2 className="w-3.5 h-3.5 text-[#60a5fa] shrink-0" />
            <span>
              Deterministic scoring weights and verification signals are documented openly.
            </span>
          </div>
          <button
            onClick={() => onNavigate('how')}
            className="text-xs font-medium text-[#cbd5e1] hover:text-[#60a5fa] transition-colors inline-flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            Read full methodology
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
};
