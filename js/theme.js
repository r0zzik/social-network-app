// В tasks.js функция, которая зачёркивает задачи
import { completeTask } from './tasks.js';

export function initTheme() {
    const html = document.documentElement;
    const themeBtns = document.querySelectorAll('[data-set-theme]');
    const accentBtns = document.querySelectorAll('[data-set-accent]');

    // Меняем внешний вид страницы и подсвечиваем активные кнопки
    function applyAppearance(theme, accent) {
        theme === 'dark' ? html.setAttribute('data-theme', 'dark') : html.removeAttribute('data-theme');
        accent && accent !== 'blue' ? html.setAttribute('data-accent', accent) : html.removeAttribute('data-accent');

        // Подсвечиваем активные кнопки в модалке
        themeBtns.forEach(btn => btn.classList.toggle('is-active', btn.dataset.setTheme === theme));
        accentBtns.forEach(btn => btn.classList.toggle('is-active', btn.dataset.setAccent === accent));
    }

    applyAppearance(localStorage.getItem('social_theme') || 'light', localStorage.getItem('social_accent') || 'blue');

    themeBtns.forEach(btn => btn.addEventListener('click', () => {
        const theme = btn.dataset.setTheme;
        localStorage.setItem('social_theme', theme);
        applyAppearance(theme, localStorage.getItem('social_accent') || 'blue');
        completeTask('task-theme');
    }));

    accentBtns.forEach(btn => btn.addEventListener('click', () => {
        const accent = btn.dataset.setAccent;
        localStorage.setItem('social_accent', accent);
        applyAppearance(localStorage.getItem('social_theme') || 'light', accent);
        completeTask('task-theme');
    }));

    // Сброс localStorage
    document.getElementById('reset-storage-btn')?.addEventListener('click', () => {
        if (confirm('Вернуть профиль, тему и посты к исходному виду?')) {
            localStorage.clear();
            location.reload();
        }
    });
}