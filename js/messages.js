import { completeTask } from './tasks.js';

const feedEl = document.querySelector('.feed');
const messagesViewEl = document.getElementById('messages-view');
const messagesTitleEl = document.getElementById('messages-view-title');
const dialogsListEl = document.getElementById('dialogs-list');
const chatBoxEl = document.getElementById('chat-box');
const chatHistoryEl = document.getElementById('chat-history');
const rightMessagesList = document.querySelector('.messages-card .right-col__list');

const defaultDialogs = [
    { id: 'alina', name: 'Алина Соколова', avatar: './img/avatar-alina.jpg', messages: [{ from: 'them', text: 'Привет! Как проходит неделя?', time: '14:10' }, { from: 'them', text: 'Пойдём сегодня вечером в новую кофейню на углу? Говорят, там нереальные круассаны 🥐', time: '14:15' }] },
    { id: 'max', name: 'Макс Ковалёв', avatar: './img/avatar-max.jpg', messages: [{ from: 'them', text: 'Слушай, а ты во сколько завтра выезжаешь за город? Я термосы с чаем уже собрал', time: '11:42' }] },
    { id: 'dasha', name: 'Даша Морозова', avatar: './img/avatar-dasha.jpg', messages: [{ from: 'them', text: 'Барсик опять скинул цветок с подоконника и сделал вид, что это не он 😅', time: 'Вчера' }] }
];

let dialogs = JSON.parse(localStorage.getItem('social_dialogs')) || defaultDialogs;
let activeDialogId = null;

// Обновляем виджет «Сообщения» в правой колонке (как в списке диалогов)
function renderRightMessages() {
    if (!rightMessagesList) return;
    rightMessagesList.innerHTML = dialogs.slice(0, 3).map(d => {
        const last = d.messages[d.messages.length - 1];
        const replied = last?.from === 'me';
        return `<div class="right-col__item ${replied ? 'is-replied' : ''}" data-dialog-id="${d.id}" style="cursor:pointer;"><img src="${d.avatar}" alt="${d.name}" class="right-col__avatar"><div class="right-col__msg-body"><span class="right-col__msg-name">${d.name}</span><p class="right-col__msg-text">${replied ? 'Вы: ' : ''}${last ? last.text : ''}</p><span class="right-col__msg-time">${last ? last.time : ''}</span></div></div>`;
    }).join('');
}

function showDialogsList() {
    activeDialogId = null;
    messagesTitleEl.textContent = 'Сообщения';
    chatBoxEl.hidden = true;
    dialogsListEl.hidden = false;
    dialogsListEl.innerHTML = dialogs.map(d => {
        const last = d.messages[d.messages.length - 1];
        const replied = last?.from === 'me';
        return `<div class="dialog-row ${replied ? 'is-replied' : ''}" data-dialog-id="${d.id}"><img src="${d.avatar}" alt="${d.name}" class="dialog-row__avatar"><div class="dialog-row__info"><div class="dialog-row__top"><span class="dialog-row__name">${d.name}</span><span class="dialog-row__time">${last ? last.time : ''}</span></div><p class="dialog-row__preview">${replied ? 'Вы: ' : ''}${last ? last.text : ''}</p></div></div>`;
    }).join('');
}

export function openChat(dialogId) {
    const d = dialogs.find(item => item.id === dialogId);
    if (!d) return;
    activeDialogId = dialogId;
    messagesTitleEl.textContent = d.name;
    dialogsListEl.hidden = true;
    chatBoxEl.hidden = false;
    chatHistoryEl.innerHTML = d.messages.map(m => `<div class="chat-msg ${m.from === 'me' ? 'chat-msg--me' : ''}"><p class="chat-msg__text">${m.text}</p><span class="chat-msg__time">${m.time}</span></div>`).join('');
    chatHistoryEl.scrollTop = chatHistoryEl.scrollHeight;
}

export function switchView(viewName, scrollToTop = true) {
    const burger = document.getElementById('burger-toggle');
    if (burger) burger.checked = false;
    if (viewName === 'messages') {
        feedEl.hidden = true;
        messagesViewEl.hidden = false;
        showDialogsList();
    } else {
        messagesViewEl.hidden = true;
        feedEl.hidden = false;
    }
    if (scrollToTop) window.scrollTo({ top: 0, behavior: 'smooth' });
}

export function initMessages() {
    const chatForm = document.getElementById('chat-form');
    const chatInput = document.getElementById('chat-input');

    renderRightMessages();

    document.querySelectorAll('[data-view-btn]').forEach(btn => {
        btn.addEventListener('click', (e) => { e.preventDefault(); switchView(btn.dataset.viewBtn); });
    });

    dialogsListEl.addEventListener('click', (e) => {
        const row = e.target.closest('.dialog-row');
        if (row) openChat(row.dataset.dialogId);
    });

    document.getElementById('chat-back-btn').addEventListener('click', showDialogsList);

    chatInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); chatForm.requestSubmit(); }
    });

    // Отправка нового сообщения + поднятие диалога наверх
    chatForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = chatInput.value.trim();
        if (!text || !activeDialogId) return;
        const now = new Date();
        const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        const idx = dialogs.findIndex(d => d.id === activeDialogId);
        if (idx === -1) return;
        const [curr] = dialogs.splice(idx, 1);
        curr.messages.push({ from: 'me', text, time });
        dialogs.push(curr);
        localStorage.setItem('social_dialogs', JSON.stringify(dialogs));
        renderRightMessages();
        completeTask('task-msg');
        chatInput.value = '';
        openChat(activeDialogId);
    });

    document.querySelector('.messages-card')?.addEventListener('click', (e) => {
        const item = e.target.closest('.right-col__item');
        if (item?.dataset.dialogId) { switchView('messages'); openChat(item.dataset.dialogId); return; }
        if (window.innerWidth <= 767 && e.target.closest('.right-col__title')) return;
        switchView('messages');
    });
}
