import { addNotification, completeTask, showToast } from './tasks.js';
import { renderUserPosts } from './feed.js';
import { switchView, openChat } from './messages.js';

export const defaultProfile = {
    name: document.querySelector('.profile-card__name').textContent.trim(),
    nick: document.querySelector('.profile-card__nick').textContent.trim(),
    bio: document.querySelector('.profile-card__info p').textContent.trim(),
    avatar: document.querySelector('.profile-card__avatar').getAttribute('src')
};

export function initProfile() {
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

    let currentAvatarSrc = defaultProfile.avatar;
    let isNewPhoto = false;

    function renderProfile(data) {
        document.querySelector('.profile-card__name').textContent = data.name;
        document.querySelector('.profile-card__nick').textContent = data.nick;
        document.querySelector('.profile-card__info p').textContent = data.bio;
        document.querySelector('.profile-card__avatar').src = data.avatar;
        inputName.value = data.name;
        inputNick.value = data.nick;
        inputBio.value = data.bio;
        currentAvatarSrc = data.avatar;
    }

    renderProfile(JSON.parse(localStorage.getItem('social_profile')) || defaultProfile);

    // Загрузка файла с компьютера
    fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
            cropperImg.onload = () => {
                cropper.hidden = false;
                isNewPhoto = true;
                requestAnimationFrame(() => {
                    const max = Math.floor(Math.min(cropperImg.clientWidth, cropperImg.clientHeight));
                    const size = Math.min(140, max);
                    cropperSize.min = Math.min(50, max);
                    cropperSize.max = max;
                    cropperSize.value = size;
                    cropperCircle.style.width = `${size}px`;
                    cropperCircle.style.height = `${size}px`;
                    cropperCircle.style.left = `${Math.round((cropperImg.clientWidth - size) / 2)}px`;
                    cropperCircle.style.top = `${Math.round((cropperImg.clientHeight - size) / 2)}px`;
                });
            };
            cropperImg.src = ev.target.result;
        };
        reader.readAsDataURL(file);
    });

    // Изменение размера круга ползунком
    cropperSize.addEventListener('input', () => {
        const size = Number(cropperSize.value);
        cropperCircle.style.width = `${size}px`;
        cropperCircle.style.height = `${size}px`;
        if (cropperCircle.offsetLeft > cropperBox.clientWidth - size) cropperCircle.style.left = `${Math.max(0, cropperBox.clientWidth - size)}px`;
        if (cropperCircle.offsetTop > cropperBox.clientHeight - size) cropperCircle.style.top = `${Math.max(0, cropperBox.clientHeight - size)}px`;
    });

    // Перетаскивание круга мышкой и пальцем
    let dragging = false, sx = 0, sy = 0, ol = 0, ot = 0;
    cropperCircle.addEventListener('pointerdown', (e) => {
        dragging = true; sx = e.clientX; sy = e.clientY;
        ol = cropperCircle.offsetLeft; ot = cropperCircle.offsetTop;
        cropperCircle.setPointerCapture(e.pointerId);
    });
    cropperCircle.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        cropperCircle.style.left = `${Math.max(0, Math.min(ol + e.clientX - sx, cropperBox.clientWidth - cropperCircle.offsetWidth))}px`;
        cropperCircle.style.top = `${Math.max(0, Math.min(ot + e.clientY - sy, cropperBox.clientHeight - cropperCircle.offsetHeight))}px`;
    });
    cropperCircle.addEventListener('pointerup', () => dragging = false);

    // Вырезаем строгий квадрат 1:1
    function getCroppedAvatar() {
        const scale = cropperImg.naturalWidth / cropperImg.clientWidth;
        const canvas = document.createElement('canvas');
        canvas.width = 200; canvas.height = 200;
        canvas.getContext('2d').drawImage(cropperImg, cropperCircle.offsetLeft * scale, cropperCircle.offsetTop * scale, cropperCircle.offsetWidth * scale, cropperCircle.offsetWidth * scale, 0, 0, 200, 200);
        return canvas.toDataURL('image/jpeg', 0.85);
    }

    // Сохранение формы профиля
    profileForm.addEventListener('submit', (e) => {
        e.preventDefault();
        // Проверка что имя больше 2 символов
        if (inputName.value.trim().length < 2) {
            showToast('Введите имя (минимум 2 буквы)');
            return;
        }
        let nick = inputNick.value.trim() || defaultProfile.nick;
        if (!nick.startsWith('@')) nick = `@${nick}`;
        const updated = {
            name: inputName.value.trim() || defaultProfile.name,
            nick,
            bio: inputBio.value.trim(),
            avatar: isNewPhoto ? getCroppedAvatar() : currentAvatarSrc
        };

        localStorage.setItem('social_profile', JSON.stringify(updated));
        renderProfile(updated);
        cropper.hidden = true; isNewPhoto = false; fileInput.value = '';
        addNotification('Вы обновили профиль');
        renderUserPosts();
        completeTask('task-profile');
        document.getElementById('modal-profile').classList.remove('is-open');
    });

    // Модалка профиля друга
    const friendsData = {
        alina: { name: 'Алина Соколова', nick: '@kofe_i_bulochki', avatar: './img/avatar-alina.jpg', bio: 'Ищу самые вкусные круассаны в городе, коллекционирую красивые кружки и обожаю долгие прогулки.' },
        max: { name: 'Макс Ковалёв', nick: '@mandarinoviy_bro', avatar: './img/avatar-max.jpg', bio: 'Эксперт по мандаринам, выходным за городом и спонтанным поездкам с термосом.' },
        dasha: { name: 'Даша Морозова', nick: '@kot_v_korobke', avatar: './img/avatar-dasha.jpg', bio: 'Счастливая хозяйка рыжего кота Барсика. Знаю всё про уютные пледы и настольные игры.' }
    };
    const friendModal = document.getElementById('modal-friend');
    let selectedFriendId = null;

    document.querySelectorAll('.friends-card .right-col__item').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const f = friendsData[link.dataset.friendId];
            if (!f || !friendModal) return;
            selectedFriendId = link.dataset.friendId;
            document.getElementById('friend-modal-avatar').src = f.avatar;
            document.getElementById('friend-modal-name').textContent = f.name;
            document.getElementById('friend-modal-nick').textContent = f.nick;
            document.getElementById('friend-modal-bio').textContent = f.bio;
            friendModal.classList.add('is-open');
        });
    });

    document.getElementById('friend-modal-msg-btn')?.addEventListener('click', () => {
        friendModal.classList.remove('is-open');
        if (selectedFriendId) { switchView('messages'); openChat(selectedFriendId); }
    });
}