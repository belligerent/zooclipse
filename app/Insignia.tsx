const paths = {
  moon: "M14 2.5a9.8 9.8 0 1 0 7.5 14A9 9 0 0 1 14 2.5ZM18 4v5m-2.5-2.5h5",
  lamp: "M9 5a3 3 0 1 1 6 0M8 5h8l1 2 2 1H5l2-1ZM7 8q-2 6 1 11h8q3-5 1-11M8 19l-2 3h12l-2-3M12 10c0 2-3 4-2 6 1 2 4 1 4-1 0-2-1-3-2-5ZM5 10Q1 13 6 18m13-8q4 3-1 8",
  clock: "M10 5V2h4v3m-5-3h6M6 6 4 4m14 2 2-2M12 5a9 9 0 1 0 .01 0M12 7v1m0 12v1M5 14h1m12 0h1M9 11l3 3 4-4",
  book: "M2 4q6-2 10 2 4-4 10-2v16q-5-2-10 1-5-3-10-1ZM12 6v15M5 8l4 1m-4 3 4 1m6-4 4-1m-4 5 4-1",
  medal: "M5 2h5l5 8m4-8h-5l-2 4M5 2l5 8m9-8-5 8m-2 0a6 6 0 1 0 .01 0M12 13l1 2 2 1-2 1-1 2-1-2-2-1 2-1Z",
  info: "M12 2a10 10 0 1 0 .01 0M10 11h2v6m-2 0h4m-2-10v1",
  expand: "M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6",
  lock: "M7 11V7a5 5 0 0 1 10 0v4M5 11h14v10H5ZM12 15v2",
  map: "M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3ZM9 2v17m6-14v17",
  save: "M3 7h18v14H3ZM2 3h20v4H2ZM8 11h8v4H8Zm3 7h2",
  arrow: "M2 12h19M2 9l4 3-4 3m5-6 4 3-4 3m7-8 8 5-8 5 2-5Z",
};

export function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.45"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={paths[name]} />
    </svg>
  );
}

export function Crest() {
  return (
    <svg className="crest" viewBox="0 0 300 76" fill="currentColor" aria-hidden>
      <g fill="none" stroke="currentColor" strokeWidth=".8">
        <circle cx="150" cy="39" r="27" strokeWidth="4" strokeDasharray="2.9 3.16" />
        <circle cx="150" cy="39" r="24" />
      </g>
      <path d="M151 20a19 19 0 1 0 17 27 17 17 0 0 1-17-27ZM159 24l2 7 6 2-6 2-2 7-2-7-6-2 6-2Z" />
      {[1, -1].map(direction => (
        <g key={direction} transform={`translate(150 39) scale(${direction})`}>
          <path d="M0-38l2 6-2 6-2-6ZM0 25l2 5-2 6-2-6ZM32 0l7-2 2-5 2 5 7 2-7 2-2 5-2-5ZM52 0l53-.6 4-2 4 2L150 0l-37 .6-4 2-4-2Z" />
          <g stroke="currentColor" fill="none" strokeWidth=".8">
            <path d="M21 14C49 21 65-8 85-7c10 0 8 11 2 8M28 10Q54 16 71-10" />
            <path d="M32-7Q52-24 65-12M26-17Q40-31 53-21" />
          </g>
          <path d="M44-14q11-8 20 2-12 0-20-2M30-16q7-9 15-6-6 6-15 6M55 8q9-3 18 2-11 3-18-2M32 15q13 9 21 2-9 0-21-2" />
        </g>
      ))}
    </svg>
  );
}
