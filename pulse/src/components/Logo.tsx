export function Logo({ size = 40, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      className={`logo-mark ${className}`}
      width={size}
      height={size}
      viewBox="0 0 512 512"
      role="img"
      aria-label="Pulse logo"
      focusable="false"
    >
      <defs>
        <radialGradient id="pulseLogoBg" cx="50%" cy="30%" r="85%">
          <stop offset="0" stopColor="#2b4a41" />
          <stop offset="0.55" stopColor="#1c312c" />
          <stop offset="1" stopColor="#142621" />
        </radialGradient>
        <filter id="pulseLogoGlow" x="-40%" y="-80%" width="180%" height="260%">
          <feGaussianBlur stdDeviation="15" />
        </filter>
      </defs>
      <rect x="14" y="14" width="484" height="484" rx="112" fill="url(#pulseLogoBg)" />
      <rect x="27" y="27" width="458" height="458" rx="101" fill="none" stroke="#ffffff" strokeOpacity="0.1" strokeWidth="3" />
      <path
        d="M86 268 L166 268 L199 206 L245 338 L293 146 L334 268 L418 268"
        fill="none"
        stroke="#cfe3d6"
        strokeWidth="46"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.4"
        filter="url(#pulseLogoGlow)"
      />
      <path
        d="M86 268 L166 268 L199 206 L245 338 L293 146 L334 268 L418 268"
        fill="none"
        stroke="#cfe3d6"
        strokeWidth="28"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="420" cy="268" r="18" fill="#cfe3d6" />
      <circle cx="420" cy="268" r="34" fill="none" stroke="#cfe3d6" strokeWidth="5" opacity="0.35" />
    </svg>
  );
}
