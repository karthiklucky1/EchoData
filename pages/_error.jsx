import Link from 'next/link';
import { useEffect } from 'react';

export default function ErrorPage({ statusCode }) {
  useEffect(() => {
    document.body.classList.add('premium-theme');
    return () => document.body.classList.remove('premium-theme');
  }, []);

  const is500 = statusCode >= 500;

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
      <div style={{ textAlign: 'center', maxWidth: '400px' }}>
        <div style={{
          width: '72px', height: '72px', borderRadius: '16px',
          background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontWeight: '800', fontSize: '1.5rem', margin: '0 auto 1.5rem',
        }}>E</div>

        <h1 style={{ fontSize: '4rem', fontWeight: '800', margin: '0', color: 'var(--accent-primary)', lineHeight: 1 }}>
          {statusCode || 'Error'}
        </h1>
        <p style={{ fontSize: '1.1rem', fontWeight: '600', color: 'var(--text-primary)', margin: '0.75rem 0 0.5rem' }}>
          {is500 ? 'Something went wrong' : 'An error occurred'}
        </p>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', margin: '0 0 2rem' }}>
          {is500
            ? 'Our team has been notified. Please try again in a moment.'
            : 'An unexpected error occurred. Try going back to the dashboard.'}
        </p>

        <Link href="/dashboard" style={{
          display: 'inline-block', padding: '0.65rem 1.5rem',
          background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
          color: 'white', borderRadius: '8px', textDecoration: 'none',
          fontWeight: '600', fontSize: '0.9rem',
        }}>
          Go to Dashboard
        </Link>
      </div>
    </div>
  );
}

ErrorPage.getInitialProps = ({ res, err }) => {
  const statusCode = res ? res.statusCode : err ? err.statusCode : 404;
  return { statusCode };
};
