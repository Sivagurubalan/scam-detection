/**
 * ScamShield AI — Application Settings & 3D Diagnostics Modal
 */

import React from 'react';
import {
  X,
  Settings as SettingsIcon,
  Sparkles,
  Sliders,
  Cpu,
  Trash2,
  Check,
  Zap,
} from 'lucide-react';
import { AppSettings } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onUpdateSettings: (settings: AppSettings) => void;
  onClearAllHistory: () => void;
  isAiOnline: boolean;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  onClearAllHistory,
  isAiOnline,
}) => {
  const [confirmPurge, setConfirmPurge] = React.useState(false);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-2xl bg-[#0A0A0A] border border-white/[0.1] p-6 shadow-2xl shadow-black/90 space-y-6 animate-in zoom-in-95 duration-200">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#C5A059]/10 border border-[#C5A059]/30 text-[#C5A059]">
              <SettingsIcon className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-heading text-base font-bold text-[#F3EFEA]">System Settings</h3>
              <p className="text-[11px] text-[#A09890]">3D Background and Scam Intelligence Configuration</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 text-[#A09890] hover:text-[#E0D8D0] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Settings Sections */}
        <div className="space-y-4 text-xs">
          
          {/* AI Backend Status */}
          <div className="p-3.5 rounded-xl bg-[#050505] border border-white/[0.06] space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#E0D8D0] flex items-center gap-2">
                <Cpu className="w-3.5 h-3.5 text-[#C5A059]" />
                Forensic AI & Vision Engine
              </span>
              <span className={`px-2 py-0.5 rounded-full font-mono text-[10px] font-bold ${
                isAiOnline ? 'bg-[#C5A059]/20 text-[#E5C378] border border-[#C5A059]/40' : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
              }`}>
                {isAiOnline ? 'ONLINE (NVIDIA NIM & Gemini)' : 'HEURISTICS ONLY'}
              </span>
            </div>
            <p className="text-[11px] text-[#A09890] leading-relaxed">
              Active Pipeline: <strong className="text-[#F3EFEA] font-mono">NVIDIA Llama-3.2-11B-Vision NIM</strong> with Gemini 3.7 & Multi-Layer Heuristic Matrix.
            </p>
          </div>

          {/* 3D Visuals Controls */}
          <div className="space-y-3 p-3.5 rounded-xl bg-[#050505] border border-white/[0.06]">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <span className="font-bold text-[#E0D8D0] flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-[#C5A059]" />
                  3D Cyber Defense Shield Animation
                </span>
                <p className="text-[11px] text-[#A09890]">Interactive WebGL 3D shield and threat particle mesh</p>
              </div>
              <button
                onClick={() => onUpdateSettings({ ...settings, enable3dBackground: !settings.enable3dBackground })}
                className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${
                  settings.enable3dBackground ? 'bg-[#C5A059]' : 'bg-slate-700'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                    settings.enable3dBackground ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {settings.enable3dBackground && (
              <div className="pt-2 border-t border-white/[0.04] flex items-center justify-between">
                <span className="text-[#A09890]">Particle Density:</span>
                <div className="inline-flex bg-[#0A0A0A] p-1 rounded-lg border border-white/[0.08]">
                  {(['low', 'medium', 'high'] as const).map((density) => (
                    <button
                      key={density}
                      onClick={() => onUpdateSettings({ ...settings, backgroundParticleDensity: density })}
                      className={`px-2.5 py-1 rounded text-[10px] font-mono capitalize transition-all ${
                        settings.backgroundParticleDensity === density
                          ? 'bg-[#C5A059]/20 text-[#E5C378] font-bold border border-[#C5A059]/40'
                          : 'text-[#A09890] hover:text-[#E0D8D0]'
                      }`}
                    >
                      {density}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Auto-masking Toggle */}
          <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#050505] border border-white/[0.06]">
            <div className="space-y-0.5">
              <span className="font-bold text-[#E0D8D0]">Auto PII Redaction</span>
              <p className="text-[11px] text-[#A09890]">Mask phone numbers, card numbers & OTPs by default</p>
            </div>
            <button
              onClick={() => onUpdateSettings({ ...settings, autoMaskPii: !settings.autoMaskPii })}
              className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${
                settings.autoMaskPii ? 'bg-[#C5A059]' : 'bg-slate-700'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  settings.autoMaskPii ? 'translate-x-4' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Purge History Button */}
          <div className="pt-2">
            {confirmPurge ? (
              <div className="p-3 rounded-xl bg-red-950/60 border border-red-500/50 space-y-2 text-center animate-in fade-in">
                <p className="text-[11px] text-red-200 font-semibold">
                  Permanently delete all local scan audit records?
                </p>
                <div className="flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onClearAllHistory();
                      setConfirmPurge(false);
                      onClose();
                    }}
                    className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white font-bold text-xs transition-colors"
                  >
                    Yes, Delete Everything
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmPurge(false)}
                    className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[#E0D8D0] text-xs transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmPurge(true)}
                className="w-full flex items-center justify-center gap-2 p-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-300 border border-red-500/30 transition-all font-semibold"
              >
                <Trash2 className="w-4 h-4" />
                <span>Purge All Local Scan History</span>
              </button>
            )}
          </div>

        </div>

        {/* Modal Footer */}
        <div className="pt-2 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#C5A059] to-[#E5C378] hover:from-[#B8924B] hover:to-[#D8B66B] text-[#050505] font-bold text-xs transition-all shadow-lg shadow-[#C5A059]/20"
          >
            Done
          </button>
        </div>

      </div>
    </div>
  );
};
