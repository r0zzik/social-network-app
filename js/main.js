document.addEventListener('DOMContentLoaded', () => {
    const tasksListEl = document.getElementById('tasks-list');
    let completedTasks = JSON.parse(localStorage.getItem('social_tasks')) || [];

    const html = document.documentElement;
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
            completeTask('task-theme');
        });
    });

    // 4. Клики по кружкам акцентного цвета
    accentBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const newAccent = btn.dataset.setAccent;
            const currentTheme = localStorage.getItem('social_theme') || 'light';
            localStorage.setItem('social_accent', newAccent);
            applyAppearance(currentTheme, newAccent);
            completeTask('task-theme');
        });
    });

    // 5. Универсальное открытие и закрытие ЛЮБЫХ модальных окон
    document.querySelectorAll('[data-modal-open]').forEach(trigger => {
        trigger.addEventListener('click', (e) => {
            e.preventDefault();
            if (burgerCheckbox) burgerCheckbox.checked = false;

            const modal = document.getElementById(`modal-${trigger.dataset.modalOpen}`);
            if (modal) modal.classList.add('is-open');
        });
    });

    document.querySelectorAll('[data-modal-close]').forEach(closer => {
        closer.addEventListener('click', () => {
            closer.closest('.modal').classList.remove('is-open');
        });
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            document.querySelectorAll('.modal.is-open').forEach(modal => {
                modal.classList.remove('is-open');
            });
        }
    });

    // 6. Сворачивание карточек-аккордеонов на мобилке
    document.querySelectorAll('.left-card__title, .right-col__title').forEach(title => {
        title.addEventListener('click', () => {
            const card = title.closest('.left-card, .right-col__section');
            if (card) card.classList.toggle('is-open');
        });
    });

    // 7. Редактирование профиля + загрузка и кадрирование фото
    const profileNameEl = document.querySelector('.profile-card__name');
    const profileNickEl = document.querySelector('.profile-card__nick');
    const profileBioEl = document.querySelector('.profile-card__info p');
    const profileAvatarEl = document.querySelector('.profile-card__avatar');

    const profileForm = document.getElementById('profile-form');
    const inputName = document.getElementById('input-name');
    const inputNick = document.getElementById('input-nick');
    const inputBio = document.getElementById('input-bio');

    const fileInput = document.getElementById('input-avatar-file');
    const cropper = document.getElementById('avatar-cropper');
    const cropperBox = document.getElementById('cropper-box');
    const cropperImg = document.getElementById('cropper-img');
    const cropperCircle = document.getElementById('cropper-circle');
    const cropperSize = document.getElementById('cropper-size');

    let currentAvatarSrc = profileAvatarEl.getAttribute('src');
    let isNewPhotoUploaded = false;

    function renderProfile(data) {
        profileNameEl.textContent = data.name;
        profileNickEl.textContent = data.nick;
        profileBioEl.textContent = data.bio;
        profileAvatarEl.src = data.avatar;

        inputName.value = data.name;
        inputNick.value = data.nick;
        inputBio.value = data.bio;
        currentAvatarSrc = data.avatar;
    }

    const defaultProfile = {
        name: profileNameEl.textContent.trim(),
        nick: profileNickEl.textContent.trim(),
        bio: profileBioEl.textContent.trim(),
        avatar: currentAvatarSrc
    };
    const savedProfile = JSON.parse(localStorage.getItem('social_profile')) || defaultProfile;
    renderProfile(savedProfile);

    // Загрузка файла с компьютера
    fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            cropperImg.onload = () => {
                cropper.hidden = false;
                isNewPhotoUploaded = true;

                requestAnimationFrame(() => {
                    const maxDiameter = Math.floor(Math.min(cropperImg.clientWidth, cropperImg.clientHeight));
                    const startSize = Math.min(140, maxDiameter);

                    cropperSize.min = Math.min(50, maxDiameter);
                    cropperSize.max = maxDiameter;
                    cropperSize.value = startSize;

                    cropperCircle.style.width = `${startSize}px`;
                    cropperCircle.style.height = `${startSize}px`;
                    cropperCircle.style.left = `${Math.round((cropperImg.clientWidth - startSize) / 2)}px`;
                    cropperCircle.style.top = `${Math.round((cropperImg.clientHeight - startSize) / 2)}px`;
                });
            };
            cropperImg.src = event.target.result;
        };
        reader.readAsDataURL(file);
    });

    // Изменение размера круга ползунком
    cropperSize.addEventListener('input', () => {
        const size = Number(cropperSize.value);
        cropperCircle.style.width = `${size}px`;
        cropperCircle.style.height = `${size}px`;

        const maxLeft = cropperBox.clientWidth - size;
        const maxTop = cropperBox.clientHeight - size;
        if (cropperCircle.offsetLeft > maxLeft) cropperCircle.style.left = `${Math.max(0, maxLeft)}px`;
        if (cropperCircle.offsetTop > maxTop) cropperCircle.style.top = `${Math.max(0, maxTop)}px`;
    });

    // Перетаскивание круга мышкой и пальцем
    let isDragging = false;
    let startX = 0, startY = 0, origLeft = 0, origTop = 0;

    cropperCircle.addEventListener('pointerdown', (e) => {
        isDragging = true;
        startX = e.clientX;
        startY = e.clientY;
        origLeft = cropperCircle.offsetLeft;
        origTop = cropperCircle.offsetTop;
        cropperCircle.setPointerCapture(e.pointerId);
    });

    cropperCircle.addEventListener('pointermove', (e) => {
        if (!isDragging) return;
        const maxLeft = cropperBox.clientWidth - cropperCircle.offsetWidth;
        const maxTop = cropperBox.clientHeight - cropperCircle.offsetHeight;

        const nextLeft = Math.max(0, Math.min(origLeft + (e.clientX - startX), maxLeft));
        const nextTop = Math.max(0, Math.min(origTop + (e.clientY - startY), maxTop));

        cropperCircle.style.left = `${nextLeft}px`;
        cropperCircle.style.top = `${nextTop}px`;
    });

    cropperCircle.addEventListener('pointerup', () => {
        isDragging = false;
    });

    // Вырезаем строгий квадрат 1:1
    function getCroppedAvatar() {
        const scale = cropperImg.naturalWidth / cropperImg.clientWidth;

        const sx = cropperCircle.offsetLeft * scale;
        const sy = cropperCircle.offsetTop * scale;
        const sSize = cropperCircle.offsetWidth * scale;

        const canvas = document.createElement('canvas');
        canvas.width = 200;
        canvas.height = 200;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(cropperImg, sx, sy, sSize, sSize, 0, 0, 200, 200);

        return canvas.toDataURL('image/jpeg', 0.85);
    }

    // Сохранение формы профиля
    profileForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const finalAvatar = isNewPhotoUploaded ? getCroppedAvatar() : currentAvatarSrc;

        let rawNick = inputNick.value.trim() || defaultProfile.nick;
        if (!rawNick.startsWith('@')) rawNick = `@${rawNick}`;

        const updatedProfile = {
            name: inputName.value.trim() || defaultProfile.name,
            nick: rawNick,
            bio: inputBio.value.trim(),
            avatar: finalAvatar
        };

        localStorage.setItem('social_profile', JSON.stringify(updatedProfile));
        renderProfile(updatedProfile);
        cropper.hidden = true;
        isNewPhotoUploaded = false;
        fileInput.value = '';
        addNotification('Вы обновили профиль');
        renderUserPosts();
        completeTask('task-profile');
        document.getElementById('modal-profile').classList.remove('is-open');
    });

    // 8. Уведомления (3 последних события)
    const notifListEl = document.getElementById('notifications-list');
    const toastEl = document.getElementById('toast');
    let toastTimer = null;

    const defaultNotifs = [
        { text: '@mandarinoviy_bro оценил вашу фотографию', time: '12:45' },
        { text: '@kofe_i_bulochki пригласила вас в кофейню', time: '10:20' },
        { text: '@kot_v_korobke подписалась на ваши обновления', time: 'Вчера' }
    ];
    let notifications = JSON.parse(localStorage.getItem('social_notifs_v2')) || defaultNotifs;

    function showToast(text) {
        if (!toastEl) return;
        toastEl.textContent = text;
        toastEl.classList.add('is-visible');

        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            toastEl.classList.remove('is-visible');
        }, 3000);
    }

    function renderNotifications() {
        if (!notifListEl) return;
        notifListEl.innerHTML = notifications.slice(0, 3)
            .map(item => `
                <div class="left-card__notif-item">
                    <p class="left-card__notif">${item.text}</p>
                    <span class="left-card__notif-time">${item.time}</span>
                </div>
            `)
            .join('');
    }

    function addNotification(text) {
        const now = new Date();
        const hours = String(now.getHours()).padStart(2, '0');
        const mins = String(now.getMinutes()).padStart(2, '0');

        notifications.unshift({ text, time: `Сегодня в ${hours}:${mins}` });
        notifications = notifications.slice(0, 3);
        localStorage.setItem('social_notifs_v2', JSON.stringify(notifications));
        renderNotifications();
        showToast(text);
    }
    renderNotifications();

    // 9. Свои посты (localStorage), «Популярное» (3 последних) и лайки
    const feedEl = document.querySelector('.feed');
    const feedTopEl = document.querySelector('.feed__top');
    const popularListEl = document.getElementById('popular-list');

    const postForm = document.getElementById('post-form');
    const postTextInput = document.getElementById('post-text-input');
    const postImageInput = document.getElementById('post-image-input');
    const postFileLabel = document.getElementById('post-file-label');

    let userPosts = JSON.parse(localStorage.getItem('social_posts')) || [];
    let uploadedPostImage = '';

    // Сжимаем загружаемую в пост картинку, чтобы не переполнить localStorage
    postImageInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;

        postFileLabel.textContent = `Выбрано: ${file.name}`;
        const reader = new FileReader();
        reader.onload = (event) => {
            const img = new Image();
            img.onload = () => {
                const maxWidth = 800;
                const scale = Math.min(1, maxWidth / img.width);
                const canvas = document.createElement('canvas');
                canvas.width = img.width * scale;
                canvas.height = img.height * scale;
                canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
                uploadedPostImage = canvas.toDataURL('image/jpeg', 0.8);
            };
            img.src = event.target.result;
        };
        reader.readAsDataURL(file);
    });

    // Отрисовываем пользовательские посты сверху ленты с АКТУАЛЬНЫМ именем и аватаркой профиля
    function renderUserPosts() {
        document.querySelectorAll('.post--user').forEach(el => el.remove());
        const currentProfile = JSON.parse(localStorage.getItem('social_profile')) || defaultProfile;

        // Вставляем в обратном порядке, чтобы самый новый оказался самым верхним
        [...userPosts].forEach(post => {
            const article = document.createElement('article');
            article.className = 'post post--user';
            article.id = post.id;

            const imgHtml = post.image
                ? `<img src="${post.image}" alt="Фото к посту" class="post__image">`
                : '';

            article.innerHTML = `
                <div class="post__header">
                    <img src="${currentProfile.avatar}" alt="${currentProfile.name}" class="post__avatar">
                    <div class="post__meta">
                        <h3 class="post__author">${currentProfile.name} <span class="post__nick">${currentProfile.nick}</span></h3>
                        <time class="post__time">${post.time}</time>
                    </div>
                    <button type="button" class="post__delete-btn" data-delete-id="${post.id}" aria-label="Удалить пост" title="Удалить пост">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                            <path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
                        </svg>
                    </button>
                </div>
                <div class="post__body">
                    <p class="post__text is-clamped">${post.text}</p>
                    <button type="button" class="post__more-btn">Читать далее</button>
                </div>
                ${imgHtml}
                <div class="post__footer">
                    <button type="button" class="post__like-btn ${post.liked ? 'is-liked' : ''}" aria-label="Нравится">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                        </svg>
                        <span>${post.likes}</span>
                    </button>
                </div>
            `;
            feedTopEl.insertAdjacentElement('afterend', article);
        });

        updateClampButtons();
        renderPopular();
    }

    // Блок «Популярное»: 3 самых верхних поста с ником автора и превью
    function renderPopular() {
        if (!popularListEl) return;
        const posts = Array.from(feedEl.querySelectorAll('.post')).slice(0, 3);

        popularListEl.innerHTML = posts.map(post => {
            const imgEl = post.querySelector('.post__image');
            const nickEl = post.querySelector('.post__nick');
            const text = post.querySelector('.post__text').textContent.trim();
            const nick = nickEl ? nickEl.textContent.trim() : '';
            const postId = post.id;

            const thumbHtml = imgEl
                ? `<img src="${imgEl.src}" alt="" class="left-card__popular-thumb">`
                : `<div class="left-card__popular-thumb">
                       <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                           <line x1="17" y1="10" x2="3" y2="10"/><line x1="21" y1="6" x2="3" y2="6"/>
                           <line x1="21" y1="14" x2="3" y2="14"/><line x1="17" y1="18" x2="3" y2="18"/>
                       </svg>
                   </div>`;

            return `
                <a href="#${postId}" class="left-card__popular-item">
                    ${thumbHtml}
                    <div class="left-card__popular-body">
                        <span class="left-card__popular-nick">${nick}</span>
                        <p class="left-card__popular-text">${text}</p>
                    </div>
                </a>
            `;
        }).join('');
    }

    function updateClampButtons() {
        document.querySelectorAll('.post__body').forEach(body => {
            const textEl = body.querySelector('.post__text');
            const btn = body.querySelector('.post__more-btn');
            if (!textEl || !btn) return;
            btn.hidden = textEl.scrollHeight <= textEl.clientHeight + 2;
        });
    }

    // Публикация нового поста
    postForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const now = new Date();
        const hours = String(now.getHours()).padStart(2, '0');
        const mins = String(now.getMinutes()).padStart(2, '0');

        const newPost = {
            id: `post-${Date.now()}`,
            text: postTextInput.value.trim(),
            image: uploadedPostImage,
            time: `Сегодня в ${hours}:${mins}`,
            likes: 0,
            liked: false
        };

        userPosts.push(newPost);
        localStorage.setItem('social_posts', JSON.stringify(userPosts));

        addNotification('Вы опубликовали новый пост');
        renderUserPosts();
        completeTask('task-post');

        postForm.reset();
        uploadedPostImage = '';
        postFileLabel.textContent = 'Прикрепить фотографию';
        document.getElementById('modal-post').classList.remove('is-open');
    });

    // Клики внутри ленты: лайки, «Читать далее» и удаление своего поста
    feedEl.addEventListener('click', (e) => {
        const likeBtn = e.target.closest('.post__like-btn');
        if (likeBtn) {
            const countEl = likeBtn.querySelector('span');
            const count = Number(countEl.textContent);
            const isLiked = likeBtn.classList.toggle('is-liked');
            const nextCount = isLiked ? count + 1 : count - 1;
            countEl.textContent = nextCount;

            // Если это пользовательский пост — сохраняем лайк в localStorage
            const postEl = likeBtn.closest('.post--user');
            if (postEl) {
                const target = userPosts.find(p => p.id === postEl.id);
                if (target) {
                    target.likes = nextCount;
                    target.liked = isLiked;
                    localStorage.setItem('social_posts', JSON.stringify(userPosts));
                }
            }
        }

        const moreBtn = e.target.closest('.post__more-btn');
        if (moreBtn) {
            const textEl = moreBtn.previousElementSibling;
            const isClamped = textEl.classList.toggle('is-clamped');
            moreBtn.textContent = isClamped ? 'Читать далее' : 'Свернуть';
        }

        const deleteBtn = e.target.closest('.post__delete-btn');
        if (deleteBtn) {
            const idToDelete = deleteBtn.dataset.deleteId;
            userPosts = userPosts.filter(p => p.id !== idToDelete);
            localStorage.setItem('social_posts', JSON.stringify(userPosts));
            addNotification('Вы удалили свой пост');
            renderUserPosts();
        }
    });

    renderUserPosts();
    window.addEventListener('resize', updateClampButtons);

    // Сброс localStorage
    const resetBtn = document.getElementById('reset-storage-btn');
    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            if (confirm('Вернуть профиль, тему и посты к исходному виду?')) {
                localStorage.clear();
                location.reload();
            }
        });
    }

    // 10. Переключение экранов («Главная» <-> «Сообщения») и диалоги
    const messagesViewEl = document.getElementById('messages-view');
    const messagesTitleEl = document.getElementById('messages-view-title');
    const dialogsListEl = document.getElementById('dialogs-list');
    const chatBoxEl = document.getElementById('chat-box');
    const chatHistoryEl = document.getElementById('chat-history');
    const chatFormEl = document.getElementById('chat-form');
    const chatInputEl = document.getElementById('chat-input');
    const chatBackBtn = document.getElementById('chat-back-btn');
    const rightMessagesList = document.querySelector('.messages-card .right-col__list');

    const defaultDialogs = [
        {
            id: 'alina',
            name: 'Алина Соколова',
            avatar: './img/avatar-alina.jpg',
            messages: [
                { from: 'them', text: 'Привет! Как проходит неделя?', time: '14:10' },
                { from: 'them', text: 'Пойдём сегодня вечером в новую кофейню на углу? Говорят, там нереальные круассаны 🥐', time: '14:15' }
            ]
        },
        {
            id: 'max',
            name: 'Макс Ковалёв',
            avatar: './img/avatar-max.jpg',
            messages: [
                { from: 'them', text: 'Слушай, а ты во сколько завтра выезжаешь за город? Я термосы с чаем уже собрал', time: '11:42' }
            ]
        },
        {
            id: 'dasha',
            name: 'Даша Морозова',
            avatar: './img/avatar-dasha.jpg',
            messages: [
                { from: 'them', text: 'Барсик опять скинул цветок с подоконника и сделал вид, что это не он 😅', time: 'Вчера' }
            ]
        }
    ];

    let dialogs = JSON.parse(localStorage.getItem('social_dialogs')) || defaultDialogs;
    let activeDialogId = null;

    /// Обновляем виджет «Сообщения» в правой колонке (как в списке диалогов)
    function renderRightMessages() {
        if (!rightMessagesList) return;
        rightMessagesList.innerHTML = dialogs.slice(0, 3).map(dialog => {
            const lastMsg = dialog.messages[dialog.messages.length - 1];
            const isReplied = lastMsg?.from === 'me';
            const prefix = isReplied ? 'Вы: ' : '';

            return `
                <div class="right-col__item ${isReplied ? 'is-replied' : ''}" data-dialog-id="${dialog.id}" style="cursor: pointer;">
                    <img src="${dialog.avatar}" alt="${dialog.name}" class="right-col__avatar">
                    <div class="right-col__msg-body">
                        <span class="right-col__msg-name">${dialog.name}</span>
                        <p class="right-col__msg-text">${prefix}${lastMsg ? lastMsg.text : ''}</p>
                        <span class="right-col__msg-time">${lastMsg ? lastMsg.time : ''}</span>
                    </div>
                </div>
            `;
        }).join('');
    }
    renderRightMessages();

    function switchView(viewName, scrollToTop = true) {
        if (burgerCheckbox) burgerCheckbox.checked = false;

        if (viewName === 'messages') {
            feedEl.hidden = true;
            messagesViewEl.hidden = false;
            showDialogsList();
            if (scrollToTop) window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
            messagesViewEl.hidden = true;
            feedEl.hidden = false;
            if (scrollToTop) window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }

    document.querySelectorAll('[data-view-btn]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            switchView(btn.dataset.viewBtn);
        });
    });

    function showDialogsList() {
        activeDialogId = null;
        messagesTitleEl.textContent = 'Сообщения';
        chatBoxEl.hidden = true;
        dialogsListEl.hidden = false;

        dialogsListEl.innerHTML = dialogs.map(dialog => {
            const lastMsg = dialog.messages[dialog.messages.length - 1];
            const isReplied = lastMsg?.from === 'me';
            const prefix = isReplied ? 'Вы: ' : '';
            
            return `
                <div class="dialog-row ${isReplied ? 'is-replied' : ''}" data-dialog-id="${dialog.id}">
                    <img src="${dialog.avatar}" alt="${dialog.name}" class="dialog-row__avatar">
                    <div class="dialog-row__info">
                        <div class="dialog-row__top">
                            <span class="dialog-row__name">${dialog.name}</span>
                            <span class="dialog-row__time">${lastMsg ? lastMsg.time : ''}</span>
                        </div>
                        <p class="dialog-row__preview">${prefix}${lastMsg ? lastMsg.text : ''}</p>
                    </div>
                </div>
            `;
        }).join('');
    }

    function openChat(dialogId) {
        const dialog = dialogs.find(d => d.id === dialogId);
        if (!dialog) return;

        activeDialogId = dialogId;
        messagesTitleEl.textContent = dialog.name;
        dialogsListEl.hidden = true;
        chatBoxEl.hidden = false;

        chatHistoryEl.innerHTML = dialog.messages.map(msg => `
            <div class="chat-msg ${msg.from === 'me' ? 'chat-msg--me' : ''}">
                <p class="chat-msg__text">${msg.text}</p>
                <span class="chat-msg__time">${msg.time}</span>
            </div>
        `).join('');

        chatHistoryEl.scrollTop = chatHistoryEl.scrollHeight;
    }

    dialogsListEl.addEventListener('click', (e) => {
        const row = e.target.closest('.dialog-row');
        if (row) openChat(row.dataset.dialogId);
    });

    chatBackBtn.addEventListener('click', showDialogsList);

    // Отправка по Enter (Shift + Enter — перенос строки)
    chatInputEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            chatFormEl.requestSubmit();
        }
    });

    // Отправка нового сообщения + поднятие диалога наверх
    chatFormEl.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = chatInputEl.value.trim();
        if (!text || !activeDialogId) return;

        const now = new Date();
        const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

        const dialogIndex = dialogs.findIndex(d => d.id === activeDialogId);
        if (dialogIndex === -1) return;

        const [currentDialog] = dialogs.splice(dialogIndex, 1);
        currentDialog.messages.push({ from: 'me', text, time });
        dialogs.push(currentDialog);  // отправляем отвеченный диалог в самый низ списка

        localStorage.setItem('social_dialogs', JSON.stringify(dialogs));
        renderRightMessages();
        completeTask('task-msg');

        chatInputEl.value = '';
        openChat(activeDialogId);
    });

    // Открытие чата по клику на сообщение или карточку «Сообщения» в правой колонке
    const messagesCardEl = document.querySelector('.messages-card');
    if (messagesCardEl) {
        messagesCardEl.addEventListener('click', (e) => {
            const item = e.target.closest('.right-col__item');
            if (item && item.dataset.dialogId) {
                switchView('messages');
                openChat(item.dataset.dialogId);
                return;
            }

            if (window.innerWidth <= 767 && e.target.closest('.right-col__title')) return;

            switchView('messages');
        });
    }

    // Переход из «Популярного» к посту (даже если открыты «Сообщения»)
    if (popularListEl) {
        popularListEl.addEventListener('click', (e) => {
            const link = e.target.closest('.left-card__popular-item');
            if (!link) return;

            e.preventDefault();
            switchView('feed', false);

            const targetId = link.getAttribute('href').slice(1);
            const targetPost = document.getElementById(targetId);
            if (targetPost) {
                targetPost.scrollIntoView({ behavior: 'smooth' });
            }
        });
    }

    // 11. Модалка профиля друга и интерактивные задачи
    const friendsData = {
        alina: {
            name: 'Алина Соколова',
            nick: '@kofe_i_bulochki',
            avatar: './img/avatar-alina.jpg',
            bio: 'Ищу самые вкусные круассаны в городе, коллекционирую красивые кружки и обожаю долгие прогулки.'
        },
        max: {
            name: 'Макс Ковалёв',
            nick: '@mandarinoviy_bro',
            avatar: './img/avatar-max.jpg',
            bio: 'Эксперт по мандаринам, выходным за городом и спонтанным поездкам с термосом.'
        },
        dasha: {
            name: 'Даша Морозова',
            nick: '@kot_v_korobke',
            avatar: './img/avatar-dasha.jpg',
            bio: 'Счастливая хозяйка рыжего кота Барсика. Знаю всё про уютные пледы и настольные игры.'
        }
    };

    const friendModal = document.getElementById('modal-friend');
    const friendMsgBtn = document.getElementById('friend-modal-msg-btn');
    let selectedFriendId = null;

    document.querySelectorAll('.friends-card .right-col__item').forEach(friendLink => {
        friendLink.addEventListener('click', (e) => {
            e.preventDefault();
            const id = friendLink.dataset.friendId;
            const friend = friendsData[id];
            if (!friend || !friendModal) return;

            selectedFriendId = id;
            document.getElementById('friend-modal-avatar').src = friend.avatar;
            document.getElementById('friend-modal-name').textContent = friend.name;
            document.getElementById('friend-modal-nick').textContent = friend.nick;
            document.getElementById('friend-modal-bio').textContent = friend.bio;

            friendModal.classList.add('is-open');
        });
    });

    if (friendMsgBtn) {
        friendMsgBtn.addEventListener('click', () => {
            friendModal.classList.remove('is-open');
            if (selectedFriendId) {
                switchView('messages');
                openChat(selectedFriendId);
            }
        });
    }

    // Интерактивный чеклист задач (зачёркивается автоматически или по клику)
    function renderTasks() {
        if (!tasksListEl) return;
        tasksListEl.querySelectorAll('.right-col__task').forEach(taskBtn => {
            taskBtn.classList.toggle('is-done', completedTasks.includes(taskBtn.dataset.taskId));
        });
    }

    function completeTask(taskId) {
        if (!completedTasks.includes(taskId)) {
            completedTasks.push(taskId);
            localStorage.setItem('social_tasks', JSON.stringify(completedTasks));
            renderTasks();
        }
    }

    if (tasksListEl) {
        renderTasks();
        tasksListEl.addEventListener('click', (e) => {
            const taskBtn = e.target.closest('.right-col__task');
            if (!taskBtn) return;

            const id = taskBtn.dataset.taskId;
            if (completedTasks.includes(id)) {
                completedTasks = completedTasks.filter(item => item !== id);
            } else {
                completedTasks.push(id);
            }
            localStorage.setItem('social_tasks', JSON.stringify(completedTasks));
            renderTasks();
        });
    }
});