import React from 'react';

/**
 * Original Rissly logo: an open reading page whose spine radiates RSS signal waves.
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
        <linearGradient id="risslyOrigGrad" x1="4" y1="4" x2="60" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="var(--color-orange-500, #f97316)" />
          <stop offset="100%" stopColor="var(--color-amber-500, #f59e0b)" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="url(#risslyOrigGrad)" />
      {/* Left book/page wing */}
      <path
        d="M14 20C14 17.8 15.8 16 18 16H27C29.8 16 32 18.2 32 21V47C30 44.8 27.2 44 24 44H18C15.8 44 14 42.2 14 40V20Z"
        fill="white"
        fillOpacity="0.95"
      />
      {/* Subtle text lines on left page */}
      <path
        d="M19 24H27M19 30H26M19 36H24"
        stroke="var(--color-orange-500, #f97316)"
        strokeWidth="2.6"
        strokeLinecap="round"
        opacity="0.7"
      />
      {/* Right wing: RSS broadcast dot at bottom spine + 2 radiating page-arcs */}
      <circle cx="37.5" cy="43.5" r="3.8" fill="white" />
      <path
        d="M37.5 32.5C43.5751 32.5 48.5 37.4249 48.5 43.5"
        stroke="white"
        strokeWidth="4.2"
        strokeLinecap="round"
      />
      <path
        d="M37.5 22C49.3741 22 59 31.6259 59 43.5"
        stroke="white"
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeOpacity="0.9"
      />
    </svg>
  );
}
