document.addEventListener('DOMContentLoaded', () => {
    const html = document.documentElement;
    const settingsModal = document.getElementById('modal-settings');
    const burgerCheckbox = document.getElementById('burger-toggle');

    const themeBtns = document.querySelectorAll('[data-set-theme]');
    const accentBtns = document.querySelectorAll('[data-set-accent]');

    // 1. Применяем тему и акцент
    function applyAppearance(theme, accent) {
        if (theme === 'dark') {
            html.setAttribute('data-theme', 'dark');
        } else {
            html.removeAttribute('data-theme');
        }

        if (accent && accent !== 'blue') {
            html.setAttribute('data-accent', accent);
        } else {
            html.removeAttribute('data-accent');
        }

        // Подсвечиваем активные кнопки в модалке
        themeBtns.forEach(btn => {
            btn.classList.toggle('is-active', btn.dataset.setTheme === theme);
        });
        accentBtns.forEach(btn => {
            btn.classList.toggle('is-active', btn.dataset.setAccent === accent);
        });
    }

    // 2. Загружаем сохранённые настройки при открытии страницы
    const savedTheme = localStorage.getItem('social_theme') || 'light';
    const savedAccent = localStorage.getItem('social_accent') || 'blue';
    applyAppearance(savedTheme, savedAccent);

    // 3. Клики по кнопкам темы
    themeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const newTheme = btn.dataset.setTheme;
            const currentAccent = localStorage.getItem('social_accent') || 'blue';
            localStorage.setItem('social_theme', newTheme);
            applyAppearance(newTheme, currentAccent);
        });
    });

    // 4. Клики по кружкам акцентного цвета
    accentBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const newAccent = btn.dataset.setAccent;
            const currentTheme = localStorage.getItem('social_theme') || 'light';
            localStorage.setItem('social_accent', newAccent);
            applyAppearance(currentTheme, newAccent);
        });
    });

    // 5. Открытие и закрытие модального окна
    document.querySelectorAll('[data-modal-open="settings"]').forEach(trigger => {
        trigger.addEventListener('click', (e) => {
            e.preventDefault();
            if (burgerCheckbox) burgerCheckbox.checked = false; // закрываем мобильное меню
            settingsModal.classList.add('is-open');
        });
    });

    settingsModal.querySelectorAll('[data-modal-close]').forEach(closer => {
        closer.addEventListener('click', () => {
            settingsModal.classList.remove('is-open');
        });
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && settingsModal.classList.contains('is-open')) {
            settingsModal.classList.remove('is-open');
        }
    });

        // 6. Сворачивание карточек-аккордеонов на мобилке
    document.querySelectorAll('.left-card__title, .right-col__title').forEach(title => {
        title.addEventListener('click', () => {
            const card = title.closest('.left-card, .right-col__section');
            if (card) card.classList.toggle('is-open');
        });
    });

});

