// Entry point. The PWA service worker (offline support) is registered
// automatically by vite-plugin-pwa in the production build.
import './style.css';
import { requestPersistentStorage } from './progress';
import { homeScreen } from './screens/home';
import { startNavigation } from './ui';

requestPersistentStorage();
startNavigation(document.getElementById('app')!, homeScreen);
