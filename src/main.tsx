import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Prevent third-party or sandboxed scripts from throwing "Cannot set property fetch of #<Window> which has only a getter"
try {
  if (typeof window !== "undefined") {
    const originalFetch = window.fetch;
    let currentFetch = originalFetch;
    Object.defineProperty(window, 'fetch', {
      get() {
        return currentFetch;
      },
      set(value) {
        currentFetch = value;
      },
      configurable: true,
      enumerable: true,
    });
  }
} catch (e) {
  console.warn("Unable to patch window.fetch getter/setter:", e);
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
