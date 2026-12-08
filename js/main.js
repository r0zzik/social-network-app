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
    const profileBioEl = document.querySelector('.profile-card__info p');
    const profileAvatarEl = document.querySelector('.profile-card__avatar');

    const profileForm = document.getElementById('profile-form');
    const inputName = document.getElementById('input-name');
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
        profileBioEl.textContent = data.bio;
        profileAvatarEl.src = data.avatar;
        inputName.value = data.name;
        inputBio.value = data.bio;
        currentAvatarSrc = data.avatar;
    }

    const defaultProfile = {
        name: profileNameEl.textContent.trim(),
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

                // Ждём 1 кадр отрисовки, чтобы узнать точные размеры картинки на экране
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

    // Изменение размера круглой области ползунком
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

    // Вырезаем строгий квадрат 1:1 без растягивания пропорций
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

    // Сохранение профиля
    profileForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const finalAvatar = isNewPhotoUploaded ? getCroppedAvatar() : currentAvatarSrc;

        const updatedProfile = {
            name: inputName.value.trim() || defaultProfile.name,
            bio: inputBio.value.trim(),
            avatar: finalAvatar
        };

        localStorage.setItem('social_profile', JSON.stringify(updatedProfile));
        renderProfile(updatedProfile);
        cropper.hidden = true;
        isNewPhotoUploaded = false;
        fileInput.value = '';
        document.getElementById('modal-profile').classList.remove('is-open');
    });
});
