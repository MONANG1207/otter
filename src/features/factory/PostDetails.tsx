import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Navigate, useNavigate } from 'react-router';
import { parseWeightKg } from '../../core/parse';
import type { Grade } from '../../data/models';
import { useUser } from '../../data/session';
import { repo, useDb } from '../../data/store';
import {
  AppButton,
  ChoiceChips,
  NumberField,
  StepBar,
  StickyFooter,
  usePageTitle,
} from '../shared/components';
import styles from './factory.module.css';

export function PostDetails() {
  const { t } = useTranslation();
  const user = useUser();
  const navigate = useNavigate();
  const draft = useDb((s) => (user ? s.drafts[user.id] : undefined));

  usePageTitle('Scrap details | Otter');

  const [grade, setGrade] = useState<Grade>(draft?.grade ?? 'mixed');
  const [weightText, setWeightText] = useState(draft?.weightText ?? '');
  const [unit, setUnit] = useState<'kg' | 't'>(draft?.unit ?? 'kg');
  const [error, setError] = useState('');

  if (!user) return null;
  if (!draft || draft.photos.length === 0) {
    return <Navigate to="/factory/sell/photos" replace />;
  }

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseWeightKg(weightText, unit);
    if (!parsed.ok) {
      setError(
        parsed.error === 'weightTooHigh'
          ? 'Post up to 25,000 kg at a time.'
          : 'Enter a valid whole weight in kg.',
      );
      return;
    }
    repo.saveDraft(user.id, {
      ...draft,
      step: 3,
      grade,
      weightText,
      unit,
    });
    navigate('/factory/sell/pickup');
  };

  return (
    <form className={styles.formWrap} onSubmit={handleNext} noValidate>
      <div className={styles.stackSm}>
        <StepBar current={2} total={3} label="Details" />
        <h1 className={styles.title}>Scrap details</h1>
      </div>

      <ChoiceChips
        label="Grade"
        options={[
          { value: 'mixed', label: 'Mixed steel' },
          { value: 'heavy', label: 'Heavy melting' },
          { value: 'turnings', label: 'Turnings' },
          { value: 'cut', label: 'Cut pieces' },
        ]}
        value={grade}
        onChange={(v) => setGrade(v as Grade)}
      />

      <NumberField
        label="Approximate weight"
        value={weightText}
        onChange={(v) => {
          setWeightText(v);
          if (error) setError('');
        }}
        unitValue={unit}
        onUnitChange={setUnit}
        mode={unit === 't' ? 'decimal' : 'numeric'}
        placeholder={unit === 'kg' ? '1000' : '1.5'}
        error={error}
      />

      <div className={styles.noteCard}>
        <span>Weight is approximate. It will be weighed at pickup.</span>
      </div>

      <StickyFooter>
        <AppButton type="submit" fullWidthOnDesktop>
          {t('core.next')}
        </AppButton>
      </StickyFooter>
    </form>
  );
}
