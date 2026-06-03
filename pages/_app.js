import '@/styles/globals.css';
import '@/styles/premium.css';
import { LocalizationProvider } from '@/lib/LocalizationContext';

export default function App({ Component, pageProps }) {
  return (
    <LocalizationProvider>
      <Component {...pageProps} />
    </LocalizationProvider>
  );
}
