import React from 'react';

interface SpacecraftLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const SpacecraftLogo: React.FC<SpacecraftLogoProps> = ({
  className = '',
  size = 'md'
}) => {
  const dimensions =
    size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-12 w-12' : 'h-10 w-10';

  return (
    <div className={`relative inline-flex items-center justify-center shrink-0 group ${className}`}>
      {/* Subtle Monochrome Studio Shadow */}
      <div className="absolute -inset-1 rounded-2xl bg-black/10 blur-md opacity-30 group-hover:opacity-60 transition-opacity duration-300" />

      {/* Crisp White Ceramic Emblem Container with Black Spacecraft */}
      <div
        className={`relative ${dimensions} rounded-xl bg-gradient-to-b from-[#ffffff] via-[#f4f4f6] to-[#e4e4e7] border border-black/20 shadow-[inset_0_1px_1px_rgba(255,255,255,1),0_6px_16px_rgba(0,0,0,0.12)] flex items-center justify-center overflow-hidden`}
      >
        <svg
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full p-1"
        >
          <defs>
            <linearGradient id="hullGradInv" x1="24" y1="6" x2="24" y2="38" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#000000" />
              <stop offset="55%" stopColor="#27272A" />
              <stop offset="100%" stopColor="#52525B" />
            </linearGradient>
            <linearGradient id="wingGradInv" x1="10" y1="20" x2="38" y2="34" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#18181B" />
              <stop offset="100%" stopColor="#52525B" />
            </linearGradient>
            <linearGradient id="thrusterGradInv" x1="24" y1="33" x2="24" y2="44" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#000000" />
              <stop offset="60%" stopColor="#71717A" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Dashed Orbital Trajectory Ring */}
          <circle
            cx="24"
            cy="24"
            r="20"
            stroke="#000000"
            strokeOpacity="0.28"
            strokeWidth="1"
            strokeDasharray="3 3"
          />

          {/* Minimal Star Dots */}
          <circle cx="9" cy="12" r="1" fill="#000000" fillOpacity="0.65" />
          <circle cx="39" cy="14" r="0.9" fill="#000000" fillOpacity="0.75" />
          <circle cx="37" cy="36" r="0.8" fill="#52525B" fillOpacity="0.75" />

          {/* Thruster Plume */}
          <path d="M21 34L24 43.5L27 34H21Z" fill="url(#thrusterGradInv)" />

          {/* Delta Wings */}
          <path
            d="M24 14L37 30.5L32.5 33L24 28.5L15.5 33L11 30.5L24 14Z"
            fill="url(#wingGradInv)"
            fillOpacity="0.92"
          />

          {/* Main Fuselage */}
          <path
            d="M24 6.5C27.2 12 28.8 19.5 28.2 31.5L24 34L19.8 31.5C19.2 19.5 20.8 12 24 6.5Z"
            fill="url(#hullGradInv)"
            stroke="#000000"
            strokeOpacity="0.7"
            strokeWidth="0.75"
          />

          {/* Twin Engine Pods */}
          <rect x="18.2" y="30.5" width="2.8" height="4" rx="1" fill="#FFFFFF" stroke="#000000" strokeWidth="0.7" />
          <rect x="27" y="30.5" width="2.8" height="4" rx="1" fill="#FFFFFF" stroke="#000000" strokeWidth="0.7" />

          {/* Cockpit Visor */}
          <ellipse cx="24" cy="17.5" rx="2.1" ry="3.2" fill="#FFFFFF" stroke="#000000" strokeWidth="1" />
          <ellipse cx="23.4" cy="16.5" rx="0.7" ry="1.3" fill="#000000" fillOpacity="0.85" />
        </svg>
      </div>
    </div>
  );
};
