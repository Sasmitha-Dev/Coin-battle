import React from 'react';
import { Gamepad2 } from 'lucide-react';

/**
 * Renders a rich, rounded-square branded game icon tile for each supported game.
 */
const GameIcon = ({ gameId, size = 18 }) => {
  switch (gameId) {
    case 'valorant':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true" style={{ flexShrink: 0, borderRadius: '6px' }}>
          <rect width="32" height="32" rx="7" fill="#18181B" />
          <rect x="0.5" y="0.5" width="31" height="31" rx="6.5" stroke="#FF4655" strokeOpacity="0.45" />
          <path d="M6.5 9.5L15 22.5H10.2L6.5 16.7V9.5Z" fill="#FF4655" />
          <path d="M25.5 9.5L17 22.5H21.8L25.5 16.7V9.5Z" fill="#FF4655" />
          <path d="M16 18.2L13.2 13.5H18.8L16 18.2Z" fill="#FFFFFF" />
        </svg>
      );

    case 'cs2':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true" style={{ flexShrink: 0, borderRadius: '6px' }}>
          <defs>
            <linearGradient id="cs2-bg" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#1E293B" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>
          </defs>
          <rect width="32" height="32" rx="7" fill="url(#cs2-bg)" />
          <rect x="0.5" y="0.5" width="31" height="31" rx="6.5" stroke="#F59E0B" strokeOpacity="0.5" />
          <circle cx="16" cy="16" r="8.5" stroke="#F59E0B" strokeWidth="2.2" />
          <path d="M16 5V10M16 22V27M5 16H10M22 16H27" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="16" cy="16" r="2.2" fill="#FFFFFF" />
        </svg>
      );

    case 'lol':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true" style={{ flexShrink: 0, borderRadius: '6px' }}>
          <defs>
            <linearGradient id="lol-bg" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#172554" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>
          </defs>
          <rect width="32" height="32" rx="7" fill="url(#lol-bg)" />
          <rect x="0.5" y="0.5" width="31" height="31" rx="6.5" stroke="#3B82F6" strokeOpacity="0.5" />
          <path d="M10.5 7.5H15V20.5H22.5V24.5H10.5V7.5Z" fill="#FBBF24" />
          <path d="M17.5 7.5L22.5 12.5L20 15L17.5 12.5V7.5Z" fill="#60A5FA" />
        </svg>
      );

    case 'rocket-league':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true" style={{ flexShrink: 0, borderRadius: '6px' }}>
          <defs>
            <linearGradient id="rl-bg" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0284C7" />
              <stop offset="100%" stopColor="#1E3A8A" />
            </linearGradient>
          </defs>
          <rect width="32" height="32" rx="7" fill="url(#rl-bg)" />
          <path d="M16 6L24 9.5V16.2C24 20.8 20.4 24.4 16 26C11.6 24.4 8 20.8 8 16.2V9.5L16 6Z" fill="#0F172A" stroke="#FFFFFF" strokeWidth="1.8" />
          <circle cx="16" cy="16" r="3.6" fill="#38BDF8" />
          <path d="M12.5 16H19.5" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );

    case 'apex':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true" style={{ flexShrink: 0, borderRadius: '6px' }}>
          <rect width="32" height="32" rx="7" fill="#DC2626" />
          <path d="M16 6.5L7 24.5H12.2L16 16.2L19.8 24.5H25L16 6.5Z" fill="#FFFFFF" />
          <path d="M13 21.5H19L16 16.5L13 21.5Z" fill="#DC2626" />
        </svg>
      );

    case 'fortnite':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true" style={{ flexShrink: 0, borderRadius: '6px' }}>
          <defs>
            <linearGradient id="fn-bg" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#7C3AED" />
              <stop offset="100%" stopColor="#4F46E5" />
            </linearGradient>
          </defs>
          <rect width="32" height="32" rx="7" fill="url(#fn-bg)" />
          <path d="M10.5 7H22V11.5H15.2V14.5H20.2V18.5H15.2V25H10.5V7Z" fill="#FFFFFF" />
        </svg>
      );

    case 'all':
    default:
      return (
        <span
          style={{
            width: size,
            height: size,
            borderRadius: '6px',
            background: '#0F172A',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Gamepad2 size={Math.max(11, Math.round(size * 0.65))} color="#FF6B00" aria-hidden="true" />
        </span>
      );
  }
};

export default GameIcon;
