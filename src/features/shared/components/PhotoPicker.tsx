import { Camera, Image as ImageIcon } from '@phosphor-icons/react';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import type { Photo } from '../../../data/models';
import { shrinkPhoto } from '../../../data/photos';
import { AppButton } from './AppButton';
import { snack } from './snackState';
import styles from './components.module.css';

export type SamplePhotoOption = {
  id: string;
  src: string;
  label: string;
};

export type PhotoPickerProps = {
  photos: Photo[];
  onChange: (photos: Photo[]) => void;
  max: number;
  samples: readonly SamplePhotoOption[];
};

function nextSamplePhoto(sample: SamplePhotoOption, count: number): Photo {
  return { id: `${sample.id}-${crypto.randomUUID()}-${count}`, src: sample.src };
}

export function PhotoPicker({ photos, onChange, max, samples }: PhotoPickerProps) {
  const { t } = useTranslation();
  const cameraRef = useRef<HTMLInputElement | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const isCoarse =
    typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const room = max - photos.length;
    if (room <= 0) return;

    const added: Photo[] = [];
    for (const file of Array.from(files).slice(0, room)) {
      try {
        const shrunk = await shrinkPhoto(file);
        added.push(shrunk);
      } catch {
        snack(t('errors.photoFailed', { defaultValue: 'Photo not added. Use a sample photo.' }));
      }
    }
    if (added.length > 0) {
      onChange([...photos, ...added]);
    }
  };

  const addSample = (sample: SamplePhotoOption) => {
    if (photos.length >= max) return;
    onChange([...photos, nextSamplePhoto(sample, photos.length)]);
  };

  return (
    <div className={styles.field}>
      {photos.length > 0 ? (
        <div className={styles.photoGrid}>
          {photos.map((p, idx) => (
            <div key={p.id} className={styles.photoThumb}>
              <img src={p.src} alt={`Scrap photo ${idx + 1}`} />
              <button
                type="button"
                className={styles.photoRemove}
                onClick={() => onChange(photos.filter((item) => item.id !== p.id))}
              >
                {t('common.remove', { defaultValue: 'Remove' })}
              </button>
            </div>
          ))}
        </div>
      ) : null}

      {photos.length < max ? (
        <>
          <div className={styles.photoActions}>
            {isCoarse ? (
              <AppButton variant="secondary" onClick={() => cameraRef.current?.click()}>
                <Camera size={20} />
                <span>{t('photos.takePhoto', { defaultValue: 'Take photo' })}</span>
              </AppButton>
            ) : null}
            <AppButton variant="secondary" onClick={() => fileRef.current?.click()}>
              <ImageIcon size={20} />
              <span>{t('photos.choosePhoto', { defaultValue: 'Choose photo' })}</span>
            </AppButton>
          </div>

          <input
            ref={cameraRef}
            type="file"
            accept="image/*"
            capture="environment"
            hidden
            onChange={(e) => {
              void handleFiles(e.target.files);
              e.target.value = '';
            }}
          />
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            multiple={max > 1}
            hidden
            onChange={(e) => {
              void handleFiles(e.target.files);
              e.target.value = '';
            }}
          />

          <div className={styles.field}>
            <span className={styles.label}>
              {t('photos.useSample', { defaultValue: 'Use sample photo' })}
            </span>
            <div className={styles.chipsRow}>
              {samples.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className={styles.chip}
                  onClick={() => addSample(s)}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
