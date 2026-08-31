import React from 'react';
import { ShieldCheck, Lock, Sparkles, ShieldAlert } from 'lucide-react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  showText = true,
  className = '',
}) => {
  const sizeMap = {
    sm: { box: 'w-7 h-7', icon: 16, text: 'text-sm', sub: 'text-[9px]' },
    md: { box: 'w-9 h-9', icon: 20, text: 'text-base', sub: 'text-[10px]' },
    lg: { box: 'w-12 h-12', icon: 26, text: 'text-xl', sub: 'text-xs' },
    xl: { box: 'w-16 h-16', icon: 34, text: 'text-2xl', sub: 'text-xs' },
  };

  const currentSize = sizeMap[size] || sizeMap.md;

  return (
    <div className={`inline-flex items-center gap-3 select-none group ${className}`}>
      {/* Dynamic Multi-Layered Glass Shield Insignia */}
      <div className={`relative ${currentSize.box} shrink-0 flex items-center justify-center`}>
        {/* Ambient Glow */}
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-[#C5A059] via-[#D4AF37] to-[#E5C378] opacity-25 blur-md group-hover:opacity-50 transition-opacity duration-500" />

        {/* Outer Shield Frame */}
        <div className="relative w-full h-full rounded-xl bg-[#0C0B0A] border border-[#C5A059]/40 p-1 flex items-center justify-center overflow-hidden shadow-lg shadow-black/80 backdrop-blur-xl group-hover:border-[#E5C378] transition-all duration-300">
          
          {/* Animated Cyber Grid Matrix */}
          <div className="absolute inset-0 cyber-grid-dense opacity-30" />

          {/* SVG Vector Precision Emblem */}
          <svg
            viewBox="0 0 36 36"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-full relative z-10 drop-shadow-[0_2px_8px_rgba(197,160,89,0.4)]"
          >
            <defs>
              <linearGradient id="shieldGoldGrad" x1="2" y1="2" x2="34" y2="34" gradientUnits="userSpaceOnUse">
                <stop stopColor="#F5E4B5" />
                <stop offset="0.45" stopColor="#C5A059" />
                <stop offset="0.85" stopColor="#8A6B29" />
                <stop offset="1" stopColor="#4A3812" />
              </linearGradient>
              <linearGradient id="shieldCoreGrad" x1="18" y1="6" x2="18" y2="30" gradientUnits="userSpaceOnUse">
                <stop stopColor="#E5C378" />
                <stop offset="1" stopColor="#A07830" />
              </linearGradient>
            </defs>

            {/* Outer Geometric Polygon Shield */}
            <path
              d="M18 3L30 8V17.5C30 25 24.5 30.5 18 33C11.5 30.5 6 25 6 17.5V8L18 3Z"
              fill="url(#shieldGoldGrad)"
              fillOpacity="0.18"
              stroke="url(#shieldGoldGrad)"
              strokeWidth="1.75"
              strokeLinejoin="round"
            />

            {/* Inner Core Shield */}
            <path
              d="M18 7.5L26 11.5V17.5C26 22.5 22 26.5 18 28.5C14 26.5 10 22.5 10 17.5V11.5L18 7.5Z"
              fill="#080706"
              stroke="#E5C378"
              strokeWidth="1"
              strokeOpacity="0.6"
            />

            {/* Central Precision Radar Nodes */}
            <circle cx="18" cy="18" r="4.5" fill="url(#shieldCoreGrad)" fillOpacity="0.25" stroke="#F5E4B5" strokeWidth="1.2" />
            <circle cx="18" cy="18" r="1.75" fill="#F5E4B5" />

            {/* High-Tech Optical Axis lines */}
            <line x1="18" y1="10" x2="18" y2="13" stroke="#F5E4B5" strokeWidth="1" strokeLinecap="round" />
            <line x1="18" y1="23" x2="18" y2="26" stroke="#F5E4B5" strokeWidth="1" strokeLinecap="round" />
            <line x1="10.5" y1="18" x2="13.5" y2="18" stroke="#F5E4B5" strokeWidth="1" strokeLinecap="round" />
            <line x1="22.5" y1="18" x2="25.5" y2="18" stroke="#F5E4B5" strokeWidth="1" strokeLinecap="round" />
          </svg>
        </div>

        {/* Live Sentinel Pulse Indicator */}
        <span className="absolute -top-0.5 -right-0.5 flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500 shadow-sm shadow-emerald-400" />
        </span>
      </div>

      {/* Typography & Brand Slogan */}
      {showText && (
        <div className="flex flex-col text-left">
          <div className="flex items-center gap-1.5 leading-none">
            <span className={`font-heading font-extrabold tracking-tight text-[#F3EFEA] ${currentSize.text}`}>
              SCAM<span className="text-[#E5C378] font-black">SHIELD</span>
            </span>
            <span className="px-1.5 py-0.5 rounded-full text-[9px] font-mono font-bold uppercase tracking-wider bg-[#C5A059]/15 text-[#E5C378] border border-[#C5A059]/30">
              AI
            </span>
          </div>
          <span className={`font-mono font-medium tracking-widest uppercase text-[#A09890] mt-0.5 ${currentSize.sub}`}>
            Threat Intelligence Sentinel
          </span>
        </div>
      )}
    </div>
  );
};
