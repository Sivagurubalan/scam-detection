/**
 * ScamShield AI — Privacy Policy & Interactive PII Masking Sandbox
 */

import React, { useState } from 'react';
import {
  Lock,
  EyeOff,
  Database,
  Trash2,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import { detectAndMaskPII } from '../utils/piiMasker';

export const PrivacyPage: React.FC = () => {
  const [sandboxInput, setSandboxInput] = useState(
    'Contact me at 9876543210 or email john.doe@example.com regarding my A/C 98218291823. My OTP is 492184.'
  );

  const sandboxResult = detectAndMaskPII(sandboxInput);

  return (
    <div className="min-h-[calc(100vh-64px)] pb-24 pt-8 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto space-y-8 animate-in fade-in duration-300">
      
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#3B82F6]/10 border border-[#3B82F6]/30 text-[#93C5FD] text-xs font-semibold uppercase tracking-wider">
          <Lock className="w-3.5 h-3.5" />
          Privacy-First Architecture
        </div>
        <h1 className="font-sans text-3xl sm:text-4xl font-extrabold text-[#F1F5F9]">
          Your Privacy & Data Protection
        </h1>
        <p className="text-xs sm:text-sm text-[#94A3B8]">
          ScamShield AI is engineered so that your submitted messages, URLs, and screenshots remain private and under your absolute control.
        </p>
      </div>

      {/* Core Privacy Pillars */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-[#070B14]/90 border border-white/[0.08] backdrop-blur-xl space-y-2 shadow-xl">
          <div className="w-10 h-10 rounded-xl bg-[#3B82F6]/10 border border-[#3B82F6]/20 flex items-center justify-center text-[#3B82F6]">
            <Database className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-bold text-[#F1F5F9]">Zero Server Logging</h3>
          <p className="text-xs text-[#94A3B8] leading-relaxed">
            We never store your scanned messages, phone numbers, or passwords on any remote database.
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-[#070B14]/90 border border-white/[0.08] backdrop-blur-xl space-y-2 shadow-xl">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <EyeOff className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-bold text-[#F1F5F9]">Auto PII Redaction</h3>
          <p className="text-xs text-[#94A3B8] leading-relaxed">
            Our regex engine automatically redacts phone numbers, bank accounts, card numbers, and OTP codes before sending.
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-[#070B14]/90 border border-white/[0.08] backdrop-blur-xl space-y-2 shadow-xl">
          <div className="w-10 h-10 rounded-xl bg-[#60A5FA]/10 border border-[#60A5FA]/20 flex items-center justify-center text-[#93C5FD]">
            <Trash2 className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-bold text-[#F1F5F9]">Local Client Storage</h3>
          <p className="text-xs text-[#94A3B8] leading-relaxed">
            Your scan history lives strictly within your browser's localStorage. You can wipe it anytime with one click.
          </p>
        </div>
      </div>

      {/* Interactive PII Sandbox */}
      <div className="rounded-2xl bg-[#070B14]/95 border border-white/[0.08] p-6 sm:p-8 backdrop-blur-xl space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <h3 className="font-sans text-base font-bold text-[#F1F5F9] flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#3B82F6]" />
            Interactive PII Redaction Sandbox
          </h3>
          <span className="text-xs font-mono text-[#93C5FD]">Live Client-Side Demo</span>
        </div>

        <p className="text-xs text-[#C8C0B8] leading-relaxed">
          Type or paste text with phone numbers, email addresses, OTPs, or bank account numbers below to see how our masking engine sanitizes sensitive data in real time:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-[11px] font-mono uppercase text-[#94A3B8] font-bold block">
              Raw Sample Input:
            </label>
            <textarea
              rows={4}
              value={sandboxInput}
              onChange={(e) => setSandboxInput(e.target.value)}
              className="w-full p-3 rounded-xl bg-[#04060A] border border-white/[0.08] text-xs text-[#E2E8F0] font-mono focus:outline-none focus:border-[#3B82F6]/50"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-mono uppercase text-emerald-400 font-bold block">
              Sanitized Output:
            </label>
            <div className="w-full min-h-[105px] p-3 rounded-xl bg-[#04060A] border border-emerald-500/30 text-xs text-emerald-300 font-mono whitespace-pre-wrap">
              {sandboxResult.maskedText || <span className="text-[#475569] italic">No input</span>}
            </div>
          </div>
        </div>

        {sandboxResult.hasPII && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-2 text-xs text-emerald-300">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              Detected & Redacted: <strong>{sandboxResult.typesFound.join(', ')}</strong>
            </span>
          </div>
        )}
      </div>

    </div>
  );
};
