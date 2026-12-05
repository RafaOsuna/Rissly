import React from 'react';

/**
 * Minimalist circular Rissly logo: vibrant gradient disc with a clean editorial RSS pulse.
 */
export default function RisslyLogo({ size = 32, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Rissly logo"
    >
      <defs>
        <linearGradient id="risslyCircleGrad" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="var(--color-orange-500, #f97316)" />
          <stop offset="100%" stopColor="var(--color-amber-500, #f59e0b)" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="30" fill="url(#risslyCircleGrad)" />
      {/* Clean geometric RSS dot */}
      <circle cx="22" cy="42" r="4.5" fill="white" />
      {/* Inner signal wave */}
      <path
        d="M22 29.5C28.9036 29.5 34.5 35.0964 34.5 42"
        stroke="white"
        strokeWidth="5"
        strokeLinecap="round"
      />
      {/* Outer signal wave */}
      <path
        d="M22 18.5C34.9787 18.5 45.5 29.0213 45.5 42"
        stroke="white"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </svg>
  );
}
