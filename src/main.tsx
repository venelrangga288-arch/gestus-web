import '@fontsource-variable/inter';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Registrasi Service Worker PWA ringan secara aman (poin 7.5):
// Dilewati diam-diam jika berjalan di pratinjau sandbox yang membatasi SW.
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Abaikan jika pratinjau iframe/lingkungan membatasi pendaftaran SW
    });
  });
}

createRoot(document.getElementById('root')!).render(<App />);
