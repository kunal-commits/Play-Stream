export default function Logo({ size = 32, text = true }) {
  return (
    <span className="logo">
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="9" fill="var(--accent)" />
        <path d="M12 9.5v13l11-6.5z" fill="#fff" />
      </svg>
      {text && <span className="logo-text">Play Stream</span>}
    </span>
  );
}
