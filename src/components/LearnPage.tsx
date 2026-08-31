/**
 * ScamShield AI — Scam Knowledge Hub & Encyclopedia
 */

import React, { useState } from 'react';
import {
  BookOpen,
  Search,
  Briefcase,
  Landmark,
  ShoppingBag,
  ShieldAlert,
  TrendingUp,
  Package,
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';
import { SCAM_CATEGORIES } from '../data/scamLibrary';
import { ScamCategory } from '../types';

export const LearnPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ScamCategory | null>(SCAM_CATEGORIES[0]);

  const filteredCategories = SCAM_CATEGORIES.filter(cat =>
    cat.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cat.desc.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cat.tags.some(t => t.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const getCategoryIcon = (icon: string) => {
    switch (icon) {
      case 'Briefcase': return <Briefcase className="w-5 h-5 text-[#C5A059]" />;
      case 'Landmark': return <Landmark className="w-5 h-5 text-[#E5C378]" />;
      case 'ShoppingBag': return <ShoppingBag className="w-5 h-5 text-rose-400" />;
      case 'ShieldAlert': return <ShieldAlert className="w-5 h-5 text-red-400" />;
      case 'TrendingUp': return <TrendingUp className="w-5 h-5 text-emerald-400" />;
      case 'Package': return <Package className="w-5 h-5 text-amber-400" />;
      default: return <BookOpen className="w-5 h-5 text-[#C5A059]" />;
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] pb-24 pt-8 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-8 animate-in fade-in duration-300">
      
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#C5A059]/10 border border-[#C5A059]/30 text-[#E5C378] text-xs font-semibold uppercase tracking-wider">
          <BookOpen className="w-3.5 h-3.5" />
          Fraud Knowledge Base
        </div>
        <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-[#F3EFEA]">
          Scam Defense Encyclopedia
        </h1>
        <p className="text-xs sm:text-sm text-[#A09890]">
          Learn the anatomical patterns, deceptive psychological triggers, and technical red flags of widespread cyber fraud.
        </p>

        {/* Search Bar */}
        <div className="relative max-w-md mx-auto pt-2">
          <Search className="w-4 h-4 text-[#A09890] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search scam types, e.g. 'Telegram job', 'KYC', 'Courier'..."
            className="w-full pl-10 pr-4 py-2.5 bg-[#0A0A0A] border border-white/[0.1] rounded-xl text-xs sm:text-sm text-[#E0D8D0] placeholder:text-[#6E665E] focus:outline-none focus:border-[#C5A059]/50"
          />
        </div>
      </div>

      {/* Main 2-Column Explorer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Category Selection List */}
        <div className="lg:col-span-5 space-y-2.5">
          <h3 className="text-xs font-mono uppercase tracking-wider text-[#A09890] px-1 mb-2">
            Categories ({filteredCategories.length})
          </h3>

          {filteredCategories.map((cat) => {
            const isSelected = selectedCategory?.id === cat.id;

            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat)}
                className={`w-full text-left p-4 rounded-xl border transition-all flex items-start gap-3.5 ${
                  isSelected
                    ? 'bg-gradient-to-r from-[#1A140B] to-[#0D0D0D] border-[#C5A059]/50 shadow-lg shadow-[#C5A059]/10'
                    : 'bg-[#0A0A0A]/90 hover:bg-[#121212] border-white/[0.06]'
                }`}
              >
                <div className={`p-2 rounded-lg shrink-0 ${isSelected ? 'bg-[#C5A059]/20' : 'bg-white/[0.04]'}`}>
                  {getCategoryIcon(cat.icon)}
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className={`text-xs sm:text-sm font-bold truncate ${isSelected ? 'text-[#E5C378]' : 'text-[#E0D8D0]'}`}>
                    {cat.title}
                  </h4>
                  <p className="text-xs text-[#A09890] line-clamp-2 mt-0.5 leading-relaxed">
                    {cat.desc}
                  </p>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {cat.tags.slice(0, 2).map((t, idx) => (
                      <span key={idx} className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/[0.04] text-[#A09890] border border-white/[0.04]">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
                <ChevronRight className={`w-4 h-4 shrink-0 mt-1 transition-transform ${isSelected ? 'text-[#C5A059] translate-x-1' : 'text-[#6E665E]'}`} />
              </button>
            );
          })}
        </div>

        {/* Right Detail Panel */}
        <div className="lg:col-span-7 rounded-2xl bg-[#0A0A0A]/95 border border-white/[0.08] p-6 sm:p-7 backdrop-blur-xl space-y-6 shadow-xl">
          {selectedCategory ? (
            <>
              <div className="flex items-start gap-4 pb-4 border-b border-white/[0.06]">
                <div className="p-3 rounded-xl bg-[#C5A059]/10 border border-[#C5A059]/20 shrink-0">
                  {getCategoryIcon(selectedCategory.icon)}
                </div>
                <div>
                  <h2 className="font-heading text-lg sm:text-xl font-bold text-[#F3EFEA]">
                    {selectedCategory.title}
                  </h2>
                  <p className="text-xs text-[#C8C0B8] mt-1 leading-relaxed">
                    {selectedCategory.detail}
                  </p>
                </div>
              </div>

              {/* Real World Lure Sample */}
              <div className="space-y-2">
                <span className="text-[11px] font-mono text-[#C5A059] uppercase tracking-wider font-bold">
                  Typical Bait Quote:
                </span>
                <div className="p-3.5 rounded-xl bg-[#050505] border-l-2 border-[#C5A059] text-xs font-mono text-[#E5C378] italic leading-relaxed">
                  {selectedCategory.realExample}
                </div>
              </div>

              {/* Red Flags Checklist */}
              <div className="space-y-2.5">
                <h4 className="text-xs font-bold text-[#E0D8D0] uppercase tracking-wider flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                  Hallmark Red Flags
                </h4>
                <div className="space-y-2">
                  {selectedCategory.redFlags.map((flag, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 p-2.5 rounded-lg bg-red-500/[0.04] border border-red-500/15 text-xs text-[#D0C8C0]">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-400 shrink-0 mt-1.5" />
                      <span>{flag}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Prevention Rules */}
              <div className="space-y-2.5">
                <h4 className="text-xs font-bold text-[#E0D8D0] uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  How to Protect Yourself
                </h4>
                <div className="space-y-2">
                  {selectedCategory.prevention.map((prev, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 p-2.5 rounded-lg bg-emerald-500/[0.04] border border-emerald-500/15 text-xs text-[#D0C8C0]">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{prev}</span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="text-center py-20 text-[#A09890]">
              Select a scam category from the list to view detailed threat analysis.
            </div>
          )}
        </div>

      </div>

    </div>
  );
};
