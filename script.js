const items = [...document.querySelectorAll('.gallery-item')];
const filterButtons = [...document.querySelectorAll('.filter-button')];
const grid = document.querySelector('#gallery-grid');
const visibleCount = document.querySelector('#visible-count');
const emptyState = document.querySelector('.empty-state');
const lightbox = document.querySelector('#lightbox');
const lightboxImage = document.querySelector('.lightbox-image');
const lightboxTitle = document.querySelector('.lightbox figcaption h2');
const lightboxLocation = document.querySelector('.lightbox figcaption p');
const lightboxCount = document.querySelector('.lightbox-count');
const downloadLink = document.querySelector('.download-link');
const closeButton = document.querySelector('.lightbox-close');
let visibleItems = items;
let currentIndex = 0;
let lastFocused = null;

items.forEach(item => {
  const image = item.querySelector('img');
  const showFallback = () => image.classList.add('broken');
  image.addEventListener('error', showFallback);
  if (image.complete && image.naturalWidth === 0) showFallback();
});

filterButtons.forEach(button => button.addEventListener('click', () => {
  filterButtons.forEach(option => {
    const selected = option === button;
    option.classList.toggle('active', selected);
    option.setAttribute('aria-pressed', String(selected));
  });
  const category = button.dataset.filter;
  visibleItems = items.filter(item => category === 'all' || item.dataset.category === category);
  items.forEach(item => { item.hidden = !visibleItems.includes(item); });
  visibleCount.textContent = String(visibleItems.length).padStart(2, '0');
  emptyState.hidden = visibleItems.length > 0;
}));

function showImage(index) {
  currentIndex = (index + visibleItems.length) % visibleItems.length;
  const item = visibleItems[currentIndex];
  const image = item.querySelector('img');
  lightboxImage.src = item.dataset.full;
  lightboxImage.alt = image.alt;
  lightboxImage.classList.remove('broken');
  lightboxTitle.textContent = item.dataset.title;
  lightboxLocation.textContent = item.dataset.location;
  lightboxCount.textContent = `${String(currentIndex + 1).padStart(2, '0')} / ${String(visibleItems.length).padStart(2, '0')}`;
  downloadLink.href = item.dataset.full;
}
function openLightbox(index) {
  if (!visibleItems.length) return;
  lastFocused = document.activeElement;
  showImage(index);
  lightbox.classList.add('open');
  lightbox.setAttribute('aria-hidden', 'false');
  document.body.classList.add('lightbox-open');
  closeButton.focus();
}
function closeLightbox() {
  lightbox.classList.remove('open');
  lightbox.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('lightbox-open');
  lightboxImage.removeAttribute('src');
  if (lastFocused) lastFocused.focus();
}
items.forEach(item => item.addEventListener('click', () => openLightbox(visibleItems.indexOf(item))));
closeButton.addEventListener('click', closeLightbox);
document.querySelector('.lightbox-prev').addEventListener('click', () => showImage(currentIndex - 1));
document.querySelector('.lightbox-next').addEventListener('click', () => showImage(currentIndex + 1));
lightboxImage.addEventListener('error', () => lightboxImage.classList.add('broken'));
lightbox.addEventListener('click', event => { if (event.target === lightbox) closeLightbox(); });
document.addEventListener('keydown', event => {
  if (!lightbox.classList.contains('open')) return;
  if (event.key === 'Escape') closeLightbox();
  if (event.key === 'ArrowLeft') showImage(currentIndex - 1);
  if (event.key === 'ArrowRight') showImage(currentIndex + 1);
  if (event.key === 'Tab') {
    const controls = [...lightbox.querySelectorAll('button, a')];
    const first = controls[0], last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }
});

