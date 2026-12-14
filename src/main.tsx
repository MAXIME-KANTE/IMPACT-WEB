import React from 'react';
import ReactDOM from 'react-dom/client';
/* Polices hébergées avec le site (plus d'appel à Google Fonts) :
   seul le sous-ensemble latin, suffisant pour le français, est chargé. */
import '@fontsource/anton/latin-400.css';
import '@fontsource/plus-jakarta-sans/latin-400.css';
import '@fontsource/plus-jakarta-sans/latin-500.css';
import '@fontsource/plus-jakarta-sans/latin-600.css';
import '@fontsource/plus-jakarta-sans/latin-700.css';
import '@fontsource/plus-jakarta-sans/latin-800.css';
import './styles/tokens.css';
import './breakpoint/tokens.css';
import './styles/global.css';
import './breakpoint/breakpoint.css';
import './breakpoint/impact-dark.css';
import './breakpoint/impact-fx.css';
import App from './App';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
