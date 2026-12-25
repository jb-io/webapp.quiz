import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';

import { StateProvider } from './state/StateProvider.tsx';
import App from './App.tsx';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <StateProvider>
        <App />
      </StateProvider>
    </HashRouter>
  </StrictMode>,
);

// Offline mode (Architecture.md, A10) — build only, and not for the standalone
// file, which needs neither. If it fails, the app simply needs the network.
if (import.meta.env.PROD && location.protocol.startsWith('http') && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => undefined);
}
// Ask the browser not to clear questions and progress when space runs low.
navigator.storage?.persist?.().catch(() => undefined);
