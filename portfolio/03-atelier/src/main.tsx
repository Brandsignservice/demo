import '@fontsource/cormorant/300.css';
import '@fontsource/cormorant/300-italic.css';
import '@fontsource/cormorant/400.css';
import '@fontsource/cormorant/400-italic.css';
import '@fontsource/cormorant/500.css';
import '@fontsource-variable/jost';
import './index.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
