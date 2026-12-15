"use client";

import { useId } from "react";

interface PocketVaultLogoProps {
  size?: number;
  className?: string;
}

export function PocketVaultLogo({
  size = 32,
  className = "",
}: PocketVaultLogoProps) {
  const uid = useId().replace(/:/g, "");
  const bgId = `pv-bg-${uid}`;
  const rimId = `pv-rim-${uid}`;
  const glowId = `pv-glow-${uid}`;
  const coreId = `pv-core-${uid}`;
  const goldId = `pv-gold-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient
          id={bgId}
          x1="8"
          y1="4"
          x2="56"
          y2="60"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#231916" />
          <stop offset="55%" stopColor="#120D0B" />
          <stop offset="100%" stopColor="#090706" />
        </linearGradient>

        <linearGradient
          id={rimId}
          x1="8"
          y1="6"
          x2="56"
          y2="58"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FF6B4A" stopOpacity="0.85" />
          <stop offset="45%" stopColor="#C88D5C" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#FF3B22" stopOpacity="0.22" />
        </linearGradient>

        <radialGradient
          id={glowId}
          cx="32"
          cy="32"
          r="24"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FF3B22" stopOpacity="0.28" />
          <stop offset="58%" stopColor="#C88D5C" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#0D0A09" stopOpacity="0" />
        </radialGradient>

        <radialGradient
          id={coreId}
          cx="30"
          cy="30"
          r="9"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FF8A65" />
          <stop offset="55%" stopColor="#FF3B22" />
          <stop offset="100%" stopColor="#C41E0A" />
        </radialGradient>

        <linearGradient
          id={goldId}
          x1="18"
          y1="16"
          x2="46"
          y2="48"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#F4EFEA" />
          <stop offset="55%" stopColor="#E6C3A0" />
          <stop offset="100%" stopColor="#C88D5C" />
        </linearGradient>
      </defs>

      {/* Squircle Obsidian Base */}
      <rect width="64" height="64" rx="16" fill={`url(#${bgId})`} />
      <rect width="64" height="64" rx="16" fill={`url(#${glowId})`} />

      {/* Precision Specular Rim */}
      <rect
        x="1.5"
        y="1.5"
        width="61"
        height="61"
        rx="14.5"
        stroke={`url(#${rimId})`}
        strokeWidth="1.75"
      />

      {/* Chamfered Architectural Vault Shield (Outer Chamber) */}
      <path
        d="M22.5 13.5H41.5L50.5 22.5V41.5L41.5 50.5H22.5L13.5 41.5V22.5L22.5 13.5Z"
        stroke={`url(#${goldId})`}
        strokeWidth="2.6"
        strokeLinejoin="round"
      />

      {/* Inner Precision Vault Dial Ring */}
      <circle
        cx="32"
        cy="32"
        r="11.5"
        stroke="#F4EFEA"
        strokeOpacity="0.88"
        strokeWidth="2.2"
      />

      {/* 4 Cardinal Vault Locking Bolts */}
      <line
        x1="32"
        y1="16.8"
        x2="32"
        y2="20.6"
        stroke="#C88D5C"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <line
        x1="32"
        y1="43.4"
        x2="32"
        y2="47.2"
        stroke="#C88D5C"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <line
        x1="16.8"
        y1="32"
        x2="20.6"
        y2="32"
        stroke="#C88D5C"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <line
        x1="43.4"
        y1="32"
        x2="47.2"
        y2="32"
        stroke="#C88D5C"
        strokeWidth="2.4"
        strokeLinecap="round"
      />

      {/* Glowing Redshift Core & Precision Glint */}
      <circle cx="32" cy="32" r="5.4" fill={`url(#${coreId})`} />
      <circle cx="30.2" cy="30.2" r="1.4" fill="#FFF7F4" fillOpacity="0.9" />
    </svg>
  );
}
