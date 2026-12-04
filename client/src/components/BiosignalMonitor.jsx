import { useEffect, useMemo, useRef, useState } from 'react';

function seededRng(initialSeed) {
  let seed = initialSeed;
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

export function BiosignalMonitor() {
  const svgRef = useRef(null);
  const [size, setSize] = useState({ width: 680, height: 320 });
  const [activeChannel, setActiveChannel] = useState('all');

  useEffect(() => {
    const el = svgRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (rect && rect.width > 0 && rect.height > 0) {
        setSize({ width: Math.floor(rect.width), height: Math.floor(rect.height) });
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const tiles = useMemo(() => {
    const rnd = seededRng(7);
    const items = [];
    for (let y = 0; y < 12; y += 1) {
      for (let x = 0; x < 12; x += 1) {
        const dx = (x - 5.5) / 6;
        const dy = (y - 6) / 6;
        const lung = Math.max(0, 1 - ((Math.abs(dx) - 0.42) ** 2 / 0.07 + dy ** 2 / 0.55));
        const val = 0.18 + 0.55 * (1 - lung) * Math.max(0, 1 - dy * dy * 0.6) + rnd() * 0.12;
        const hot = x >= 7 && x <= 9 && y >= 5 && y <= 7;
        const pct = hot ? Math.floor(55 + rnd() * 35) : Math.min(95, Math.floor(val * 100));
        items.push({ key: `${x}-${y}`, hot, pct });
      }
    }
    return items;
  }, []);

  const traces = useMemo(() => {
    const rnd = seededRng(11);
    const emgNoise = Array.from({ length: 900 }, () => rnd() * 2 - 1);
    const W = size.width;
    const H = size.height;
    const L = W < 520 ? 78 : 112;
    const R = 12;
    const channels = [
      { id: 'semg', title: 'sEMG', sub: 'vastus lateralis', color: '#7fd8ff', strokeWidth: 1.3 },
      { id: 'ecg', title: 'ECG', sub: 'lead II', color: '#5bb02a', strokeWidth: 2 },
      { id: 'gait', title: 'Knee angle', sub: 'gait cycle', color: '#7fd8ff', strokeWidth: 2 },
    ];
    const visibleChannels =
      activeChannel === 'all' ? channels : channels.filter((c) => c.id === activeChannel);
    const n = visibleChannels.length;
    const h = (H - 12) / n;
    const N = Math.max(90, Math.floor((W - L - R) / 2));

    const rendered = visibleChannels.map((ch, idx) => {
      const y0 = idx * h + h / 2 + 4;
      const amp = h * 0.34;
      const pts = [];
      for (let k = 0; k <= N; k += 1) {
        const t = k / N;
        const x = L + t * (W - L - R);
        let v = 0;
        if (ch.id === 'semg') {
          const b = Math.exp(-((((t * 3) % 1) - 0.5) ** 2) / 0.02);
          v = emgNoise[k % 900] * (0.12 + 0.88 * b);
        } else if (ch.id === 'ecg') {
          const p = (t * 5) % 1;
          v =
            -Math.exp(-((p - 0.3) ** 2) / 0.0004) +
            Math.exp(-((p - 0.27) ** 2) / 0.0002) * 0.25 +
            Math.exp(-((p - 0.34) ** 2) / 0.0003) * 0.3 -
            Math.exp(-((p - 0.55) ** 2) / 0.004) * 0.25 -
            Math.exp(-((p - 0.12) ** 2) / 0.002) * 0.12;
        } else {
          const g = (t * 2.5) % 1;
          v = -(0.55 * Math.sin(g * Math.PI * 2 - 1.2) + 0.35 * Math.exp(-((g - 0.75) ** 2) / 0.01) - 0.1);
        }
        pts.push(`${x.toFixed(1)},${(y0 + v * amp).toFixed(1)}`);
      }
      return { ...ch, y0, dividerY: idx * h + h + 4, points: pts.join(' ') };
    });

    const gridLines = [];
    for (let i = 0; i <= Math.floor(W / 40); i += 1) {
      gridLines.push(i * 40);
    }

    return { W, H, L, R, gridLines, rendered };
  }, [size, activeChannel]);

  return (
    <div
      className="rounded-t-2xl border border-b-0 border-[#213a78] bg-[#06122e] p-3 sm:p-4 text-white shadow-2xl"
      aria-label="Clinical biosignal monitor and medical image patch visualization"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-[#172c61]">
        <div className="flex items-center gap-2 text-xs text-[#8fa3d6]">
          <span className="inline-block w-2 h-2 rounded-full bg-[#5bb02a]" aria-hidden="true" />
          <span className="font-semibold text-white tracking-wide uppercase">
            SMILe Telemetry Monitor
          </span>
          <span className="hidden sm:inline">· Real-time physiological &amp; imaging channels</span>
        </div>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Channel filter">
          {[
            { id: 'all', label: 'All channels' },
            { id: 'semg', label: 'sEMG' },
            { id: 'ecg', label: 'ECG' },
            { id: 'gait', label: 'Gait' },
          ].map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setActiveChannel(btn.id)}
              className={`px-2.5 py-1 rounded text-xs font-medium transition cursor-pointer ${
                activeChannel === btn.id
                  ? 'bg-[#5bb02a] text-white'
                  : 'bg-[#0e1f4a] text-[#b8c6ec] hover:bg-[#17306d]'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[3fr_1fr] gap-4 items-stretch">
        <div className="relative min-h-[250px] sm:min-h-[300px]">
          <svg
            ref={svgRef}
            className="w-full h-full min-h-[250px] sm:min-h-[300px] block"
            role="img"
            aria-label="sEMG, ECG and knee-angle gait traces"
          >
            {traces.gridLines.map((x) => (
              <line
                key={x}
                x1={x}
                y1={0}
                x2={x}
                y2={traces.H}
                stroke="#12245a"
                strokeWidth="1"
              />
            ))}
            {traces.rendered.map((ch) => (
              <g key={ch.id}>
                <line
                  x1={traces.L}
                  y1={ch.dividerY}
                  x2={traces.W - traces.R}
                  y2={ch.dividerY}
                  stroke="#1b3373"
                  strokeWidth="1"
                />
                <polyline
                  points={ch.points}
                  fill="none"
                  stroke={ch.color}
                  strokeWidth={ch.strokeWidth}
                  strokeLinejoin="round"
                />
                <text
                  x="6"
                  y={ch.y0 - 4}
                  fill="#ffffff"
                  fontSize="13"
                  fontWeight="700"
                  fontFamily="Red Hat Display, sans-serif"
                >
                  {ch.title}
                </text>
                {traces.W >= 460 && (
                  <text
                    x="6"
                    y={ch.y0 + 13}
                    fill="#8fa3d6"
                    fontSize="11.5"
                    fontFamily="Red Hat Text, sans-serif"
                  >
                    {ch.sub}
                  </text>
                )}
              </g>
            ))}
            <rect
              x={traces.L}
              y={0}
              width="22"
              height={traces.H}
              fill="#06122e"
              opacity="0.85"
            >
              <animate
                attributeName="x"
                from={traces.L}
                to={Math.max(traces.L + 20, traces.W - traces.R - 22)}
                dur="6s"
                repeatCount="indefinite"
              />
            </rect>
          </svg>
        </div>

        <div className="grid grid-cols-[110px_1fr] md:grid-cols-1 md:grid-rows-[auto_1fr_auto] gap-2.5 items-center pb-1">
          <small className="text-xs text-[#8fa3d6] col-span-2 md:col-span-1">
            Image channel · chest X-ray patch
          </small>
          <div
            className="grid grid-cols-12 gap-[2px] aspect-square w-full max-w-[140px] md:max-w-none rounded-md overflow-hidden"
            aria-hidden="true"
          >
            {tiles.map((t) => (
              <span
                key={t.key}
                className="block aspect-square"
                style={{
                  backgroundColor: t.hot
                    ? `color-mix(in srgb, #5bb02a ${t.pct}%, #06122e)`
                    : `color-mix(in srgb, #cfe3ff ${t.pct}%, #06122e)`,
                }}
              />
            ))}
          </div>
          <div className="flex items-center justify-between gap-2 text-sm font-bold font-display">
            <span>Region of interest</span>
            <span className="text-[#5bb02a] whitespace-nowrap">flagged</span>
          </div>
        </div>
      </div>
    </div>
  );
}
