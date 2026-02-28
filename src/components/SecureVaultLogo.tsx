interface LogoProps {
  variant?: 1 | 2 | 3 | 4 | 5;
  size?: number;
  className?: string;
}

const SecureVaultLogo = ({ variant = 1, size = 64, className = '' }: LogoProps) => {
  const primary = 'hsl(var(--primary))';
  const accent = 'hsl(var(--accent))';
  const fg = 'hsl(var(--foreground))';

  switch (variant) {
    // Variant 1: Shield with key inside
    case 1:
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className}>
          <path d="M32 4L8 16v16c0 14.4 10.24 27.84 24 32 13.76-4.16 24-17.6 24-32V16L32 4z" fill={primary} fillOpacity={0.15} stroke={primary} strokeWidth={2.5} strokeLinejoin="round" />
          <circle cx="32" cy="30" r="5" fill="none" stroke={fg} strokeWidth={2} />
          <line x1="32" y1="35" x2="32" y2="44" stroke={fg} strokeWidth={2} strokeLinecap="round" />
          <circle cx="32" cy="44" r="1.5" fill={accent} />
          <text x="32" y="22" textAnchor="middle" fill={primary} fontSize="9" fontWeight="700" fontFamily="sans-serif">SV</text>
        </svg>
      );

    // Variant 2: Lock with integrated key
    case 2:
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className}>
          <rect x="16" y="28" width="32" height="24" rx="4" fill={primary} fillOpacity={0.15} stroke={primary} strokeWidth={2.5} />
          <path d="M24 28V20a8 8 0 0116 0v8" fill="none" stroke={primary} strokeWidth={2.5} strokeLinecap="round" />
          <circle cx="32" cy="38" r="3" fill={fg} />
          <line x1="32" y1="41" x2="32" y2="46" stroke={fg} strokeWidth={2} strokeLinecap="round" />
          <path d="M44 10l6 0m0 0v6m0-6l-8 8" stroke={accent} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    // Variant 3: Abstract V forming a shield
    case 3:
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className}>
          <path d="M12 12L32 56L52 12" stroke={primary} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M8 12h48" stroke={primary} strokeWidth={2.5} strokeLinecap="round" />
          <path d="M18 12l14 32 14-32" fill={primary} fillOpacity={0.1} />
          <circle cx="32" cy="28" r="4" fill="none" stroke={accent} strokeWidth={2} />
          <line x1="32" y1="32" x2="32" y2="40" stroke={accent} strokeWidth={2} strokeLinecap="round" />
        </svg>
      );

    // Variant 4: Minimalist key + lock
    case 4:
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className}>
          <circle cx="24" cy="24" r="10" fill="none" stroke={primary} strokeWidth={2.5} />
          <circle cx="24" cy="24" r="4" fill={primary} fillOpacity={0.3} stroke={primary} strokeWidth={1.5} />
          <line x1="34" y1="24" x2="56" y2="24" stroke={primary} strokeWidth={2.5} strokeLinecap="round" />
          <line x1="48" y1="24" x2="48" y2="32" stroke={primary} strokeWidth={2} strokeLinecap="round" />
          <line x1="52" y1="24" x2="52" y2="30" stroke={primary} strokeWidth={2} strokeLinecap="round" />
          <rect x="16" y="40" width="32" height="16" rx="3" fill={accent} fillOpacity={0.15} stroke={accent} strokeWidth={2} />
          <circle cx="32" cy="48" r="2" fill={fg} />
        </svg>
      );

    // Variant 5: Letter S as vault door
    case 5:
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className}>
          <rect x="10" y="8" width="44" height="48" rx="6" fill={primary} fillOpacity={0.1} stroke={primary} strokeWidth={2.5} />
          <text x="32" y="44" textAnchor="middle" fill={primary} fontSize="32" fontWeight="800" fontFamily="sans-serif">S</text>
          <circle cx="48" cy="32" r="3" fill="none" stroke={accent} strokeWidth={2} />
          <circle cx="48" cy="32" r="1" fill={accent} />
          <line x1="10" y1="14" x2="54" y2="14" stroke={primary} strokeWidth={1} strokeOpacity={0.3} />
          <line x1="10" y1="50" x2="54" y2="50" stroke={primary} strokeWidth={1} strokeOpacity={0.3} />
        </svg>
      );

    default:
      return null;
  }
};

export default SecureVaultLogo;
