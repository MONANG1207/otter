import { useState } from 'react';
import { useNavigate } from 'react-router';
import { distanceKm } from '../../core/areas';
import { formatKg, formatPrice } from '../../core/format';
import type { Grade } from '../../data/models';
import { useUser } from '../../data/session';
import { useDb, useNow } from '../../data/store';
import { ChoiceChips, EmptyState, usePageTitle } from '../shared/components';
import styles from '../factory/factory.module.css';

type GradeFilter = 'all' | Grade;
type DistFilter = '10' | '25' | 'any';

export function RecyclerHome() {
  const user = useUser();
  const navigate = useNavigate();
  const now = useNow(60_000);
  const listings = useDb((s) => s.listings.filter((l) => l.status === 'open'));
  const users = useDb((s) => s.users);

  const [grade, setGrade] = useState<GradeFilter>('all');
  const [dist, setDist] = useState<DistFilter>('any');

  usePageTitle('Available scrap | Otter');

  if (!user) return null;

  const filtered = listings.filter((l) => {
    if (grade !== 'all' && l.grade !== grade) return false;
    const km = distanceKm(l.area, user.area);
    if (dist === '10' && km > 10) return false;
    if (dist === '25' && km > 25) return false;
    return true;
  });

  return (
    <div className={styles.stack}>
      <h1 className={styles.title}>Available scrap</h1>

      <ChoiceChips
        label="Grade"
        options={[
          { value: 'all', label: 'All' },
          { value: 'mixed', label: 'Mixed steel' },
          { value: 'heavy', label: 'Heavy melting' },
          { value: 'turnings', label: 'Turnings' },
          { value: 'cut', label: 'Cut pieces' },
        ]}
        value={grade}
        onChange={(v) => setGrade(v as GradeFilter)}
      />

      <ChoiceChips
        label="Distance"
        options={[
          { value: '10', label: 'Within 10 km' },
          { value: '25', label: 'Within 25 km' },
          { value: 'any', label: 'Any' },
        ]}
        value={dist}
        onChange={(v) => setDist(v as DistFilter)}
      />

      {filtered.length === 0 ? (
        <EmptyState
          text="No scrap matches these filters."
          actionLabel="Show all"
          onAction={() => {
            setGrade('all');
            setDist('any');
          }}
        />
      ) : (
        <div className={styles.stackSm}>
          {filtered.map((l) => {
            const factory = users.find((u) => u.id === l.factoryId);
            const km = distanceKm(l.area, user.area);
            const minsAgo = Math.max(1, Math.round((now - l.createdAt) / 60_000));
            return (
              <button
                key={l.id}
                type="button"
                onClick={() => navigate(`/recycler/listing/${l.id}`)}
                className={styles.card}
                style={{ textAlign: 'left', width: '100%' }}
              >
                <div style={{ display: 'flex', gap: 'var(--space-12)', alignItems: 'center' }}>
                  {l.photos[0] ? (
                    <img
                      src={l.photos[0].src}
                      alt={`${l.grade} scrap`}
                      className={styles.thumb}
                    />
                  ) : null}
                  <div className={styles.stackSm} style={{ gap: '4px', flex: 1 }}>
                    <strong>
                      {l.grade} · about {formatKg(l.weightKg)}
                    </strong>
                    <span className={styles.muted}>
                      {l.area} · {km} km away
                    </span>
                    <span className={styles.muted}>
                      Posted {minsAgo} min ago · Rating {factory?.rating ?? 4.5}
                    </span>
                    {l.expectedPricePaise ? (
                      <span className={styles.muted}>
                        Expected: {formatPrice(l.expectedPricePaise)}
                      </span>
                    ) : null}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
