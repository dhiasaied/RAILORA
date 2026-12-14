export default function Logo({ size = 28, mono = false }) {
  const fg = mono ? '#F6F1E9' : '#A3122A'
  const mark = mono ? '#A3122A' : '#F6F1E9'
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect x="1" y="1" width="30" height="30" rx="9" fill={fg} />
      <path d="M11 24V8h6.5a4.5 4.5 0 0 1 0 9H11m6.2 0 5.3 7" fill="none" stroke={mark} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function Wordmark() {
  return (
    <span className="wordmark">
      <Logo />
      <span>RAILORA</span>
    </span>
  )
}
