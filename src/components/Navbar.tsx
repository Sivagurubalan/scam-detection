/**
 * ScamShield AI — Ultra-Dark Frosted Glass Navigation Bar
 */

import React, { useState } from 'react';
import {
  ScanSearch,
  LayoutDashboard,
  BookOpen,
  ShieldAlert,
  Cpu,
  Lock,
  Settings as SettingsIcon,
  Menu,
  X,
  Sparkles,
} from 'lucide-react';
import { PageId } from '../types';
import { BrandLogo } from './BrandLogo';

interface NavbarProps {
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
  onOpenSettings: () => void;
  onOpenChatbot?: () => void;
  isAiOnline?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentPage,
  onNavigate,
  onOpenSettings,
  onOpenChatbot,
  isAiOnline = true,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    {
      id: 'home' as PageId,
      label: 'Analyze',
      icon: ScanSearch,
    },
    {
      id: 'dashboard' as PageId,
      label: 'Threat Dashboard',
      icon: LayoutDashboard,
    },
    {
      id: 'learn' as PageId,
      label: 'Scam Hub',
      icon: BookOpen,
    },
    {
      id: 'emergency' as PageId,
      label: 'Emergency',
      icon: ShieldAlert,
      isEmergency: true,
    },
    {
      id: 'how' as PageId,
      label: 'How It Works',
      icon: Cpu,
    },
    {
      id: 'privacy' as PageId,
      label: 'Privacy',
      icon: Lock,
    },
  ];

  const handleItemClick = (page: PageId) => {
    onNavigate(page);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/[0.08] bg-[#050505]/80 backdrop-blur-2xl transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        
        {/* Brand Identity / Shield Logo */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate('home')}
            className="flex items-center gap-3 text-left group focus:outline-none"
            aria-label="ScamShield AI Homepage"
          >
            <BrandLogo size="md" />
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="font-heading font-bold text-base sm:text-lg tracking-tight text-[#F3EFEA] group-hover:text-[#E5C378] transition-colors">
                  ScamShield
                </span>
                <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-[#C5A059]/20 text-[#E5C378] border border-[#C5A059]/40 tracking-wider">
                  AI DEFENSE
                </span>
              </div>
              <span className="text-[10px] text-[#A09890] font-sans tracking-tight hidden sm:block">
                Multimodal Fraud & Deepfake Threat Intelligence
              </span>
            </div>
          </button>

          {/* Engine Status Indicator */}
          <div className="hidden xl:flex items-center gap-1.5 pl-3 border-l border-white/[0.08]">
            <span className="relative flex h-2 w-2">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                isAiOnline ? 'bg-emerald-400' : 'bg-amber-400'
              }`} />
              <span className={`relative inline-flex rounded-full h-2 w-2 ${
                isAiOnline ? 'bg-emerald-500' : 'bg-amber-500'
              }`} />
            </span>
            <span className="text-[11px] font-mono text-[#A09890]">
              {isAiOnline ? 'NVIDIA NIM + GEMINI ACTIVE' : 'HEURISTIC MATRIX ACTIVE'}
            </span>
          </div>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-1 p-1 bg-white/[0.03] border border-white/[0.08] rounded-2xl">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;

            if (item.isEmergency) {
              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  id={`nav-link-${item.id}`}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200 ${
                    isActive
                      ? 'bg-red-500/25 text-red-300 border border-red-500/50 shadow-sm shadow-red-900/30'
                      : 'text-red-400 hover:text-red-300 hover:bg-red-500/10'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            }

            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                id={`nav-link-${item.id}`}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-[#C5A059]/20 text-[#F5E4B5] border border-[#C5A059]/40 shadow-sm shadow-[#C5A059]/15'
                    : 'text-[#A09890] hover:text-[#F3EFEA] hover:bg-white/[0.05]'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#C5A059]' : 'text-[#A09890]'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Actions: Protocol Advisor & Settings */}
        <div className="flex items-center gap-2">
          {onOpenChatbot && (
            <button
              onClick={onOpenChatbot}
              id="nav-gemini-advisor-btn"
              aria-label="Open Gemini Protocol Advisor"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-black bg-gradient-to-r from-[#C5A059] to-[#E5C378] hover:from-[#D8B469] hover:to-[#F2DFA7] transition-all duration-200 shadow-md shadow-[#C5A059]/20"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Protocol Advisor</span>
            </button>
          )}

          <button
            onClick={onOpenSettings}
            id="nav-settings-btn"
            aria-label="Open Settings"
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl glass-pill text-xs font-medium text-[#E0D8D0] hover:border-[#C5A059]/40 hover:text-[#F3EFEA] transition-all duration-200"
          >
            <SettingsIcon className="w-3.5 h-3.5 text-[#A09890] hover:rotate-45 transition-transform" />
            <span className="hidden sm:inline">Settings</span>
          </button>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            id="mobile-menu-toggle-btn"
            aria-label="Toggle menu"
            className="md:hidden p-2 rounded-xl glass-pill text-[#A09890] hover:text-[#E0D8D0]"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#0C0B0A]/95 border-b border-white/[0.08] px-4 py-4 space-y-2 backdrop-blur-2xl animate-in slide-in-from-top-4 duration-200">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;

            return (
              <button
                key={item.id}
                onClick={() => handleItemClick(item.id)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-[#C5A059]/15 text-[#E5C378] border border-[#C5A059]/30'
                    : item.isEmergency
                    ? 'text-red-400 bg-red-500/10 border border-red-500/20'
                    : 'text-[#A09890] hover:bg-white/[0.04]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${item.isEmergency ? 'text-red-400' : isActive ? 'text-[#C5A059]' : 'text-[#A09890]'}`} />
                  <span>{item.label}</span>
                </div>
                {isActive && <span className="w-1.5 h-1.5 rounded-full bg-[#C5A059]" />}
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
};
