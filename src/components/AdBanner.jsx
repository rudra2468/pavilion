export default function AdBanner() {
  return (
    <aside aria-label="Sponsored sample advertisement" className="mt-3 flex items-center gap-3 overflow-hidden rounded-xl bg-gradient-to-r from-amber-600 to-rose-700 p-3 text-white">
      <svg viewBox="0 0 48 52" className="h-14 w-14 shrink-0" aria-hidden>
        {[16, 24, 32].map((x, i) => <path key={x} className="steam" style={{ animationDelay: `${i * 0.5}s` }} d={`M${x} 18 q-4 -4 0 -8 t0 -8`} fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" />)}
        <path d="M10 24h28l-4 24H14z" fill="#FFF7ED" />
        <path d="M12 31h24l-1.6 10H13.6z" fill="#B45309" />
      </svg>
      <div>
        <p className="text-base font-extrabold leading-tight">ChaiCo timeout kettle</p>
        <p className="text-sm">One hot cup before the next over.</p>
        <p className="mt-1 text-xs text-white/80">Sponsored. Sample ad, not a real brand.</p>
      </div>
    </aside>
  )
}
