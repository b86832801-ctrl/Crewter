import React, { useState } from 'react';
import { ArtworkTheme } from '../types/crew';

interface MediaArtworkProps {
  src?: string;
  alt: string;
  theme: ArtworkTheme;
  label?: string;
  sublabel?: string;
  className?: string;
  imageClassName?: string;
  variant?: 'landscape' | 'vertical' | 'banner';
}

const THEME_STYLES: Record<
  ArtworkTheme,
  { bg: string; glowA: string; glowB: string; stroke: string }
> = {
  'midnight-ember': {
    bg: 'from-[#1B1717] via-[#2C1814] to-[#111113]',
    glowA: 'rgba(255, 77, 45, 0.32)',
    glowB: 'rgba(251, 146, 60, 0.16)',
    stroke: 'rgba(255, 255, 255, 0.08)',
  },
  'forest-mist': {
    bg: 'from-[#0E1F1D] via-[#173532] to-[#0B1413]',
    glowA: 'rgba(45, 212, 191, 0.24)',
    glowB: 'rgba(148, 163, 184, 0.14)',
    stroke: 'rgba(255, 255, 255, 0.08)',
  },
  'cobalt-studio': {
    bg: 'from-[#0E162B] via-[#172554] to-[#090D18]',
    glowA: 'rgba(59, 130, 246, 0.28)',
    glowB: 'rgba(56, 189, 248, 0.14)',
    stroke: 'rgba(255, 255, 255, 0.08)',
  },
  'sand-terracotta': {
    bg: 'from-[#2A1D16] via-[#4C2C1E] to-[#19120E]',
    glowA: 'rgba(245, 158, 11, 0.28)',
    glowB: 'rgba(234, 88, 12, 0.2)',
    stroke: 'rgba(255, 255, 255, 0.09)',
  },
  'obsidian-gold': {
    bg: 'from-[#181611] via-[#2E2615] to-[#0F0E0B]',
    glowA: 'rgba(234, 179, 8, 0.24)',
    glowB: 'rgba(217, 119, 6, 0.16)',
    stroke: 'rgba(255, 255, 255, 0.08)',
  },
  'slate-horizon': {
    bg: 'from-[#111827] via-[#1E293B] to-[#0A0F1A]',
    glowA: 'rgba(96, 165, 250, 0.24)',
    glowB: 'rgba(245, 158, 11, 0.16)',
    stroke: 'rgba(255, 255, 255, 0.08)',
  },
  'crimson-velvet': {
    bg: 'from-[#211017] via-[#3F1624] to-[#120A0E]',
    glowA: 'rgba(244, 63, 94, 0.28)',
    glowB: 'rgba(251, 146, 60, 0.14)',
    stroke: 'rgba(255, 255, 255, 0.08)',
  },
  'jade-minimal': {
    bg: 'from-[#111E18] via-[#1B3328] to-[#0C1410]',
    glowA: 'rgba(52, 211, 153, 0.24)',
    glowB: 'rgba(217, 249, 157, 0.12)',
    stroke: 'rgba(255, 255, 255, 0.08)',
  },
};

export const MediaArtwork: React.FC<MediaArtworkProps> = ({
  src,
  alt,
  theme,
  label,
  sublabel,
  className = '',
  imageClassName = '',
  variant = 'landscape',
}) => {
  const [imgError, setImgError] = useState(false);
  const style = THEME_STYLES[theme] || THEME_STYLES['slate-horizon'];

  if (src && !imgError) {
    return (
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`w-full h-full object-cover ${imageClassName}`}
      />
    );
  }

  return (
    <div
      className={`relative w-full h-full overflow-hidden bg-gradient-to-br ${style.bg} ${className}`}
      aria-label={alt}
    >
      {/* Subtle atmospheric lighting orbs */}
      <div
        className="absolute -top-1/4 -right-1/4 w-3/4 h-3/4 rounded-full blur-3xl opacity-90"
        style={{ background: style.glowA }}
      />
      <div
        className="absolute -bottom-1/3 -left-1/4 w-3/4 h-3/4 rounded-full blur-3xl opacity-80"
        style={{ background: style.glowB }}
      />

      {/* Crisp geometric framing lines */}
      <svg
        className="absolute inset-0 w-full h-full opacity-70"
        viewBox={variant === 'vertical' ? '0 0 360 640' : '0 0 640 360'}
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        {variant === 'vertical' ? (
          <>
            <circle cx="180" cy="250" r="112" stroke={style.stroke} strokeWidth="1.2" />
            <circle cx="180" cy="250" r="68" stroke={style.stroke} strokeWidth="1" />
            <line x1="40" y1="250" x2="320" y2="250" stroke={style.stroke} strokeWidth="1" />
            <line x1="180" y1="90" x2="180" y2="410" stroke={style.stroke} strokeWidth="1" />
          </>
        ) : (
          <>
            <circle cx="470" cy="180" r="120" stroke={style.stroke} strokeWidth="1.2" />
            <circle cx="470" cy="180" r="72" stroke={style.stroke} strokeWidth="1" />
            <line x1="40" y1="180" x2="600" y2="180" stroke={style.stroke} strokeWidth="1" />
            <line x1="470" y1="30" x2="470" y2="330" stroke={style.stroke} strokeWidth="1" />
          </>
        )}
      </svg>

      {/* Editorial typographic focal caption */}
      {label && variant !== 'banner' && (
        <div
          className={`absolute inset-0 flex flex-col justify-end p-5 ${
            variant === 'vertical' ? 'pb-36 justify-center items-center text-center' : ''
          }`}
        >
          <p
            className={`font-display font-semibold tracking-tight text-white/95 text-balance ${
              variant === 'vertical' ? 'text-2xl sm:text-3xl max-w-[260px]' : 'text-xl sm:text-2xl max-w-[80%]'
            }`}
          >
            {label}
          </p>
          {sublabel && (
            <p className="mt-1.5 text-xs sm:text-sm text-white/70 tracking-wide">
              {sublabel}
            </p>
          )}
        </div>
      )}
    </div>
  );
};
