// Marca: um disco de freio visto de frente com a pinça em laranja.
export function Logo({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 sm:gap-2.5 ${className}`}>
      <svg viewBox="0 0 32 32" className="w-6 h-6 sm:w-7 sm:h-7 shrink-0" aria-hidden="true">
        <circle cx="16" cy="16" r="12.5" fill="none" stroke="currentColor" strokeWidth="2.2" opacity="0.9" />
        <circle cx="16" cy="16" r="4.2" fill="none" stroke="currentColor" strokeWidth="2.2" opacity="0.9" />
        {[0, 72, 144, 216, 288].map(a => (
          <circle
            key={a}
            cx={(16 + 8.3 * Math.cos((a * Math.PI) / 180)).toFixed(2)}
            cy={(16 + 8.3 * Math.sin((a * Math.PI) / 180)).toFixed(2)}
            r="1.15"
            fill="currentColor"
            opacity="0.75"
          />
        ))}
        <path d="M 6.2 7.6 A 13.6 13.6 0 0 1 17.5 2.5" fill="none" stroke="#F2681D" strokeWidth="5" strokeLinecap="round" />
      </svg>
      <span className="t-display text-[1.02rem] sm:text-[1.15rem] leading-none tracking-tight whitespace-nowrap" style={{ letterSpacing: '-0.02em' }}>
        ORÇA<span className="text-primary">CAR</span>
      </span>
    </span>
  )
}
