import { Link, useNavigate } from 'react-router';
import { company, hasContactInfo } from '../../content/company';
import { AppButton, usePageTitle } from '../shared/components';
import styles from './public.module.css';

const TYPES = [
  {
    name: 'Mixed steel',
    img: '/samples/mixed.svg',
    looks: 'Different shapes and thicknesses together',
    from: 'General fabrication and maintenance work',
    tip: 'Show the whole pile and one close-up',
  },
  {
    name: 'Heavy melting',
    img: '/samples/heavy.svg',
    looks: 'Thick, heavy pieces such as beams, plates and old machine parts',
    from: 'Dismantling and heavy fabrication',
    tip: 'Place something beside it to show thickness',
  },
  {
    name: 'Turnings',
    img: '/samples/turnings.svg',
    looks: 'Curly or chipped metal from machines',
    from: 'Lathe, drilling and milling work',
    tip: 'Show if it is dry or oily',
  },
  {
    name: 'Cut pieces',
    img: '/samples/cut.svg',
    looks: 'Flat or regular offcuts, mostly one thickness',
    from: 'Press shops, laser and gas cutting',
    tip: 'Show the edges and thickness',
  },
];

export function ScrapTypes() {
  const navigate = useNavigate();
  usePageTitle('Steel scrap types we accept | Otter');

  return (
    <div className={styles.page}>
      <section className={styles.col}>
        <h1 className={styles.h1}>Which scrap do you have?</h1>
        <p>Choose the closest type. The recycler will check it on delivery.</p>
      </section>

      <section className={styles.col}>
        {TYPES.map((item) => (
          <div key={item.name} className={styles.scrapRow}>
            <img src={item.img} alt={item.name} className={styles.scrapImg} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <strong className={styles.h3}>{item.name}</strong>
              <p>
                <strong>What it looks like:</strong> {item.looks}
              </p>
              <p>
                <strong>Usually comes from:</strong> {item.from}
              </p>
              <p>
                <strong>Photo tip:</strong> {item.tip}
              </p>
            </div>
          </div>
        ))}
      </section>

      <section className={styles.col}>
        <h2 className={styles.h2}>What we do not accept</h2>
        <p>
          Closed cylinders or sealed containers; batteries; explosive or military scrap; radioactive
          or medical items; scrap soaked in chemicals; anything stolen or without papers.
        </p>
        {hasContactInfo(company) ? (
          <p>
            Not sure? <Link to="/contact">Ask us before you post.</Link>
          </p>
        ) : (
          <p>Not sure? Check our Help page before you post.</p>
        )}
      </section>

      <div className={styles.col}>
        <AppButton onClick={() => navigate('/login?role=factory')}>Sell scrap</AppButton>
      </div>
    </div>
  );
}
