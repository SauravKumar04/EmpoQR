export default function BrandMark({ compact = false, className = '' }) {
  return <div className={`flex items-center gap-2.5 ${className}`}>
    <svg viewBox="0 0 64 64" aria-hidden="true" className="h-10 w-10 shrink-0 drop-shadow-sm">
      <rect width="64" height="64" rx="15" fill="#0f2747"/>
      <rect x="15" y="13" width="34" height="38" rx="6" fill="#fff"/>
      <circle cx="25" cy="27" r="5" fill="#3b82a4"/>
      <path d="M18 39c1.9-4 4.2-6 7-6s5.1 2 7 6" fill="#b8dbe9"/>
      <path d="M36 23h7M36 29h7M36 35h5" stroke="#0f2747" strokeWidth="3" strokeLinecap="round"/>
      <path d="M40 41h4v4h-4zM45 41h3v3h-3zM40 46h3v3h-3zM45 46h3v3h-3z" fill="#0f2747"/>
    </svg>
    {!compact && <span className="leading-tight"><span className="block text-sm font-semibold tracking-tight text-navy-800">Digital ID</span><span className="block text-[11px] font-medium tracking-wide text-slate-500">MANAGEMENT SYSTEM</span></span>}
  </div>;
}
