import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { company } from '../../content/company';
import { JOB_COPY, applicationMail, jobs, visibleJobs } from '../../content/jobs';
import { isValidMobile } from '../../core/parse';
import { AppButton, AppTextField, snack, usePageTitle } from '../shared/components';
import styles from './public.module.css';

export function JobDetail() {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const today = new Date().toISOString().slice(0, 10);
  const openJobs = visibleJobs(jobs, today);
  const job = openJobs.find((j) => j.id === jobId);
  const copy = jobId ? JOB_COPY[jobId] : undefined;

  usePageTitle(`${copy?.title ?? 'Position'} | Careers at Otter`);

  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [city, setCity] = useState('');
  const [years, setYears] = useState('');
  const [why, setWhy] = useState('');
  const [error, setError] = useState('');
  const [opened, setOpened] = useState(false);

  if (!job || !copy) {
    return (
      <div className={styles.col}>
        <h1 className={styles.h1}>This position is closed.</h1>
        <AppButton onClick={() => navigate('/careers')}>See open positions</AppButton>
      </div>
    );
  }

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Enter your full name.');
      return;
    }
    if (!isValidMobile(mobile)) {
      setError('Enter a 10-digit mobile number.');
      return;
    }
    setError('');
    const url = applicationMail(company.careersEmail, copy.title, {
      name,
      mobile,
      city,
      years,
      why,
    });
    window.location.href = url;
    setOpened(true);
  };

  return (
    <div className={styles.page}>
      <section className={styles.col}>
        <h1 className={styles.h1}>{copy.title}</h1>
        <p className={styles.muted}>
          {[job.location, job.type, job.salary, job.lastDate ? `Apply by ${job.lastDate}` : '']
            .filter(Boolean)
            .join(' · ')}
        </p>
      </section>

      <section className={styles.col}>
        <h2 className={styles.h2}>About the job</h2>
        <p>{copy.about}</p>

        <h2 className={styles.h2}>What you will do</h2>
        <ul className={styles.list}>
          {copy.doList.map((i) => (
            <li key={i}>{i}</li>
          ))}
        </ul>

        <h2 className={styles.h2}>What you need</h2>
        <ul className={styles.list}>
          {copy.needList.map((i) => (
            <li key={i}>{i}</li>
          ))}
        </ul>

        <h2 className={styles.h2}>Good to have</h2>
        <ul className={styles.list}>
          {copy.goodList.map((i) => (
            <li key={i}>{i}</li>
          ))}
        </ul>
      </section>

      {company.careersEmail ? (
        <form className={styles.col} onSubmit={handleApply} noValidate>
          <h2 className={styles.h2}>Apply</h2>
          <AppTextField label="Full name" value={name} onChange={setName} />
          <AppTextField label="Mobile number" type="tel" maxLength={10} value={mobile} onChange={setMobile} />
          <AppTextField label="City" value={city} onChange={setCity} />
          <AppTextField label="Years of experience" value={years} onChange={setYears} />
          <AppTextField label="Why this job?" maxLength={500} value={why} onChange={setWhy} />

          {error ? <p style={{ color: 'var(--color-rust)', fontWeight: 500 }}>{error}</p> : null}

          <p className={styles.muted}>
            This opens your email app with your details filled in. Please attach your resume before you send.
          </p>

          <AppButton type="submit">Open email</AppButton>

          {company.whatsapp ? (
            <AppButton
              variant="secondary"
              onClick={() => {
                window.open(`https://wa.me/${company.whatsapp.replace(/\D/g, '')}`, '_blank');
              }}
            >
              Use WhatsApp
            </AppButton>
          ) : null}

          {opened ? (
            <div className={styles.note}>
              <p>Your email app should open. If it does not, write to {company.careersEmail}.</p>
              <button
                type="button"
                onClick={async () => {
                  await navigator.clipboard.writeText(company.careersEmail);
                  snack('Address copied');
                }}
              >
                Copy address
              </button>
            </div>
          ) : null}
        </form>
      ) : null}
    </div>
  );
}
