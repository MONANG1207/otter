import { useEffect, useRef, useState } from 'react';
import { driveProgress, etaMinutes } from '../../../core/trip';
import { useNow } from '../../../data/store';

export function RouteMap({
  fromLabel,
  toLabel,
  km,
  startedAt,
}: {
  fromLabel: string;
  toLabel: string;
  km: number;
  startedAt?: number;
}) {
  const now = useNow(200);
  const pathRef = useRef<SVGPathElement | null>(null);
  const [truckPos, setTruckPos] = useState({ x: 44, y: 128 });

  const progress = startedAt !== undefined ? driveProgress(startedAt, now) : 0;
  const eta = etaMinutes(km, progress);

  useEffect(() => {
    const path = pathRef.current;
    if (!path) return;
    const total = path.getTotalLength();
    const pt = path.getPointAtLength(total * progress);
    setTruckPos({ x: pt.x, y: pt.y });
  }, [progress]);

  return (
    <div
      style={{
        backgroundColor: 'var(--color-white)',
        border: 'var(--border-thin)',
        borderRadius: 'var(--radius)',
        padding: 'var(--space-12)',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-8)',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-label)' }}>
        <strong>{km} km route</strong>
        <span style={{ color: 'var(--color-slate)' }}>
          {startedAt === undefined
            ? `Estimated ${km} min`
            : eta === 0
              ? 'Arrived'
              : `Arriving in ${eta} min`}
        </span>
      </div>

      <svg
        viewBox="0 0 320 170"
        width="100%"
        role="img"
        aria-label={`Route from ${fromLabel} to ${toLabel}`}
        style={{ backgroundColor: '#F4F2EE', borderRadius: '8px', display: 'block' }}
      >
        {/* Background minor roads */}
        <line x1="0" y1="50" x2="320" y2="35" stroke="#DAD6CE" strokeWidth="4" />
        <line x1="0" y1="120" x2="320" y2="140" stroke="#DAD6CE" strokeWidth="4" />
        <line x1="110" y1="0" x2="95" y2="170" stroke="#DAD6CE" strokeWidth="4" />
        <line x1="225" y1="0" x2="240" y2="170" stroke="#DAD6CE" strokeWidth="4" />

        {/* Main route */}
        <path
          ref={pathRef}
          d="M 44 128 Q 130 42 276 58"
          fill="none"
          stroke="#17324D"
          strokeWidth="5"
          strokeLinecap="round"
        />

        {/* Start marker */}
        <circle cx="44" cy="128" r="8" fill="#F2B705" stroke="#17324D" strokeWidth="2.5" />
        <text x="44" y="152" textAnchor="middle" fontSize="11" fontWeight="600" fill="#17324D">
          {fromLabel}
        </text>

        {/* End marker */}
        <circle cx="276" cy="58" r="8" fill="#1F7A4D" stroke="#17324D" strokeWidth="2.5" />
        <text x="276" y="38" textAnchor="middle" fontSize="11" fontWeight="600" fill="#17324D">
          {toLabel}
        </text>

        {/* Moving truck */}
        <g transform={`translate(${truckPos.x}, ${truckPos.y})`}>
          <rect x="-11" y="-8" width="22" height="16" rx="4" fill="#17324D" stroke="#FFFFFF" strokeWidth="2" />
          <circle cx="-5" cy="9" r="3" fill="#17324D" />
          <circle cx="5" cy="9" r="3" fill="#17324D" />
        </g>
      </svg>
    </div>
  );
}
