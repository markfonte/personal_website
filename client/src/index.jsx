import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';

// A deploy deletes the old files, so a page left open can fail to load its next one. Reloading gets the new ones.
// Safari also reports the files it drops when someone leaves early, and a reload would then keep them from leaving,
// so this first makes sure that there is a new version.
window.addEventListener('vite:preloadError', () => {
    fetch(window.location.pathname, { cache: 'no-store' })
        .then((response) => (response.ok ? response.text() : Promise.reject(new Error('failed'))))
        .then((page) => {
            if (!page.includes(new URL(import.meta.url).pathname)) {
                window.location.reload();
            }
        })
        .catch(() => {});
});

createRoot(document.getElementById('root')).render(
    <App />,
);
