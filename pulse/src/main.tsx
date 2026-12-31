import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import '@fontsource-variable/newsreader';
import '@fontsource-variable/manrope';
import './styles.css';
import App from './App';
import { PulseProvider } from './lib/store';
import { PwaProvider } from './lib/pwa';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PwaProvider>
      <HashRouter>
        <PulseProvider>
          <App />
        </PulseProvider>
      </HashRouter>
    </PwaProvider>
  </StrictMode>,
);
