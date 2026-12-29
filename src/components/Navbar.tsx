import React, { useState, useEffect } from 'react';
import { Menu, X, Settings as SettingsIcon } from 'lucide-react';
import { PageId } from '../types';
import { BrandLogo } from './BrandLogo';

interface NavbarProps {
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
  onJumpToSection: (sectionId: string) => void;
  onOpenSettings: () => void;
  onOpenChatbot?: () => void;
  isAiOnline?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentPage,
  onNavigate,
  onJumpToSection,
  onOpenSettings,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const links: Array<{
    key: string;
    label: string;
    active: boolean;
    onClick: () => void;
  }> = [
    {
      key: 'home',
      label: 'Home',
      active: currentPage === 'home',
      onClick: () => {
        onNavigate('home');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
    },
    {
      key: 'how',
      label: 'How It Works',
      active: currentPage === 'how',
      onClick: () => onJumpToSection('how'),
    },
    {
      key: 'protection',
      label: 'Protection',
      active: false,
      onClick: () => onJumpToSection('threats'),
    },
    {
      key: 'analyze',
      label: 'Analyze',
      active: currentPage === 'report',
      onClick: () => onJumpToSection('analyze'),
    },
    {
      key: 'about',
      label: 'About',
      active: currentPage === 'privacy',
      onClick: () => onJumpToSection('about'),
    },
  ];

  const handleLinkClick = (fn: () => void) => {
    fn();
    setMobileMenuOpen(false);
  };

  const solidHeader = scrolled || currentPage !== 'home' || mobileMenuOpen;

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-colors duration-300 ${
        solidHeader
          ? 'bg-[#05080f]/94 border-b border-slate-200/10'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-6">
        {/* Zone 1: Brand Identity */}
        <button
          onClick={() => {
            onNavigate('home');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="flex items-center shrink-0 focus:outline-none cursor-pointer"
          aria-label="ScamShield Homepage"
        >
          <BrandLogo size="md" />
        </button>

        {/* Zone 2: Minimal Single-Line Navigation */}
        <nav className="hidden md:flex items-center gap-7 lg:gap-8" aria-label="Primary">
          {links.map((link) => (
            <button
              key={link.key}
              onClick={link.onClick}
              className={`relative py-2 text-[13px] font-medium tracking-tight whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                link.active ? 'text-white' : 'text-[#94a3b8] hover:text-white'
              }`}
            >
              {link.label}
              {link.active && (
                <span className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#3b82f6]" />
              )}
            </button>
          ))}
        </nav>

        {/* Zone 3: Single Primary Action + subtle preferences */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={onOpenSettings}
            id="nav-settings-btn"
            aria-label="Open Settings"
            className="hidden sm:inline-flex items-center justify-center w-9 h-9 text-[#94a3b8] hover:text-white border border-slate-200/12 hover:border-slate-200/30 transition-colors cursor-pointer shrink-0"
          >
            <SettingsIcon className="w-4 h-4" />
          </button>

          <button
            onClick={() => onJumpToSection('analyze')}
            id="nav-analyze-cta"
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 bg-[#e2e8f0] hover:bg-white text-[#04060a] text-[13px] font-semibold tracking-tight whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            Analyze Content
          </button>

          <button
            onClick={() => setMobileMenuOpen((v) => !v)}
            id="mobile-menu-toggle-btn"
            aria-label="Toggle menu"
            className="md:hidden inline-flex items-center justify-center w-9 h-9 text-[#cbd5e1] border border-slate-200/15 cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#05080f] border-b border-slate-200/10 px-5 py-5 space-y-1">
          {links.map((link) => (
            <button
              key={link.key}
              onClick={() => handleLinkClick(link.onClick)}
              className={`w-full text-left py-3 px-2 text-sm font-medium border-b border-slate-200/[0.06] cursor-pointer ${
                link.active ? 'text-[#60a5fa]' : 'text-[#cbd5e1]'
              }`}
            >
              {link.label}
            </button>
          ))}
          <div className="pt-4 flex flex-col gap-2.5">
            <button
              onClick={() => handleLinkClick(() => onJumpToSection('analyze'))}
              className="w-full py-3 bg-[#e2e8f0] text-[#04060a] text-sm font-semibold cursor-pointer"
            >
              Analyze Content
            </button>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={() => handleLinkClick(() => onNavigate('dashboard'))}
                className="py-2.5 border border-slate-200/15 text-[#cbd5e1] text-xs font-medium cursor-pointer"
              >
                History
              </button>
              <button
                onClick={() => handleLinkClick(onOpenSettings)}
                className="py-2.5 border border-slate-200/15 text-[#cbd5e1] text-xs font-medium cursor-pointer"
              >
                Settings
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
