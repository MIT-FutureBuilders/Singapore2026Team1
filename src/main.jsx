import { createRoot } from 'https://esm.sh/react-dom@18.3.1/client';
import { createElement } from 'https://esm.sh/react@18.3.1';
import App from './App.jsx';
import { initDB } from './db.js';

// Initialize IndexedDB before rendering
initDB().then(() => {
  createRoot(document.getElementById('root')).render(createElement(App));
}).catch(err => {
  console.error('Failed to initialize database:', err);
  createRoot(document.getElementById('root')).render(createElement(App));
});
