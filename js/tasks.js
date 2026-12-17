const toastEl = document.getElementById('toast');
const notifListEl = document.getElementById('notifications-list');
const tasksListEl = document.getElementById('tasks-list');

const defaultNotifs = [
    { text: '@mandarinoviy_bro оценил вашу фотографию', time: '12:45' },
    { text: '@kofe_i_bulochki пригласила вас в кофейню', time: '10:20' },
    { text: '@kot_v_korobke подписалась на ваши обновления', time: 'Вчера' }
];
let notifications = JSON.parse(localStorage.getItem('social_notifs_v2')) || defaultNotifs;
let completedTasks = JSON.parse(localStorage.getItem('social_tasks')) || [];
let toastTimer = null;

export function showToast(text) {
    if (!toastEl) return;
    toastEl.textContent = text;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 3000);
}

export function addNotification(text) {
    const now = new Date();
    const time = `Сегодня в ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    notifications.unshift({ text, time });
    notifications = notifications.slice(0, 3);
    localStorage.setItem('social_notifs_v2', JSON.stringify(notifications));
    renderNotifications();
    showToast(text);
}

function renderNotifications() {
    if (!notifListEl) return;
    notifListEl.innerHTML = notifications.slice(0, 3)
        .map(item => `
            <div class="left-card__notif-item">
                <p class="left-card__notif">${item.text}</p>
                <span class="left-card__notif-time">${item.time}</span>
            </div>
        `).join('');
}

function renderTasks() {
    if (!tasksListEl) return;
    tasksListEl.querySelectorAll('.right-col__task').forEach(btn => {
        btn.classList.toggle('is-done', completedTasks.includes(btn.dataset.taskId));
    });
}

export function completeTask(taskId) {
    if (!completedTasks.includes(taskId)) {
        completedTasks.push(taskId);
        localStorage.setItem('social_tasks', JSON.stringify(completedTasks));
        renderTasks();
    }
}

export function initTasks() {
    renderNotifications();
    renderTasks();

    if (tasksListEl) {
        tasksListEl.addEventListener('click', (e) => {
            const btn = e.target.closest('.right-col__task');
            if (!btn) return;
            const id = btn.dataset.taskId;
            completedTasks = completedTasks.includes(id)
                ? completedTasks.filter(item => item !== id)
                : [...completedTasks, id];
            localStorage.setItem('social_tasks', JSON.stringify(completedTasks));
            renderTasks();
        });
    }

    // Универсальное открытие/закрытие модалок
    const burgerCheckbox = document.getElementById('burger-toggle');
    document.querySelectorAll('[data-modal-open]').forEach(trigger => {
        trigger.addEventListener('click', (e) => {
            e.preventDefault();
            if (burgerCheckbox) burgerCheckbox.checked = false;
            document.getElementById(`modal-${trigger.dataset.modalOpen}`)?.classList.add('is-open');
        });
    });

    document.querySelectorAll('[data-modal-close]').forEach(closer => {
        closer.addEventListener('click', () => closer.closest('.modal')?.classList.remove('is-open'));
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            document.querySelectorAll('.modal.is-open').forEach(m => m.classList.remove('is-open'));
        }
    });

    // Универсальное открытие/закрытие аккордеонов
    document.querySelectorAll('.left-card__title, .right-col__title').forEach(title => {
        title.addEventListener('click', () => {
            title.closest('.left-card, .right-col__section')?.classList.toggle('is-open');
        });
    });
}