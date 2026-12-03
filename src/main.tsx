import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import 'lenis/dist/lenis.css';
import './styles/base.css';
import App from './App';

const root = document.getElementById('root')!;
const app = (
  <StrictMode>
    <App />
  </StrictMode>
);

// Production HTML arrives prerendered (scripts/prerender.mjs), so the page is complete before this runs.
if (root.firstElementChild) hydrateRoot(root, app);
else createRoot(root).render(app);
