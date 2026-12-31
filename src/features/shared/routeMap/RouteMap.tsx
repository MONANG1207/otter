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
  const [truckPos, setTruckPos] = useState({ x: 48, y: 128 });
  const [totalLen, setTotalLen] = useState(260);

  const progress = startedAt !== undefined ? driveProgress(startedAt, now) : 0;
  const eta = etaMinutes(km, progress);

  useEffect(() => {
    const path = pathRef.current;
    if (!path) return;
    const total = path.getTotalLength();
    setTotalLen(total);
    const pt = path.getPointAtLength(total * progress);
    setTruckPos({ x: pt.x, y: pt.y });
  }, [progress]);

  const doneLen = totalLen * progress;

  return (
    <div
      style={{
        backgroundColor: 'var(--color-white)',
        border: 'var(--border-thin)',
        borderRadius: 'var(--radius)',
        padding: 'var(--space-16)',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-12)',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
        <div>
          <span
            style={{
              display: 'block',
              fontSize: '0.75rem',
              fontWeight: 600,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              color: 'var(--color-slate)',
            }}
          >
            LIVE ROUTE
          </span>
          <strong className="tabular">{km} km</strong>
        </div>
        <span
          className="tabular"
          style={{
            backgroundColor: eta === 0 && startedAt !== undefined ? 'var(--color-green-bg)' : 'var(--color-pale-yellow)',
            color: eta === 0 && startedAt !== undefined ? 'var(--color-green)' : 'var(--color-blue)',
            padding: '4px 10px',
            borderRadius: '999px',
            fontSize: 'var(--text-caption)',
            fontWeight: 600,
          }}
        >
          {startedAt === undefined
            ? `Est. ${km} min`
            : eta === 0
              ? 'Arrived'
              : `Arriving in ${eta} min`}
        </span>
      </div>

      <svg
        viewBox="0 0 320 176"
        width="100%"
        role="img"
        aria-label={`Route from ${fromLabel} to ${toLabel}`}
        style={{ backgroundColor: '#F4F2EE', borderRadius: '8px', border: '1px solid #DAD6CE', display: 'block' }}
      >
        {/* Subtle industrial survey grid */}
        <line x1="0" y1="44" x2="320" y2="44" stroke="#E4E0D8" strokeWidth="1" />
        <line x1="0" y1="88" x2="320" y2="88" stroke="#E4E0D8" strokeWidth="1" />
        <line x1="0" y1="132" x2="320" y2="132" stroke="#E4E0D8" strokeWidth="1" />
        <line x1="80" y1="0" x2="80" y2="176" stroke="#E4E0D8" strokeWidth="1" />
        <line x1="160" y1="0" x2="160" y2="176" stroke="#E4E0D8" strokeWidth="1" />
        <line x1="240" y1="0" x2="240" y2="176" stroke="#E4E0D8" strokeWidth="1" />

        {/* Secondary roads */}
        <line x1="0" y1="54" x2="320" y2="34" stroke="#D5D0C7" strokeWidth="4" />
        <line x1="0" y1="122" x2="320" y2="144" stroke="#D5D0C7" strokeWidth="4" />
        <line x1="112" y1="0" x2="96" y2="176" stroke="#D5D0C7" strokeWidth="4" />
        <line x1="224" y1="0" x2="242" y2="176" stroke="#D5D0C7" strokeWidth="4" />

        {/* Remaining route (dashed) */}
        <path
          ref={pathRef}
          d="M 48 128 Q 134 40 272 58"
          fill="none"
          stroke="#5B6670"
          strokeWidth="4"
          strokeDasharray="6 6"
          strokeLinecap="round"
        />

        {/* Completed route (solid Furnace blue) */}
        <path
          d="M 48 128 Q 134 40 272 58"
          fill="none"
          stroke="#17324D"
          strokeWidth="5"
          strokeDasharray={`${doneLen} ${totalLen}`}
          strokeLinecap="round"
        />

        {/* Start marker & pill */}
        <circle cx="48" cy="128" r="8" fill="#F2B705" stroke="#17324D" strokeWidth="2.5" />
        <rect x="12" y="142" width="76" height="20" rx="4" fill="#FFFFFF" stroke="#DAD6CE" />
        <text x="50" y="156" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#17324D">
          {fromLabel}
        </text>

        {/* End marker & pill */}
        <circle cx="272" cy="58" r="8" fill="#1F7A4D" stroke="#17324D" strokeWidth="2.5" />
        <rect x="230" y="18" width="80" height="20" rx="4" fill="#FFFFFF" stroke="#DAD6CE" />
        <text x="270" y="32" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#17324D">
          {toLabel}
        </text>

        {/* Moving truck */}
        <g transform={`translate(${truckPos.x}, ${truckPos.y})`}>
          <rect x="-13" y="-9" width="26" height="18" rx="4" fill="#17324D" stroke="#FFFFFF" strokeWidth="2" />
          <rect x="4" y="-5" width="6" height="10" rx="1.5" fill="#F2B705" />
          <circle cx="-6" cy="10" r="3" fill="#17324D" />
          <circle cx="6" cy="10" r="3" fill="#17324D" />
        </g>
      </svg>
    </div>
  );
}
