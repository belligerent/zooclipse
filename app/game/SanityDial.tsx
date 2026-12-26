/** The brass needle reads the existing SAN scale. Low values are on the left. */
export function SanityDial({ value }: { value: number }) {
  return (
    <svg className="san-dial" viewBox="0 0 64 64" aria-hidden>
      <defs>
        <linearGradient id="bezel" x2=".4" y2="1">
          <stop stopColor="#6a411c" />
          <stop offset=".19" stopColor="#ffe3a2" />
          <stop offset=".38" stopColor="#966538" />
          <stop offset=".66" stopColor="#533213" />
          <stop offset=".9" stopColor="#dfae65" />
          <stop offset="1" stopColor="#714922" />
        </linearGradient>
        <radialGradient id="dial-face">
          <stop stopColor="#fff4cf" />
          <stop offset=".8" stopColor="#ddc294" />
          <stop offset="1" stopColor="#825937" />
        </radialGradient>
      </defs>
      <circle cx="32" cy="32" r="31" fill="url(#bezel)" stroke="#301e12" />
      <circle cx="32" cy="32" r="26" fill="url(#dial-face)" stroke="#271910" strokeWidth="2" />
      <path d="M12.9 43A22 22 0 0 1 10.1 29.7" stroke="#b74e37" strokeWidth="4" fill="none" />
      {Array.from({ length: 21 }, (_, i) =>
        <path key={i} d={i % 2 ? "M32 8v4" : "M32 8v8"} stroke="#342921" strokeWidth={i % 2 ? 1.4 : 2}
          transform={`rotate(${12 * i - 120} 32 32)`} />
      )}
      <path d="M23 46h18m-14 4h10" fill="none" stroke="#805f38" strokeWidth="1.5" />
      <path className="needle" style={{ transform: `rotate(${value * 2.4 - 120}deg)` }}
        d="M32 9l2.3 23-.6 8h-3.4l-.6-8Z" fill="#982b1b" stroke="#521912" />
      <circle cx="32" cy="32" r="4.2" stroke="#291c10" strokeWidth="1.5" fill="url(#bezel)" />
    </svg>
  );
}
