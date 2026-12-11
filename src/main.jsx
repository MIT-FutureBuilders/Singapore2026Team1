import { createRoot } from 'https://esm.sh/react-dom@18.3.1/client';
import { createElement } from 'https://esm.sh/react@18.3.1';
import Portal from './Portal.jsx';
import { initDB } from './db.js';
import './portal.css';

const render = () => createRoot(document.getElementById('root')).render(createElement(Portal));
initDB().then(render).catch(err => { console.error('DB init failed:', err); render(); });
