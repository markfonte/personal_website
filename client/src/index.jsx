import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';

const RELOAD_KEY = 'reloaded_for_new_files';

// A deploy deletes the old files, so a page left open can fail to load its next one. Reloading gets the new
// files, at most once a minute so it can't loop.
window.addEventListener('vite:preloadError', () => {
    if (Date.now() - Number(sessionStorage.getItem(RELOAD_KEY)) > 60000) {
        sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
        window.location.reload();
    }
});

createRoot(document.getElementById('root')).render(
    <App />,
);
