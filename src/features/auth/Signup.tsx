import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Navigate, useNavigate } from 'react-router';
import { SIGNUP_AREAS } from '../../core/areas';
import { isValidGst, isValidIfsc } from '../../core/parse';
import type { Area, Grade, Photo, VehicleType } from '../../data/models';
import { setUserId } from '../../data/session';
import { repo } from '../../data/store';
import type { Lang } from '../../l10n';
import {
  AppButton,
  AppTextField,
  ChoiceChips,
  PhotoPicker,
  useAction,
  useLeaveGuard,
  usePageTitle,
} from '../shared/components';
import { VERIFIED_NEW_PHONE_KEY } from './Login';
import styles from './auth.module.css';

const SAMPLE_DOCS = [
  { id: 'doc-1', src: '/samples/mixed.svg', label: 'Sample document 1' },
  { id: 'doc-2', src: '/samples/heavy.svg', label: 'Sample document 2' },
];

export function Signup({ role }: { role: 'factory' | 'recycler' | 'driver' }) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { run, busy } = useAction();

  usePageTitle(`Sign up (${role}) | Otter`);

  const verifiedPhone =
    typeof window !== 'undefined' ? sessionStorage.getItem(VERIFIED_NEW_PHONE_KEY) : null;

  const totalSteps = role === 'factory' ? 3 : 4;
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [gst, setGst] = useState('');
  const [address, setAddress] = useState('');
  const [area, setArea] = useState<Area>('Vatva GIDC');
  const [materials, setMaterials] = useState<Grade[]>(['mixed']);
  const [licence, setLicence] = useState('');
  const [vehicleType, setVehicleType] = useState<VehicleType>('Tempo');
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [docs, setDocs] = useState<Photo[]>([]);
  const [holder, setHolder] = useState('');
  const [account, setAccount] = useState('');
  const [ifsc, setIfsc] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const dirty = !submitted && (name.trim() !== '' || company.trim() !== '' || holder.trim() !== '');
  useLeaveGuard(dirty);

  if (!verifiedPhone) {
    return <Navigate to="/login" replace />;
  }

  const nextStep = () => {
    setError('');
    if (step === 1) {
      if (!name.trim()) {
        setError('Enter your name.');
        return;
      }
      if (role === 'driver') {
        if (!licence.trim()) {
          setError('Enter your driving licence number.');
          return;
        }
      } else {
        if (!company.trim()) {
          setError('Enter your company name.');
          return;
        }
        if (!isValidGst(gst)) {
          setError('Enter a valid 15-character GST number.');
          return;
        }
      }
      setStep(2);
      return;
    }

    if (step === 2) {
      if (role === 'driver') {
        if (!vehicleNumber.trim()) {
          setError('Enter your vehicle number.');
          return;
        }
      } else if (!address.trim()) {
        setError('Enter your address.');
        return;
      }
      setStep(3);
      return;
    }

    if (step === 3 && role !== 'factory') {
      if (docs.length === 0) {
        setError('Add a photo or sample document.');
        return;
      }
      setStep(4);
      return;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!holder.trim() || !account.trim()) {
      setError('Enter your bank account details.');
      return;
    }
    if (!isValidIfsc(ifsc)) {
      setError('Enter a valid 11-character IFSC code.');
      return;
    }

    const user = await run(() =>
      repo.signup(role, {
        name,
        company: role === 'driver' ? name : company,
        phone: verifiedPhone,
        language: (i18n.language as Lang) || 'en',
        area,
        address: role === 'driver' ? undefined : address,
        gst: role === 'driver' ? undefined : gst,
        licence: role === 'driver' ? licence : undefined,
        vehicle: role === 'driver' ? { type: vehicleType, number: vehicleNumber } : undefined,
        materials: role === 'recycler' ? materials : undefined,
        bank: { holder, account, ifsc },
        documents: docs,
      }),
    );

    if (user) {
      setSubmitted(true);
      sessionStorage.removeItem(VERIFIED_NEW_PHONE_KEY);
      setUserId(user.id);
      navigate('/waiting', { replace: true });
    }
  };

  const isFinalStep = step === totalSteps;

  return (
    <form className={styles.stack} onSubmit={handleSubmit} noValidate>
      <div className={styles.stackSm}>
        <span className={styles.caption}>
          Step {step} of {totalSteps}
        </span>
        <h1 className={styles.title}>
          {role === 'factory'
            ? 'Factory details'
            : role === 'recycler'
              ? 'Recycler details'
              : 'Driver details'}
        </h1>
      </div>

      {step === 1 ? (
        <div className={styles.stackSm}>
          <AppTextField label="Full name" value={name} onChange={setName} />
          {role === 'driver' ? (
            <AppTextField label="Driving licence number" value={licence} onChange={setLicence} />
          ) : (
            <>
              <AppTextField label="Company name" value={company} onChange={setCompany} />
              <AppTextField
                label="GST number"
                value={gst}
                onChange={setGst}
                maxLength={15}
                placeholder="24AABCP1234A1Z5"
              />
            </>
          )}
        </div>
      ) : null}

      {step === 2 ? (
        <div className={styles.stackSm}>
          {role === 'driver' ? (
            <>
              <ChoiceChips
                label="Vehicle type"
                options={[
                  { value: 'Tempo', label: 'Tempo (up to 1.5 t)' },
                  { value: 'Truck', label: 'Truck (up to 10 t)' },
                  { value: 'Trailer', label: 'Trailer (up to 25 t)' },
                ]}
                value={vehicleType}
                onChange={(v) => setVehicleType(v as VehicleType)}
              />
              <AppTextField
                label="Vehicle number"
                value={vehicleNumber}
                onChange={setVehicleNumber}
                placeholder="GJ-01-XX-1234"
              />
            </>
          ) : (
            <AppTextField label="Address" value={address} onChange={setAddress} />
          )}
          <ChoiceChips
            label="Industrial area"
            options={SIGNUP_AREAS.map((a) => ({ value: a, label: a }))}
            value={area}
            onChange={(v) => setArea(v as Area)}
          />
        </div>
      ) : null}

      {step === 3 && role === 'recycler' ? (
        <div className={styles.stackSm}>
          <ChoiceChips
            label="Materials bought"
            multiple
            options={[
              { value: 'mixed', label: 'Mixed steel' },
              { value: 'heavy', label: 'Heavy melting' },
              { value: 'turnings', label: 'Turnings' },
              { value: 'cut', label: 'Cut pieces' },
            ]}
            value={materials}
            onChange={(v) => setMaterials(v as Grade[])}
          />
          <span className={styles.rowTitle}>Recycling authorisation</span>
          <PhotoPicker photos={docs} onChange={setDocs} max={1} samples={SAMPLE_DOCS} />
        </div>
      ) : null}

      {step === 3 && role === 'driver' ? (
        <div className={styles.stackSm}>
          <span className={styles.rowTitle}>Vehicle insurance</span>
          <PhotoPicker photos={docs} onChange={setDocs} max={1} samples={SAMPLE_DOCS} />
        </div>
      ) : null}

      {isFinalStep ? (
        <div className={styles.stackSm}>
          <AppTextField label="Bank account holder" value={holder} onChange={setHolder} />
          <AppTextField label="Account number" value={account} onChange={setAccount} />
          <AppTextField
            label="IFSC code"
            value={ifsc}
            onChange={setIfsc}
            maxLength={11}
            placeholder="SBIN0001234"
          />
        </div>
      ) : null}

      {error ? <p style={{ color: 'var(--color-rust)', fontWeight: 500 }}>{error}</p> : null}

      <div className={styles.stackSm}>
        {isFinalStep ? (
          <AppButton type="submit" busy={busy} fullWidthOnDesktop>
            Submit for approval
          </AppButton>
        ) : (
          <AppButton fullWidthOnDesktop onClick={nextStep}>
            {t('core.next')}
          </AppButton>
        )}
        {step > 1 ? (
          <AppButton variant="secondary" fullWidthOnDesktop onClick={() => setStep((s) => s - 1)}>
            Back
          </AppButton>
        ) : null}
      </div>
    </form>
  );
}
