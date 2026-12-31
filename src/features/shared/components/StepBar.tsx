import styles from './components.module.css';

export function StepBar({
  current,
  total,
  label,
}: {
  current: number;
  total: number;
  label?: string;
}) {
  return (
    <div className={styles.stepBarWrap}>
      <div className={styles.stepBarHeader}>
        <span className={styles.stepKicker}>
          STEP {current} OF {total}
        </span>
        {label ? <span className={styles.stepLabel}>{label}</span> : null}
      </div>
      <div className={styles.stepTrack} aria-hidden="true">
        {Array.from({ length: total }, (_, idx) => {
          const stepNo = idx + 1;
          const stateClass =
            stepNo < current
              ? styles.stepSegDone
              : stepNo === current
                ? styles.stepSegActive
                : styles.stepSegTodo;
          return <span key={stepNo} className={`${styles.stepSeg} ${stateClass}`} />;
        })}
      </div>
    </div>
  );
}
