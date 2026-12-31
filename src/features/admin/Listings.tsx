import { useState } from 'react';
import { formatKg } from '../../core/format';
import { useUser } from '../../data/session';
import { repo, useDb } from '../../data/store';
import {
  AppButton,
  ChoiceChips,
  ConfirmSheet,
  StatusPill,
  snack,
  useAction,
  usePageTitle,
} from '../shared/components';
import styles from '../factory/factory.module.css';

export function AdminListings() {
  const admin = useUser();
  const { run, busy } = useAction();
  const pending = useDb((s) => s.listings.filter((l) => l.status === 'under_review'));
  const users = useDb((s) => s.users);

  const [rejectId, setRejectId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState<'photoUnclear' | 'banned'>('photoUnclear');

  usePageTitle('Listings to review | Otter');

  if (!admin) return null;

  return (
    <div className={styles.stack}>
      <h1 className={styles.title}>Listings to review</h1>

      {pending.length === 0 ? (
        <div className={styles.card}>
          <p>No listings waiting for review.</p>
        </div>
      ) : (
        <div className={styles.stackSm}>
          {pending.map((l) => {
            const factory = users.find((u) => u.id === l.factoryId);
            return (
              <div key={l.id} className={styles.card}>
                <div className={styles.rowBetween}>
                  <strong>
                    {l.grade} · {formatKg(l.weightKg)}
                  </strong>
                  <StatusPill status={l.status} />
                </div>
                <span>
                  {factory?.company ?? 'Factory'} · {l.area}
                </span>
                <span className={styles.muted}>
                  Pickup: {l.date} ({l.slot}) · {l.address}
                </span>

                <div className={styles.thumbRow}>
                  {l.photos.map((p, idx) => (
                    <img
                      key={p.id}
                      src={p.src}
                      alt={`${l.grade} photo ${idx + 1}`}
                      className={styles.thumb}
                    />
                  ))}
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-8)' }}>
                  <AppButton
                    busy={busy}
                    onClick={async () => {
                      await run(() => repo.decideListing(admin.id, l.id, true));
                      snack('Listing approved. Recyclers notified.');
                    }}
                  >
                    Approve listing
                  </AppButton>
                  <AppButton
                    variant="danger"
                    busy={busy}
                    onClick={() => setRejectId(l.id)}
                  >
                    Reject
                  </AppButton>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {rejectId ? (
        <div className={styles.card}>
          <ChoiceChips
            label="Reason for rejection"
            options={[
              { value: 'photoUnclear', label: 'Photo unclear' },
              { value: 'banned', label: 'Banned or hazardous material' },
            ]}
            value={rejectReason}
            onChange={(v) => setRejectReason(v as 'photoUnclear' | 'banned')}
          />
        </div>
      ) : null}

      <ConfirmSheet
        open={Boolean(rejectId)}
        title="Reject this listing?"
        confirmLabel="Reject listing"
        danger
        busy={busy}
        onConfirm={async () => {
          if (!rejectId) return;
          await run(() => repo.decideListing(admin.id, rejectId, false, rejectReason));
          setRejectId(null);
          snack('Listing rejected.');
        }}
        onClose={() => setRejectId(null)}
      />
    </div>
  );
}
