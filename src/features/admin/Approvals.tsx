import { useState } from 'react';
import { useUser } from '../../data/session';
import { repo, useDb } from '../../data/store';
import {
  AppButton,
  AppTextField,
  ConfirmSheet,
  EmptyState,
  StatusPill,
  snack,
  useAction,
  usePageTitle,
} from '../shared/components';
import styles from '../factory/factory.module.css';

export function Approvals() {
  const admin = useUser();
  const { run, busy } = useAction();
  const pending = useDb((s) => s.users.filter((u) => u.status === 'pending'));

  const [rejectUserId, setRejectUserId] = useState<string | null>(null);
  const [reason, setReason] = useState('');

  usePageTitle('Approvals | Otter');

  if (!admin) return null;

  return (
    <div className={styles.stack}>
      <h1 className={styles.title}>Pending approvals</h1>

      {pending.length === 0 ? (
        <EmptyState
          text="No accounts waiting for approval."
          actionLabel="View listings"
          onAction={() => {}}
        />
      ) : (
        <div className={styles.stackSm}>
          {pending.map((u) => (
            <div key={u.id} className={styles.card}>
              <div className={styles.rowBetween}>
                <strong>{u.company}</strong>
                <StatusPill status={u.status} />
              </div>
              <span>
                {u.name} · {u.role} · {u.area}
              </span>
              <span className={styles.muted}>
                +91 {u.phone} {u.gst ? `· GST ${u.gst}` : ''}
                {u.vehicle ? `· ${u.vehicle.type} ${u.vehicle.number}` : ''}
              </span>

              {u.documents.length > 0 ? (
                <div className={styles.thumbRow}>
                  {u.documents.map((doc, idx) => (
                    <img
                      key={doc.id}
                      src={doc.src}
                      alt={`${u.company} document ${idx + 1}`}
                      className={styles.thumb}
                    />
                  ))}
                </div>
              ) : null}

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-8)' }}>
                <AppButton
                  busy={busy}
                  onClick={async () => {
                    await run(() => repo.decideUser(admin.id, u.id, true));
                    snack(`${u.company} approved.`);
                  }}
                >
                  Approve
                </AppButton>
                <AppButton
                  variant="danger"
                  busy={busy}
                  onClick={() => {
                    setRejectUserId(u.id);
                    setReason('');
                  }}
                >
                  Reject
                </AppButton>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmSheet
        open={Boolean(rejectUserId)}
        title="Reject account?"
        confirmLabel="Reject"
        danger
        busy={busy}
        onConfirm={async () => {
          if (!rejectUserId) return;
          await run(() => repo.decideUser(admin.id, rejectUserId, false, reason));
          setRejectUserId(null);
          snack('Account rejected.');
        }}
        onClose={() => setRejectUserId(null)}
      />

      {rejectUserId ? (
        <div style={{ position: 'fixed', bottom: 200, left: 16, right: 16, zIndex: 55, maxWidth: 440, margin: '0 auto', background: '#fff', padding: 12, borderRadius: 12, border: '1px solid var(--color-line)' }}>
          <AppTextField label="Reason" value={reason} onChange={setReason} placeholder="Documents unclear" />
        </div>
      ) : null}
    </div>
  );
}
