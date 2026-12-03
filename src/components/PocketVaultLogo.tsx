"use client";

interface PocketVaultLogoProps {
  size?: number;
  className?: string;
}

export function PocketVaultLogo({
  size = 32,
  className = "",
}: PocketVaultLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect width="64" height="64" rx="16" fill="#120D0B" />
      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="14"
        stroke="#FF3B22"
        strokeOpacity="0.42"
        strokeWidth="2"
      />
      <rect
        x="13"
        y="15"
        width="38"
        height="32"
        rx="7"
        stroke="#F4EFEA"
        strokeWidth="3.2"
      />
      <line
        x1="20"
        y1="47"
        x2="20"
        y2="52"
        stroke="#F4EFEA"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <line
        x1="44"
        y1="47"
        x2="44"
        y2="52"
        stroke="#F4EFEA"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <circle cx="34" cy="31" r="7.5" stroke="#F4EFEA" strokeWidth="3" />
      <circle cx="34" cy="31" r="2.6" fill="#FF3B22" />
      <line
        x1="20"
        y1="25"
        x2="20"
        y2="37"
        stroke="#C88D5C"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}
