import { Link } from 'react-router';
import { company, hasContactInfo } from '../../content/company';
import { AppButton, snack, usePageTitle } from '../shared/components';
import styles from './public.module.css';

export function Contact() {
  usePageTitle('Contact Otter');

  return (
    <div className={styles.page}>
      <section className={styles.col}>
        <h1 className={styles.h1}>Talk to us</h1>
        <p>For a running order, please keep your order number ready.</p>
      </section>

      {hasContactInfo(company) ? (
        <section className={styles.col}>
          <div className={styles.card}>
            {company.phone ? (
              <div className={styles.kvRow}>
                <span>Phone</span>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <a href={`tel:${company.phone}`}>{company.phone}</a>
                  <button
                    type="button"
                    onClick={async () => {
                      await navigator.clipboard.writeText(company.phone);
                      snack('Number copied');
                    }}
                  >
                    Copy number
                  </button>
                </div>
              </div>
            ) : null}
            {company.whatsapp ? (
              <div className={styles.kvRow}>
                <span>WhatsApp</span>
                <a href={`https://wa.me/${company.whatsapp.replace(/\D/g, '')}`}>{company.whatsapp}</a>
              </div>
            ) : null}
            {company.supportEmail ? (
              <div className={styles.kvRow}>
                <span>Support email</span>
                <a href={`mailto:${company.supportEmail}`}>{company.supportEmail}</a>
              </div>
            ) : null}
            {company.careersEmail ? (
              <div className={styles.kvRow}>
                <span>Careers email</span>
                <a href={`mailto:${company.careersEmail}`}>{company.careersEmail}</a>
              </div>
            ) : null}
            {company.address ? (
              <div className={styles.kvRow}>
                <span>Office address</span>
                <span>{company.address}</span>
              </div>
            ) : null}
            {company.hours ? (
              <div className={styles.kvRow}>
                <span>Office hours</span>
                <span>{company.hours}</span>
              </div>
            ) : null}
          </div>

          {company.phone ? (
            <AppButton onClick={() => { window.location.href = `tel:${company.phone}`; }}>
              Call us
            </AppButton>
          ) : null}
        </section>
      ) : null}

      <section className={styles.col}>
        <h2 className={styles.h2}>Before you write</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-16)' }}>
          <Link to="/help">Help</Link>
          <Link to="/pricing">Pricing</Link>
          <Link to="/how-it-works">How it works</Link>
        </div>
      </section>
    </div>
  );
}
