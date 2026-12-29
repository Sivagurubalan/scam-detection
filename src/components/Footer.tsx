import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { PageId } from '../types';

interface FooterProps {
  onJumpToAnalyze: () => void;
  onJumpToSection: (sectionId: string) => void;
  onNavigate: (page: PageId) => void;
  showClosingBand?: boolean;
}

export const Footer: React.FC<FooterProps> = ({
  onJumpToAnalyze,
  onJumpToSection,
  onNavigate,
  showClosingBand = true,
}) => {
  return (
    <div className="relative z-10 border-t border-slate-200/[0.08] bg-[#04060a]">
      {showClosingBand && (
        <section className="relative overflow-hidden py-24 sm:py-36 px-5 sm:px-8 border-b border-slate-200/[0.08]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 65% 55% at 50% 60%, rgba(59,130,246,0.09) 0%, rgba(4,6,10,0) 72%)',
            }}
          />
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="relative max-w-4xl mx-auto text-center"
          >
            <h2 className="text-3xl sm:text-5xl lg:text-[3.5rem] font-semibold tracking-tight text-white leading-[1.08] mb-3">
              The digital world is full of deception.
            </h2>
            <p className="text-2xl sm:text-4xl font-light tracking-tight text-[#94a3b8] mb-12">
              Make sure you see through it.
            </p>

            <div className="flex flex-col items-center gap-3 mb-10">
              <BrandLogo size="lg" />
              <p className="text-xs font-mono uppercase tracking-[0.26em] text-[#60a5fa]">
                See Through the Deception.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                onClick={onJumpToAnalyze}
                className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 bg-[#e2e8f0] text-[#04060a] hover:bg-white text-sm font-semibold tracking-tight transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Start Your Protection</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => onJumpToSection('threats')}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 border border-slate-200/20 text-[#e2e8f0] hover:border-slate-200/40 hover:bg-slate-200/[0.04] text-sm font-medium tracking-tight transition-colors cursor-pointer whitespace-nowrap"
              >
                Explore ScamShield
              </button>
            </div>
          </motion.div>
        </section>
      )}

      <footer className="max-w-7xl mx-auto px-5 sm:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-slate-200/[0.08]">
          <div className="md:col-span-5 space-y-4">
            <button
              onClick={() => onNavigate('home')}
              className="cursor-pointer focus:outline-none"
              aria-label="ScamShield home"
            >
              <BrandLogo size="md" />
            </button>
            <p className="text-sm text-[#64748b] max-w-sm leading-relaxed">
              Your Digital World. Protected by Intelligence. Inspect suspicious documents,
              images, emails, and links before acting on them.
            </p>
          </div>

          <div className="md:col-span-2 space-y-3">
            <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#94a3b8]">
              Platform
            </p>
            <ul className="space-y-2.5 text-sm text-[#64748b]">
              <li>
                <button onClick={() => onJumpToSection('threats')} className="hover:text-white transition-colors cursor-pointer">
                  Threat Detection
                </button>
              </li>
              <li>
                <button onClick={onJumpToAnalyze} className="hover:text-white transition-colors cursor-pointer">
                  Analyze Content
                </button>
              </li>
              <li>
                <button onClick={() => onJumpToSection('how')} className="hover:text-white transition-colors cursor-pointer">
                  How It Works
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('dashboard')} className="hover:text-white transition-colors cursor-pointer">
                  History Dashboard
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#94a3b8]">
              Resources
            </p>
            <ul className="space-y-2.5 text-sm text-[#64748b]">
              <li>
                <button onClick={() => onNavigate('learn')} className="hover:text-white transition-colors cursor-pointer">
                  Scam Awareness
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('emergency')} className="hover:text-white transition-colors cursor-pointer">
                  Emergency Recovery
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('how')} className="hover:text-white transition-colors cursor-pointer">
                  Methodology
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#94a3b8]">
              Legal &amp; Contact
            </p>
            <ul className="space-y-2.5 text-sm text-[#64748b]">
              <li>
                <button onClick={() => onNavigate('privacy')} className="hover:text-white transition-colors cursor-pointer">
                  Privacy &amp; Data Handling
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('privacy')} className="hover:text-white transition-colors cursor-pointer">
                  Terms &amp; Disclaimers
                </button>
              </li>
              <li className="text-xs text-[#64748b] pt-1">
                security@scamshield.local
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#64748b]">
          <p>© {new Date().getFullYear()} ScamShield. Automated analysis assists review — verify high-stakes requests independently.</p>
          <p className="font-mono text-[11px] text-[#64748b]">
            Low-risk results do not guarantee safety.
          </p>
        </div>
      </footer>
    </div>
  );
};
