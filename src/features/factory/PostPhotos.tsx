import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { maxPhotosPerListing } from '../../core/config';
import type { Draft, Grade } from '../../data/models';
import { useUser } from '../../data/session';
import { repo, useDb } from '../../data/store';
import {
  AppButton,
  ChoiceChips,
  PhotoPicker,
  StepBar,
  StickyFooter,
  usePageTitle,
} from '../shared/components';
import styles from './factory.module.css';

const SAMPLE_OPTIONS = [
  { id: 'mixed', src: '/samples/mixed.svg', label: 'Mixed steel' },
  { id: 'heavy', src: '/samples/heavy.svg', label: 'Heavy melting' },
  { id: 'turnings', src: '/samples/turnings.svg', label: 'Turnings' },
  { id: 'cut', src: '/samples/cut.svg', label: 'Cut pieces' },
] as const;

export function PostPhotos() {
  const { t } = useTranslation();
  const user = useUser();
  const navigate = useNavigate();
  const savedDraft = useDb((s) => (user ? s.drafts[user.id] : undefined));

  usePageTitle('Add photos | Otter');

  const [photos, setPhotos] = useState(savedDraft?.photos ?? []);
  const [grade, setGrade] = useState<Grade>(savedDraft?.grade ?? 'mixed');
  const [showGradeEdit, setShowGradeEdit] = useState(false);
  const [error, setError] = useState('');

  if (!user) return null;

  const handleNext = () => {
    if (photos.length < 1) {
      setError('Add at least 1 photo.');
      return;
    }
    const nextDraft: Draft = {
      step: 2,
      photos,
      grade,
      weightText: savedDraft?.weightText ?? '',
      unit: savedDraft?.unit ?? 'kg',
      date: savedDraft?.date,
      slot: savedDraft?.slot,
    };
    repo.saveDraft(user.id, nextDraft);
    navigate('/factory/sell/details');
  };

  return (
    <div className={styles.formWrap}>
      <div className={styles.stackSm}>
        <StepBar current={1} total={3} label="Photos" />
        <h1 className={styles.title}>Add photos of the scrap</h1>
      </div>

      <PhotoPicker
        photos={photos}
        onChange={(p) => {
          setPhotos(p);
          if (error) setError('');
        }}
        max={maxPhotosPerListing}
        samples={SAMPLE_OPTIONS}
      />

      {photos.length > 0 ? (
        <div className={styles.noteCard}>
          <strong>Suggestion: Mild steel scrap, {grade}</strong>
          <span className={styles.muted}>Suggested from the photo. Please check.</span>
          {!showGradeEdit ? (
            <button
              type="button"
              onClick={() => setShowGradeEdit(true)}
              style={{
                background: 'none',
                border: 'none',
                padding: 0,
                textAlign: 'left',
                textDecoration: 'underline',
                fontWeight: 600,
              }}
            >
              Change
            </button>
          ) : (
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
          )}
        </div>
      ) : null}

      {error ? <p style={{ color: 'var(--color-rust)', fontWeight: 500 }}>{error}</p> : null}

      <StickyFooter>
        <AppButton fullWidthOnDesktop onClick={handleNext}>
          {t('core.next')}
        </AppButton>
      </StickyFooter>
    </div>
  );
}
