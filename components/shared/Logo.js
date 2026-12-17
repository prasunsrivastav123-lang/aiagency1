// Brand mark: a map pin cut out of a marigold tile — the app is about
// finding businesses on the map.
export function LogoMark({ className = 'h-8 w-8' }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#F2A93B" />
      <path
        d="M16 6.5c-4.1 0-7.3 3.2-7.3 7.2 0 5.3 7.3 11.8 7.3 11.8s7.3-6.5 7.3-11.8c0-4-3.2-7.2-7.3-7.2Zm0 10.1a2.9 2.9 0 1 1 0-5.8 2.9 2.9 0 0 1 0 5.8Z"
        fill="#1A1206"
      />
    </svg>
  )
}

export function Logo({ className = '' }) {
  return (
    <span className={`flex items-center gap-2.5 ${className}`}>
      <LogoMark />
      <span className="font-display text-[1.15rem] font-semibold tracking-tight text-foreground">AgencyOS</span>
    </span>
  )
}

export default Logo
