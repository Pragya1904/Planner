import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from '@app/App';
import { createServices } from '@app/composition';
import '@fontsource/instrument-serif';
import '@fontsource-variable/inter';
import '@shared/theme.css';

const services = createServices();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App services={services} />
  </StrictMode>,
);
