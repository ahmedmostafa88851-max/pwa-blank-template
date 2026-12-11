// شعار قالب PWA — مونوغرام هندسي بسيط وواضح على الواجهة الفاتحة
export default function LogoMark({ className = 'h-20 w-20' }) {
  return (
    <span
      className={`relative grid place-items-center rounded-full bg-white ring-1 ring-slate-200 shadow-xs ${className}`}
      aria-hidden
    >
      <svg viewBox="0 0 100 100" className="h-full w-full">
        <defs>
          <linearGradient id="templateMonoInk" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0f172a" />
            <stop offset="100%" stopColor="#334155" />
          </linearGradient>
        </defs>

        {/* حلقة خارجية رفيعة */}
        <circle
          cx="50"
          cy="50"
          r="46"
          fill="none"
          stroke="url(#templateMonoInk)"
          strokeWidth="1"
          opacity="0.35"
        />
        {/* حلقة داخلية واضحة */}
        <circle
          cx="50"
          cy="50"
          r="39"
          fill="none"
          stroke="url(#templateMonoInk)"
          strokeWidth="2"
        />

        {/* رمز معين مركزي عام للقالب */}
        <polygon
          points="50,27 72,50 50,73 28,50"
          fill="none"
          stroke="url(#templateMonoInk)"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <circle cx="50" cy="50" r="6" fill="url(#templateMonoInk)" />

        {/* خط قاعدة رفيع يوازن الشكل */}
        <path
          d="M36 81 H64"
          stroke="url(#templateMonoInk)"
          strokeWidth="1.8"
          strokeLinecap="round"
          opacity="0.75"
        />
      </svg>
    </span>
  )
}
