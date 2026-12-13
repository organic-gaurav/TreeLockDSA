export default function TreeArt() {
  const nodes = [
    [338, 45, 8],
    [226, 118, 4],
    [450, 118, 12],
    [155, 195, 2],
    [295, 195, 6],
    [381, 195, 10],
    [521, 195, 14],
  ];
  return (
    <svg className="art" viewBox="0 0 665 244" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="wire" x2="0" y2="1">
          <stop stopColor="#d6cbff" />
          <stop offset="1" stopColor="#9060ff" />
        </linearGradient>
        <linearGradient id="edge" x2=".35" y2="1">
          <stop stopColor="#f0e2ff" />
          <stop offset=".58" stopColor="#b498ff" />
          <stop offset="1" stopColor="#7845fe" />
        </linearGradient>
        <radialGradient id="glass" cx=".36" cy=".1" r=".97">
          <stop stopColor="#9a71fa" />
          <stop offset=".54" stopColor="#5531b6" />
          <stop offset=".88" stopColor="#361d82" />
          <stop offset="1" stopColor="#704aea" />
        </radialGradient>
        <radialGradient id="aura">
          <stop stopColor="#9463ff" stopOpacity=".89" />
          <stop offset="1" stopColor="#6c32fa" stopOpacity="0" />
        </radialGradient>
        <filter id="glow" x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
        <pattern id="dots" width="18" height="18" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r=".9" fill="#ac8cff" opacity=".28" />
        </pattern>
        <linearGradient id="fade">
          <stop stopColor="white" stopOpacity="0" />
          <stop offset=".2" stopColor="white" />
        </linearGradient>
        <mask id="mask">
          <rect width="665" height="244" fill="url(#fade)" />
        </mask>
      </defs>
      <g mask="url(#mask)">
        <rect width="665" height="244" fill="url(#dots)" />
        <ellipse
          cx="342"
          cy="147"
          rx="270"
          ry="185"
          fill="url(#aura)"
          opacity=".42"
        />
        {Array.from({ length: 20 }, (_, i) => (
          <path
            key={i}
            d={`M-50 ${176 + i * 5} Q 120 ${90 + i * 13} 312 ${205 + i * 3} T 730 ${79 + i * 7}`}
            stroke="#9d76ff"
            strokeWidth=".7"
            opacity=".21"
          />
        ))}
        {Array.from({ length: 72 }, (_, i) => (
          <circle
            key={i}
            cx={(i * 143.6) % 661}
            cy={(i * i * 37.34) % 244}
            r={i % 4 === 0 ? 1.75 : 0.92}
            fill="#c3aaff"
            opacity={0.25 + (i % 6) / 10}
          />
        ))}
        {[
          [86, 128],
          [527, 49],
          [605, 157],
          [186, 52],
          [327, 151],
        ].map(([x, y]) => (
          <g key={x} transform={`translate(${x} ${y})`}>
            <circle r="12" fill="url(#aura)" />
            <path
              d="M0 -6 Q1 -1 6 0 Q1 1 0 6 Q-1 1 -6 0 Q-1 -1 0 -6"
              fill="#e6d6ff"
            />
          </g>
        ))}
        {nodes.slice(1).map(([x, y], i) => {
          const [u, v] = nodes[Math.floor(i / 2)];
          const d = `M${u} ${v} L${x} ${y}`;
          return (
            <g key={x}>
              <path
                d={d}
                stroke="#8b56ff"
                strokeWidth="7"
                filter="url(#glow)"
              />
              <path d={d} stroke="url(#wire)" strokeWidth="2.4" />
              <circle
                cx={(x + u) / 2}
                cy={(y + v) / 2}
                r="2.6"
                fill="#f2e8ff"
              />
            </g>
          );
        })}
        {nodes.map(([x, y, v], i) => {
          const r = i === 0 ? 27 : i < 3 ? 23 : 20;
          return (
            <g key={v} transform={`translate(${x} ${y})`}>
              <circle r={r * 2.25} fill="url(#aura)" />
              <circle r={r + 5} stroke="#bba7ff" opacity=".32" />
              <circle r={r + 1} fill="#966aff" filter="url(#glow)" />
              <circle
                r={r}
                fill="url(#glass)"
                stroke="url(#edge)"
                strokeWidth="2.2"
              />
              <ellipse
                cy={-r * 0.58}
                rx={r * 0.64}
                ry={r * 0.3}
                fill="white"
                opacity=".08"
              />
              <text
                textAnchor="middle"
                y=".35em"
                fontWeight="650"
                fontSize={r * 0.88}
                fill="#fff"
              >
                {v}
              </text>
            </g>
          );
        })}
      </g>
    </svg>
  );
}
export function RecallArt() {
  return (
    <svg
      width="142"
      height="82"
      viewBox="0 0 142 82"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="card" x2="1" y2="1">
          <stop stopColor="#8665eb" />
          <stop offset="1" stopColor="#40258b" />
        </linearGradient>
      </defs>
      <ellipse cx="71" cy="74" rx="41" ry="4" fill="#0c0c15" />
      {[-17, 14, 0].map((r, i) => (
        <g
          key={r}
          transform={`translate(${[35, 58, 46][i]} ${[17, 14, 10][i]}) rotate(${r} 24 28)`}
        >
          <rect
            width="49"
            height="59"
            rx="8"
            stroke={["#634cae", "#795fc3", "#ae98ff"][i]}
            strokeWidth="1.4"
            fill={["#31235c", "#493481", "url(#card)"][i]}
          />
        </g>
      ))}
      <circle cx="70.5" cy="38" r="14" fill="#ddd4ff" />
      <path
        d="M64 38l5 5 9-10"
        stroke="#6042bb"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20 30l2 5 5 2-5 2-2 5-2-5-5-2 5-2zm94-24 2 6 6 2-6 2-2 6-2-6-6-2 6-2z"
        fill="#ab89ff"
      />
      <circle cx="126" cy="43" r="2" fill="#8058eb" />
      <circle cx="34" cy="11" r="1.8" fill="#9967f7" />
    </svg>
  );
}
