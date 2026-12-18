import React from 'react';

export const DropGuardLogo: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <svg
    viewBox="0 0 40 40"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-label="DropGuard Logo"
  >
    {/* Protective Shield */}
    <path
      d="M20 3L6 8.5V19.5C6 28.2 12 35.4 20 38C28 35.4 34 28.2 34 19.5V8.5L20 3Z"
      fill="#0F172A"
      stroke="#10B981"
      strokeWidth="2.2"
    />
    {/* Graduation Cap */}
    <path d="M20 12L10 16.5L20 21L30 16.5L20 12Z" fill="#10B981" />
    <path
      d="M14 19V24.5C14 26.2 16.7 27.5 20 27.5C23.3 27.5 26 26.2 26 24.5V19"
      stroke="#3B82F6"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <path d="M28.5 17.5V23.5" stroke="#10B981" strokeWidth="1.8" strokeLinecap="round" />
    <circle cx="28.5" cy="24.5" r="1.3" fill="#10B981" />
  </svg>
);
