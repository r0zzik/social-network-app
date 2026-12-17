import { initTasks } from './tasks.js';
import { initTheme } from './theme.js';
import { initProfile } from './profile.js';
import { initFeed } from './feed.js';
import { initMessages } from './messages.js';

document.addEventListener('DOMContentLoaded', () => {
    initTasks();
    initTheme();
    initProfile();
    initFeed();
    initMessages();
});
