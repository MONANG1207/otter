import type { OrderEvent, Status } from '../../../data/models';
import styles from './orderSlip.module.css';

const LABELS: Record<Status, string> = {
  draft: 'Draft',
  under_review: 'Under review',
  open: 'Open for offers',
  offer_accepted: 'Offer accepted',
  funded: 'Deposit paid',
  driver_assigned: 'Driver assigned',
  at_pickup: 'Arrived at pickup',
  loaded: 'Loaded and weighed',
  in_transit: 'On the way to recycler',
  delivered: 'Delivered',
  checking: 'Checking weight and quality',
  settled: 'Settled',
  rejected: 'Rejected',
  cancelled: 'Cancelled',
  disputed: 'Held for review',
  returning: 'Returning load',
  returned: 'Returned',
};

export function StageTimeline({
  events,
  current,
}: {
  events: OrderEvent[];
  current: Status;
}) {
  const fmt = new Intl.DateTimeFormat('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
  });

  return (
    <ol className={styles.timeline}>
      {events.map((ev, idx) => {
        const isCurrent = idx === events.length - 1 && ev.status === current && current !== 'settled';
        return (
          <li
            key={`${ev.status}-${ev.at}-${idx}`}
            className={`${styles.stage} ${isCurrent ? styles.stageCurrent : ''}`}
          >
            <span
              className={`${styles.stageDot} ${isCurrent ? styles.stageDotCurrent : ''}`}
              aria-hidden="true"
            />
            <div className={styles.stageText}>
              <span className={styles.stageTitle}>{LABELS[ev.status]}</span>
              <span className={styles.stageMeta}>
                {ev.actorName} · {fmt.format(ev.at)}
              </span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
