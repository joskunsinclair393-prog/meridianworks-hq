// Simple drawn stand-ins for a phone and an earbud case, used until real photos are in place.
export function Phone({ size = 80, className = "" }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} className={className} aria-hidden="true">
      <ellipse cx="60" cy="113" rx="26" ry="4" fill="#000" opacity="0.18" />
      <rect x="34" y="8" width="52" height="102" rx="11" fill="#1b1b1b" />
      <rect x="37" y="11" width="46" height="96" rx="8.5" fill="#2e2e2e" />
      <rect x="41" y="16" width="20" height="20" rx="6" fill="#121212" />
      <circle cx="47" cy="22" r="3.6" fill="#050505" stroke="#555" strokeWidth="1" />
      <circle cx="55" cy="30" r="3.6" fill="#050505" stroke="#555" strokeWidth="1" />
      <circle cx="55" cy="22" r="1.6" fill="#888" />
      <path d="M40 60 L80 44" stroke="#fff" strokeOpacity="0.08" strokeWidth="10" />
    </svg>
  );
}

export function EarbudCase({ size = 80, className = "" }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} className={className} aria-hidden="true">
      <ellipse cx="60" cy="104" rx="34" ry="4" fill="#000" opacity="0.18" />
      <rect x="26" y="42" width="68" height="58" rx="20" fill="#f4f4f4" stroke="#cfcfcf" strokeWidth="1.5" />
      <path d="M27 60 H93" stroke="#bdbdbd" strokeWidth="1.5" />
      <rect x="54" y="66" width="12" height="3" rx="1.5" fill="#d0d0d0" />
      <circle cx="60" cy="80" r="2" fill="#9a9a9a" />
      {/* buds peeking out */}
      <path d="M44 44 C44 30 56 28 56 40 L56 46" fill="#fafafa" stroke="#cfcfcf" strokeWidth="1.5" />
      <path d="M64 44 C64 30 76 28 76 40 L76 46" fill="#fafafa" stroke="#cfcfcf" strokeWidth="1.5" />
    </svg>
  );
}
