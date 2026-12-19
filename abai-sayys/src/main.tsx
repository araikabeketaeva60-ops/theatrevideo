import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/pt-serif/cyrillic-400.css';
import '@fontsource/pt-serif/cyrillic-700.css';
import '@fontsource/pt-serif/cyrillic-400-italic.css';
import '@fontsource/pt-serif/cyrillic-ext-400.css';
import '@fontsource/pt-serif/cyrillic-ext-700.css';
import '@fontsource/pt-serif/cyrillic-ext-400-italic.css';
import '@fontsource/pt-serif/latin-400.css';
import '@fontsource/pt-serif/latin-700.css';
import './styles.css';
import App from './App';

function start() {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
// Claude Artifact ортасында сақталған күйді күтіп барып іске қосу
const hot = (window as unknown as { claude?: { hot?: { ready?: (cb: () => void) => void } } }).claude?.hot;
if (hot?.ready) hot.ready(start);
else start();
