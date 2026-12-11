function redirectPreviousLink() {
  const previous = [...document.querySelectorAll('[data-previous-id]')].find(
    (target) => `#${target.dataset.previousId}` === window.location.hash,
  );
  if (previous) window.location.replace(`#${previous.id}`);
}

redirectPreviousLink();
window.addEventListener('hashchange', redirectPreviousLink);

const viewer = document.querySelector('#photo-viewer');

if (typeof viewer.showModal === 'function') {
  const viewerImage = new Image();
  viewer.prepend(viewerImage);
  let activePhoto;

  for (const link of document.querySelectorAll('.photo-link')) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || viewer.open) return;

      event.preventDefault();
      activePhoto = link;
      const thumbnail = link.querySelector('img');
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
