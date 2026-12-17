import { addNotification, completeTask, showToast } from './tasks.js';
import { defaultProfile } from './profile.js';
import { switchView } from './messages.js';

const feedEl = document.querySelector('.feed');
const feedTopEl = document.querySelector('.feed__top');
const popularListEl = document.getElementById('popular-list');
let userPosts = JSON.parse(localStorage.getItem('social_posts')) || [];

function updateClampButtons() {
    document.querySelectorAll('.post__body').forEach(body => {
        const textEl = body.querySelector('.post__text');
        const btn = body.querySelector('.post__more-btn');
        if (textEl && btn) btn.hidden = textEl.scrollHeight <= textEl.clientHeight + 2;
    });
}

// 3 самых верхних поста с ником автора и превью
function renderPopular() {
    if (!popularListEl) return;
    const posts = Array.from(feedEl.querySelectorAll('.post')).slice(0, 3);
    popularListEl.innerHTML = posts.map(post => {
        const imgEl = post.querySelector('.post__image');
        const nick = post.querySelector('.post__nick')?.textContent.trim() || '';
        const text = post.querySelector('.post__text').textContent.trim();
        const thumb = imgEl
            ? `<img src="${imgEl.src}" alt="" class="left-card__popular-thumb">`
            : `<div class="left-card__popular-thumb"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="17" y1="10" x2="3" y2="10"/><line x1="21" y1="6" x2="3" y2="6"/><line x1="21" y1="14" x2="3" y2="14"/><line x1="17" y1="18" x2="3" y2="18"/></svg></div>`;
        return `<a href="#${post.id}" class="left-card__popular-item">${thumb}<div class="left-card__popular-body"><span class="left-card__popular-nick">${nick}</span><p class="left-card__popular-text">${text}</p></div></a>`;
    }).join('');
}

// Отрисовываем пользовательские посты сверху ленты с актуальным именем и аватаркой профиля
export function renderUserPosts() {
    document.querySelectorAll('.post--user').forEach(el => el.remove());
    const profile = JSON.parse(localStorage.getItem('social_profile')) || defaultProfile;
    const fragment = document.createDocumentFragment();

    userPosts.forEach(post => {
        const article = document.createElement('article');
        article.className = 'post post--user';
        article.id = post.id;
        article.innerHTML = `
            <div class="post__header">
                <img src="${profile.avatar}" alt="${profile.name}" class="post__avatar">
                <div class="post__meta">
                    <h3 class="post__author">${profile.name} <span class="post__nick">${profile.nick}</span></h3>
                    <time class="post__time">${post.time}</time>
                </div>
                <button type="button" class="post__delete-btn" data-delete-id="${post.id}" aria-label="Удалить пост">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
                </button>
            </div>
            <div class="post__body">
                <p class="post__text is-clamped">${post.text}</p>
                <button type="button" class="post__more-btn">Читать далее</button>
            </div>
            ${post.image ? `<img src="${post.image}" alt="Фото к посту" class="post__image">` : ''}
            <div class="post__footer">
                <button type="button" class="post__like-btn ${post.liked ? 'is-liked' : ''}" aria-label="Нравится">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
                    <span>${post.likes}</span>
                </button>
            </div>`;
        fragment.appendChild(article);
    });

    feedTopEl.after(fragment);
    updateClampButtons();
    renderPopular();
}

export function initFeed() {
    const postForm = document.getElementById('post-form');
    const postTextInput = document.getElementById('post-text-input');
    const postImageInput = document.getElementById('post-image-input');
    const postFileLabel = document.getElementById('post-file-label');
    let uploadedImg = '';

    postImageInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        postFileLabel.textContent = `Выбрано: ${file.name}`;
        const reader = new FileReader();
        reader.onload = (ev) => {
            const img = new Image();
            img.onload = () => {
                const scale = Math.min(1, 800 / img.width);
                const canvas = document.createElement('canvas');
                canvas.width = img.width * scale; canvas.height = img.height * scale;
                canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
                uploadedImg = canvas.toDataURL('image/jpeg', 0.8);
            };
            img.src = ev.target.result;
        };
        reader.readAsDataURL(file);
    });

    // Публикация нового поста
    postForm.addEventListener('submit', (e) => {
        e.preventDefault();
        // Проверка что текст поста не пустой
        if (postTextInput.value.trim() === '') {
            showToast('Напишите текст поста!');
            return;
        }
        const now = new Date();
        userPosts.unshift({
            id: `post-${Date.now()}`,
            text: postTextInput.value.trim(),
            image: uploadedImg,
            time: `Сегодня в ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`,
            likes: 0,
            liked: false
        });
        localStorage.setItem('social_posts', JSON.stringify(userPosts));
        addNotification('Вы опубликовали новый пост');
        renderUserPosts();
        completeTask('task-post');
        postForm.reset(); uploadedImg = '';
        postFileLabel.textContent = 'Прикрепить фотографию';
        document.getElementById('modal-post').classList.remove('is-open');
    });

    feedEl.addEventListener('click', (e) => {
        const likeBtn = e.target.closest('.post__like-btn');
        if (likeBtn) {
            const countEl = likeBtn.querySelector('span');
            const isLiked = likeBtn.classList.toggle('is-liked');
            const next = Number(countEl.textContent) + (isLiked ? 1 : -1);
            countEl.textContent = next;
            const postEl = likeBtn.closest('.post--user');
            if (postEl) {
                const target = userPosts.find(p => p.id === postEl.id);
                if (target) { target.likes = next; target.liked = isLiked; localStorage.setItem('social_posts', JSON.stringify(userPosts)); }
            }
        }
        const moreBtn = e.target.closest('.post__more-btn');
        if (moreBtn) {
            const clamped = moreBtn.previousElementSibling.classList.toggle('is-clamped');
            moreBtn.textContent = clamped ? 'Читать далее' : 'Свернуть';
        }
        const delBtn = e.target.closest('.post__delete-btn');
        if (delBtn) {
            userPosts = userPosts.filter(p => p.id !== delBtn.dataset.deleteId);
            localStorage.setItem('social_posts', JSON.stringify(userPosts));
            addNotification('Вы удалили свой пост');
            renderUserPosts();
        }
    });

    popularListEl?.addEventListener('click', (e) => {
        const link = e.target.closest('.left-card__popular-item');
        if (!link) return;
        e.preventDefault();
        switchView('feed', false);
        document.getElementById(link.getAttribute('href').slice(1))?.scrollIntoView({ behavior: 'smooth' });
    });

    renderUserPosts();
    window.addEventListener('resize', updateClampButtons);
}