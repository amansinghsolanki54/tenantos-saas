export default function BrandLogo({ className = 'w-9 h-9' }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-label="TenantOS Cube Logo">
      <defs>
        <linearGradient id="tosGrad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="50%" stopColor="#6366F1" />
          <stop offset="100%" stopColor="#8B5CF6" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="10" fill="url(#tosGrad)" fillOpacity="0.16" />
      <path d="M20 7L31 13.3V26.7L20 33L9 26.7V13.3L20 7Z" stroke="url(#tosGrad)" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M20 7V20M20 20L31 13.3M20 20L9 13.3M20 20V33" stroke="url(#tosGrad)" strokeWidth="1.9" />
      <circle cx="20" cy="20" r="2.6" fill="#38BDF8" />
      <circle cx="20" cy="7" r="2" fill="#6366F1" />
      <circle cx="31" cy="26.7" r="2" fill="#8B5CF6" />
      <circle cx="9" cy="26.7" r="2" fill="#38BDF8" />
    </svg>
  );
}
