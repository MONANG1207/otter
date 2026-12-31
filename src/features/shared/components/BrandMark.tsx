export function BrandMark({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      <rect x="2" y="2" width="28" height="28" rx="7" fill="#17324D" />
      <circle cx="16" cy="16" r="8" stroke="#F2B705" strokeWidth="3" />
      <circle cx="16" cy="16" r="2.75" fill="#F2B705" />
    </svg>
  );
}
