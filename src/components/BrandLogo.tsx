import React from 'react';

const LOGO_SRC = '/assets/aistudio/scam-sheild-high-resolution-logo_cbfd66a7.png';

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
  const fullSizeMap = {
    sm: 'h-5',
    md: 'h-6 sm:h-[26px]',
    lg: 'h-8',
    xl: 'h-10',
  };

  const iconSizeMap = {
    sm: 'w-7 h-7',
    md: 'w-9 h-9',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16',
  };

  if (!showText) {
    return (
      <div
        className={`relative shrink-0 overflow-hidden rounded-lg select-none group ${iconSizeMap[size] || iconSizeMap.md} ${className}`}
      >
        <img
          src={LOGO_SRC}
          alt="ScamShield"
          draggable={false}
          className="absolute max-w-none max-h-none w-[1000%] h-[1000%] -left-[127%] -top-[445.5%] invert contrast-[1.12] mix-blend-screen group-hover:brightness-110 transition-all duration-300"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative inline-block aspect-[1416/182] shrink-0 overflow-hidden select-none group ${fullSizeMap[size] || fullSizeMap.md} ${className}`}
    >
      <img
        src={LOGO_SRC}
        alt="ScamShield"
        draggable={false}
        className="absolute max-w-none max-h-none w-[141.24%] h-[1098.9%] -left-[18.08%] -top-[494.51%] invert contrast-[1.12] mix-blend-screen group-hover:brightness-110 transition-all duration-300"
      />
    </div>
  );
};

