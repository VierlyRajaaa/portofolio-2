const filterButtons = document.querySelectorAll('.filter-buttons .filter-btn');
const cards = document.querySelectorAll('.card');

filterButtons.forEach(button => {
  button.addEventListener('click', () => {
    filterButtons.forEach(btn => btn.classList.remove('active'));
    button.classList.add('active');

    const category = button.getAttribute('data-filter');

    cards.forEach(card => {
      const cardCategory = card.getAttribute('data-category');
      card.classList.toggle('hide', category !== 'all' && cardCategory !== category);
    });
  });
});

const copyEmailBtn = document.getElementById('copy-email');
if (copyEmailBtn) {
  copyEmailBtn.addEventListener('click', async () => {
    const email = copyEmailBtn.getAttribute('data-email');
    const originalText = copyEmailBtn.textContent;

    try {
      await navigator.clipboard.writeText(email);
    } catch (error) {
      const textArea = document.createElement('textarea');
      textArea.value = email;
      textArea.setAttribute('readonly', '');
      textArea.style.position = 'fixed';
      textArea.style.opacity = '0';
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
    }

    copyEmailBtn.textContent = 'Email tersalin!';
    setTimeout(() => {
      copyEmailBtn.textContent = originalText;
    }, 2000);
  });
}

const tabButtons = document.querySelectorAll('.tab-btn');
const workSection = document.getElementById('tab-work');
const projectSection = document.getElementById('tab-project');

if (workSection && projectSection) {
  tabButtons.forEach(button => {
    button.addEventListener('click', () => {
      const selected = button.getAttribute('data-tab');

      tabButtons.forEach(tab => {
        const active = tab === button;
        tab.classList.toggle('active', active);
        tab.setAttribute('aria-selected', String(active));
      });

      workSection.classList.toggle('hidden', selected !== 'work');
      projectSection.classList.toggle('hidden', selected !== 'project');
    });
  });
}

const STORAGE_KEY = 'vierly_portfolio_comments_v1';
const starButtons = document.querySelectorAll('.star-btn');
const ratingText = document.getElementById('rating-text');
const commentForm = document.getElementById('comment-form');
const nameInput = document.getElementById('nama');
const messageInput = document.getElementById('pesan');
const statusMessage = document.getElementById('status-msg');
const commentList = document.getElementById('comment-list');
const commentCount = document.getElementById('comment-count');
let selectedRating = 5;

function renderStars(rating) {
  starButtons.forEach(button => {
    button.classList.toggle('active', Number(button.dataset.value) <= rating);
  });
  ratingText.textContent = `${rating} / 5`;
}

starButtons.forEach(button => {
  button.addEventListener('click', () => {
    selectedRating = Number(button.dataset.value);
    renderStars(selectedRating);
  });
});

function readComments() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(value) ? value : [];
  } catch (error) {
    return [];
  }
}

function saveComments(comments) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(comments));
    return true;
  } catch (error) {
    return false;
  }
}

function escapeCommentRating(rating) {
  const numericRating = Number(rating);
  return Number.isInteger(numericRating) && numericRating >= 1 && numericRating <= 5
    ? numericRating
    : 5;
}

function renderComments() {
  const comments = readComments();
  commentCount.textContent = `${comments.length} komentar`;
  commentList.replaceChildren();

  if (comments.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'empty-state';
    empty.textContent = 'Belum ada komentar.';
    commentList.appendChild(empty);
    return;
  }

  comments.forEach(comment => {
    const item = document.createElement('article');
    item.className = 'comment-item';

    const top = document.createElement('div');
    top.className = 'comment-top';

    const author = document.createElement('strong');
    author.textContent = comment.name;

    const stars = document.createElement('span');
    stars.className = 'comment-stars';
    stars.textContent = '★'.repeat(escapeCommentRating(comment.rating));

    const text = document.createElement('p');
    text.textContent = comment.message;

    top.append(author, stars);
    item.append(top, text);
    commentList.appendChild(item);
  });
}

commentForm.addEventListener('submit', event => {
  event.preventDefault();

  const name = nameInput.value.trim();
  const message = messageInput.value.trim();
  if (!name || !message) {
    statusMessage.textContent = 'Nama dan komentar wajib diisi.';
    return;
  }

  const comments = readComments();
  const comment = {
    name,
    message,
    rating: selectedRating,
    createdAt: new Date().toISOString()
  };
  comments.unshift(comment);
  if (!saveComments(comments)) {
    statusMessage.textContent = 'Komentar tidak dapat disimpan oleh browser.';
    return;
  }

  commentForm.reset();
  selectedRating = 5;
  renderStars(selectedRating);
  renderComments();
  statusMessage.textContent = 'Komentar berhasil disimpan.';
});

renderStars(selectedRating);
renderComments();