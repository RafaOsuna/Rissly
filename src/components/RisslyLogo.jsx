import React from 'react';

/**
 * Custom Rissly logo combining a stylized "R" with classic RSS broadcast waves.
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
        <linearGradient id="risslyGrad" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="var(--color-orange-500, #f97316)" />
          <stop offset="100%" stopColor="var(--color-amber-500, #f59e0b)" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="url(#risslyGrad)" />
      {/* Stylized R stem + upper loop */}
      <path
        d="M18 46V18H29C34.5 18 38.5 21.5 38.5 26.5C38.5 31.5 34.5 35 29 35H18"
        stroke="white"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* RSS broadcast dot */}
      <circle cx="29" cy="45" r="3.6" fill="white" />
      {/* RSS inner arc */}
      <path
        d="M29 36.5C33.7 36.5 37.5 40.3 37.5 45"
        stroke="white"
        strokeWidth="4.2"
        strokeLinecap="round"
      />
      {/* RSS outer arc */}
      <path
        d="M29 27.5C38.7 27.5 46.5 35.3 46.5 45"
        stroke="white"
        strokeWidth="4.2"
        strokeLinecap="round"
        opacity="0.92"
      />
    </svg>
  );
}
