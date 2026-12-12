import React, { useState } from 'react';

interface IrgasLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  customLogoUrl?: string | null;
  showText?: boolean;
}

export const IrgasLogo: React.FC<IrgasLogoProps> = ({
  className = '',
  size = 'md',
  customLogoUrl,
  showText = false,
}) => {
  const [imgError, setImgError] = useState(false);

  const sizeMap = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16',
    xl: 'w-24 h-24',
    '2xl': 'w-36 h-36',
  };

  const imageSrc = customLogoUrl || '/assets/logo.png';

  return (
    <div className={`relative inline-flex items-center justify-center shrink-0 ${className}`}>
      {!imgError ? (
        <img
          src={imageSrc}
          alt="IRGAS FC Logo"
          onError={() => setImgError(true)}
          className={`${sizeMap[size]} object-contain drop-shadow-[0_4px_14px_rgba(0,0,0,0.65)] transition-transform duration-300 hover:scale-105`}
        />
      ) : (
        /* Fallback authentic vector SVG shield crest if image asset is unavailable */
        <svg
          viewBox="0 0 280 320"
          className={`${sizeMap[size]} drop-shadow-[0_8px_20px_rgba(14,165,233,0.35)] transition-transform duration-300`}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="goldGradFallback" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="30%" stopColor="#d97706" />
              <stop offset="70%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
            <linearGradient id="navyGradFallback" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#081433" />
              <stop offset="60%" stopColor="#0a1945" />
              <stop offset="100%" stopColor="#050e26" />
            </linearGradient>
          </defs>

          {/* Shield Border */}
          <path
            d="M 140 12 C 160 20, 185 24, 205 18 C 220 30, 230 45, 235 70 C 235 155, 205 230, 140 295 C 75 230, 45 155, 45 70 C 50 45, 60 30, 75 18 C 95 24, 120 20, 140 12 Z"
            fill="url(#goldGradFallback)"
            stroke="#78350f"
            strokeWidth="3"
          />

          {/* Inner Shield */}
          <path
            d="M 140 22 C 158 28, 180 32, 198 26 C 210 36, 220 50, 224 72 C 224 150, 196 220, 140 280 C 84 220, 56 150, 56 72 C 60 50, 70 36, 82 26 C 100 32, 122 28, 140 22 Z"
            fill="url(#navyGradFallback)"
          />

          {/* Top 3 Stars */}
          <g fill="url(#goldGradFallback)" transform="translate(140, 48)">
            <path d="M 0 -10 L 2.5 -3 L 9.5 -3 L 4 1.5 L 6 8.5 L 0 4.5 L -6 8.5 L -4 1.5 L -9.5 -3 L -2.5 -3 Z" />
            <path d="M -16 -4 L -14 1 L -9 1 L -13 4 L -11.5 9 L -16 6 L -20.5 9 L -19 4 L -23 1 L -18 1 Z" transform="scale(0.7)" />
            <path d="M 16 -4 L 18 1 L 23 1 L 19 4 L 20.5 9 L 16 6 L 11.5 9 L 13 4 L 9 1 L 14 1 Z" transform="scale(0.7)" />
          </g>

          <text x="92" y="56" fill="url(#goldGradFallback)" fontSize="22" fontWeight="bold" fontFamily="'Teko', sans-serif" textAnchor="middle">F</text>
          <text x="188" y="56" fill="url(#goldGradFallback)" fontSize="22" fontWeight="bold" fontFamily="'Teko', sans-serif" textAnchor="middle">C</text>

          {/* 20 11 */}
          <rect x="88" y="70" width="104" height="19" rx="3" fill="url(#goldGradFallback)" stroke="#78350f" strokeWidth="1" />
          <text x="140" y="84" fill="#0a1945" fontSize="14" fontWeight="800" fontFamily="'Teko', sans-serif" letterSpacing="4" textAnchor="middle">20 11</text>

          {/* Ribbon */}
          <path d="M 30 110 L 250 110 L 240 145 L 40 145 Z" fill="url(#goldGradFallback)" stroke="#78350f" strokeWidth="2" />
          <text x="140" y="139" fill="#061233" fontSize="36" fontWeight="900" fontFamily="'Teko', sans-serif" letterSpacing="4" textAnchor="middle">IRGAS</text>
          <text x="140" y="163" fill="url(#goldGradFallback)" fontSize="11" fontWeight="700" fontFamily="'Plus Jakarta Sans', sans-serif" letterSpacing="2.5" textAnchor="middle">DADAP GG ASSOY</text>

          {/* Bottom ball */}
          <circle cx="140" cy="235" r="20" stroke="url(#goldGradFallback)" strokeWidth="2.5" fill="none" />
        </svg>
      )}

      {showText && (
        <div className="ml-3 text-left">
          <div className="font-['Teko'] text-2xl font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-500 leading-tight">
            IRGAS FC
          </div>
          <div className="text-[10px] text-sky-400 font-bold tracking-widest uppercase">
            Dadap Gg Assoy • Est 2011
          </div>
        </div>
      )}
    </div>
  );
};
