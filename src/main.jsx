import React from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/uncut-sans/400.css';
import '@fontsource/uncut-sans/500.css';
import '@fontsource/uncut-sans/600.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/500.css';
import './styles/main.css';
import App from './App';
import { enqueue, within } from './lib/warmup';

// Primeiro da fila: as texturas da cena 3D são desenhadas com estas letras
enqueue(1, () =>
  within(Promise.all(['400 20px "Uncut Sans"', '500 20px "Uncut Sans"', '400 20px "JetBrains Mono"', '500 20px "JetBrains Mono"'].map((f) => document.fonts.load(f))), 5000)
);

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
