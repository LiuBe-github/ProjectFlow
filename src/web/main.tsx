import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles/global.css';
import { useThemeStore } from './stores/themeStore';

// Apply the persisted / resolved theme to <html> as early as possible to avoid a flash.
function applyTheme() {
  const { mode, resolved } = useThemeStore.getState();
  const root = document.documentElement;
  root.setAttribute('data-theme', resolved);
  root.classList.add('theme-transition');
  window.setTimeout(() => root.classList.remove('theme-transition'), 300);
}

applyTheme();
// Keep <html data-theme> in sync whenever the theme changes.
useThemeStore.subscribe((state) => {
  document.documentElement.setAttribute('data-theme', state.resolved);
});

const root = ReactDOM.createRoot(document.getElementById('root')!);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);