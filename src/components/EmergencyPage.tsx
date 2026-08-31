/**
 * ScamShield AI — Emergency Scam Response & Crisis Recovery Playbook
 */

import React, { useState } from 'react';
import {
  ShieldAlert,
  PhoneCall,
  DollarSign,
  KeyRound,
  Lock,
  ExternalLink,
  FileText,
  Smartphone,
  CheckSquare,
  Square,
  AlertOctagon,
  LifeBuoy,
} from 'lucide-react';
import { EMERGENCY_SITUATIONS } from '../data/emergencyData';

export const EmergencyPage: React.FC = () => {
  const [activeSituationId, setActiveSituationId] = useState('money');
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});

  const situation = EMERGENCY_SITUATIONS[activeSituationId] || EMERGENCY_SITUATIONS.money;

  const toggleStep = (stepKey: string) => {
    setCompletedSteps(prev => ({ ...prev, [stepKey]: !prev[stepKey] }));
  };

  const getSituationIcon = (id: string) => {
    switch (id) {
      case 'money': return <DollarSign className="w-5 h-5 text-red-400" />;
      case 'otp': return <KeyRound className="w-5 h-5 text-amber-400" />;
      case 'password': return <Lock className="w-5 h-5 text-indigo-400" />;
      case 'link': return <ExternalLink className="w-5 h-5 text-cyan-400" />;
      case 'docs': return <FileText className="w-5 h-5 text-emerald-400" />;
      case 'app': return <Smartphone className="w-5 h-5 text-rose-400" />;
      default: return <AlertOctagon className="w-5 h-5 text-red-400" />;
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] pb-24 pt-8 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto space-y-8 animate-in fade-in duration-300">
      
      {/* Emergency Header Hero */}
      <div className="p-6 sm:p-8 rounded-2xl bg-gradient-to-r from-red-950/80 via-[#180b0f] to-[#0c0d16] border border-red-500/40 shadow-2xl shadow-red-950/50 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-red-500/20 border border-red-500/30 flex items-center justify-center text-red-400 shrink-0">
              <ShieldAlert className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-red-500/20 text-red-300 font-mono text-[11px] font-bold uppercase tracking-wider mb-1">
                Emergency Response Hub
              </div>
              <h1 className="font-heading text-2xl sm:text-3xl font-black text-white">
                Don't Panic. Act Fast.
              </h1>
            </div>
          </div>

          {/* Quick 1930 Call Trigger */}
          <a
            href="tel:1930"
            className="flex items-center justify-center gap-2.5 px-6 py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-heading font-extrabold text-sm tracking-wide shadow-xl shadow-red-600/30 transition-all transform hover:-translate-y-0.5"
          >
            <PhoneCall className="w-4 h-4 animate-bounce" />
            <span>Call 1930 Cyber Helpline</span>
          </a>
        </div>

        <p className="text-xs sm:text-sm text-red-200/90 leading-relaxed max-w-3xl">
          If you have transferred funds, disclosed an OTP, or installed a remote screen-sharing application, immediate counter-measures during the first few hours can freeze payments and recover access.
        </p>
      </div>

      {/* 6 Situation Selectors Grid */}
      <div className="space-y-3">
        <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-[#A09890] px-1">
          Select Your Incident Scenario:
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {Object.values(EMERGENCY_SITUATIONS).map((sit) => {
            const isSelected = sit.id === activeSituationId;

            return (
              <button
                key={sit.id}
                onClick={() => setActiveSituationId(sit.id)}
                className={`p-3.5 rounded-xl border text-center flex flex-col items-center justify-center gap-2 transition-all ${
                  isSelected
                    ? 'bg-red-500/20 border-red-500/50 text-[#F3EFEA] shadow-lg shadow-red-500/15'
                    : 'bg-[#0A0A0A]/90 hover:bg-[#141414] border-white/[0.06] text-[#D0C8C0]'
                }`}
              >
                {getSituationIcon(sit.id)}
                <span className="text-[11px] font-bold leading-tight">
                  {sit.title.replace('I ', '')}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Situation Playbook */}
      <div className="rounded-2xl bg-[#0A0A0A]/95 border border-white/[0.08] p-6 sm:p-8 backdrop-blur-xl space-y-6 shadow-xl">
        
        {/* Situation Header */}
        <div className="flex items-start gap-4 pb-4 border-b border-white/[0.06]">
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 shrink-0">
            {getSituationIcon(situation.id)}
          </div>
          <div>
            <h2 className="font-heading text-xl font-bold text-[#F3EFEA]">
              {situation.title}
            </h2>
            <p className="text-xs sm:text-sm text-[#C8C0B8] mt-1 leading-relaxed">
              {situation.summary}
            </p>
          </div>
        </div>

        {/* Action Steps Checklist */}
        <div className="space-y-3.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-mono uppercase tracking-wider font-bold text-[#A09890]">
              Immediate Countermeasure Checklist:
            </h3>
            <span className="text-[11px] text-[#C5A059] font-mono">
              Click checkboxes to mark progress
            </span>
          </div>

          <div className="space-y-3">
            {situation.steps.map((step, idx) => {
              const stepKey = `${situation.id}-${idx}`;
              const isChecked = Boolean(completedSteps[stepKey]);

              return (
                <div
                  key={idx}
                  onClick={() => toggleStep(stepKey)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer flex items-start gap-3.5 ${
                    isChecked
                      ? 'bg-emerald-500/[0.08] border-emerald-500/30 text-[#A09890]'
                      : step.urgent
                      ? 'bg-red-500/[0.08] border-red-500/30 text-[#E0D8D0]'
                      : 'bg-[#050505] border-white/[0.06] text-[#E0D8D0]'
                  }`}
                >
                  <button
                    type="button"
                    className="mt-0.5 text-[#A09890] hover:text-[#C5A059] transition-colors shrink-0"
                  >
                    {isChecked ? (
                      <CheckSquare className="w-5 h-5 text-emerald-400" />
                    ) : (
                      <Square className="w-5 h-5 text-[#6E665E]" />
                    )}
                  </button>

                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className={`text-xs sm:text-sm font-bold ${isChecked ? 'line-through text-[#6E665E]' : 'text-[#F3EFEA]'}`}>
                        {step.title}
                      </h4>
                      {step.urgent && !isChecked && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-red-500/20 text-red-300 border border-red-500/30">
                          URGENT
                        </span>
                      )}
                    </div>
                    <p className={`text-xs leading-relaxed ${isChecked ? 'text-[#6E665E]' : 'text-[#C8C0B8]'}`}>
                      {step.desc}
                    </p>

                    {step.link && (
                      <div className="pt-2">
                        <a
                          href={step.link.url}
                          target={step.link.isTel ? '_self' : '_blank'}
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                            step.link.isTel
                              ? 'bg-red-600 hover:bg-red-500 text-white shadow-md'
                              : 'bg-white/[0.06] hover:bg-white/[0.1] text-[#E5C378] border border-white/[0.08]'
                          }`}
                        >
                          {step.link.isTel ? <PhoneCall className="w-3 h-3" /> : <ExternalLink className="w-3 h-3" />}
                          <span>{step.link.label}</span>
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Evidence Preservation Advisory */}
        <div className="p-4 rounded-xl bg-[#C5A059]/[0.06] border border-[#C5A059]/20 space-y-2 text-xs text-[#E5C378]">
          <h4 className="font-bold text-[#F3EFEA] flex items-center gap-1.5">
            <LifeBuoy className="w-4 h-4 text-[#C5A059]" />
            Crucial Evidence Preservation Tip:
          </h4>
          <p className="leading-relaxed text-[#C8C0B8]">
            Do not delete transaction receipts, SMS messages, or chat histories. Banks and cyber police require raw screenshots showing timestamps and UTR numbers to authorize chargeback reversals.
          </p>
        </div>

      </div>

    </div>
  );
};
