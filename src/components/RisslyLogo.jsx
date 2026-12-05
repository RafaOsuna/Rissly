import React from 'react';

/**
 * Modern Rissly logo: a sleek rounded feed-card badge with bold RSS signal arcs.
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
        <linearGradient id="risslyGrad" x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="var(--color-orange-500, #f97316)" />
          <stop offset="100%" stopColor="var(--color-amber-500, #f59e0b)" />
        </linearGradient>
      </defs>
      {/* Outer squircle */}
      <rect width="64" height="64" rx="16" fill="url(#risslyGrad)" />
      {/* Subtle inner feed-page card */}
      <rect
        x="11"
        y="11"
        width="42"
        height="42"
        rx="10"
        fill="white"
        fillOpacity="0.16"
      />
      {/* Classic balanced RSS broadcast dot + 2 crisp arcs */}
      <circle cx="21" cy="43" r="4.5" fill="white" />
      <path
        d="M17.5 30.5C26.3366 30.5 33.5 37.6634 33.5 46.5"
        stroke="white"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M17.5 19C32.6878 19 45 31.3122 45 46.5"
        stroke="white"
        strokeWidth="5"
        strokeLinecap="round"
        strokeOpacity="0.92"
      />
      {/* Subtle top-right reading-spark accent */}
      <circle cx="45.5" cy="18.5" r="3" fill="white" fillOpacity="0.85" />
    </svg>
  );
}
