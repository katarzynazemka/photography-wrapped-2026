function redirectPreviousLink() {
  const previous = [...document.querySelectorAll('[data-previous-id]')].find(
    (target) => `#${target.dataset.previousId}` === window.location.hash,
  );
  if (previous) window.location.replace(`#${previous.id}`);
}

redirectPreviousLink();
window.addEventListener('hashchange', redirectPreviousLink);

const masthead = document.querySelector('.masthead');
const menuToggle = masthead.querySelector('.menu-toggle');
const siteMenu = masthead.querySelector('#site-menu');

function isMenuOpen() {
  return menuToggle.getAttribute('aria-expanded') === 'true';
}

function setMenuOpen(open) {
  menuToggle.setAttribute('aria-expanded', String(open));
}

menuToggle.addEventListener('click', () => setMenuOpen(!isMenuOpen()));
siteMenu.addEventListener('click', (event) => {
  if (event.target.closest('a')) setMenuOpen(false);
});
document.addEventListener('click', (event) => {
  if (isMenuOpen() && !masthead.contains(event.target)) setMenuOpen(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && isMenuOpen()) {
    setMenuOpen(false);
    menuToggle.focus();
  }
});
masthead.dataset.menuReady = '';

if ('ResizeObserver' in window) {
  new ResizeObserver(() => {
    const height = masthead.getBoundingClientRect().height;
    document.documentElement.style.setProperty('--masthead-clearance', `${height}px`);
  }).observe(masthead);
}

const viewer = document.querySelector('#photo-viewer');

if (typeof viewer.showModal === 'function') {
  const stage = viewer.querySelector('.viewer-stage');
  const caption = viewer.querySelector('.viewer-caption');
  const captionToggle = viewer.querySelector('.viewer-caption-toggle');
  const captionTitle = caption.querySelector('h2');
  const captionText = caption.querySelector('p');
  const viewerImage = new Image();
  stage.prepend(viewerImage);
  let activePhoto;

  function setCaptionOpen(open) {
    caption.hidden = !open;
    captionToggle.setAttribute('aria-expanded', String(open));
  }

  captionToggle.addEventListener('click', () => setCaptionOpen(caption.hidden));

  for (const link of document.querySelectorAll('.photo-link')) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || viewer.open) return;

      event.preventDefault();
      activePhoto = link;
      const thumbnail = link.querySelector('img');
      const sourceCaption = link.closest('figure').querySelector('figcaption');
      stage.style.setProperty('--photo-ratio', thumbnail.getAttribute('width') / thumbnail.getAttribute('height'));
      captionTitle.textContent = sourceCaption.querySelector('h3').textContent;
      captionText.textContent = sourceCaption.querySelector('p:not(.distinction)').textContent;
      setCaptionOpen(false);
      viewerImage.alt = thumbnail.alt;
      viewerImage.src = link.href;
      viewer.showModal();
    });
  }

  viewer.addEventListener('close', () => {
    viewerImage.removeAttribute('src');
    activePhoto?.focus({ preventScroll: true });
  });
}

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const reveal = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;

      entry.target.classList.add('in-view');
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.12 });

  for (const item of document.querySelectorAll('.chapter-head, .photo-link')) {
    reveal.observe(item);
  }
}
