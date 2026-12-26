import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../src/tokens/index.css';
import '../src/styles/index.css';
import './demo.css';
import { App } from './app';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
