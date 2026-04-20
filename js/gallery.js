/* ============================================
   Lightbox Gallery
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
  const lightbox = document.getElementById('lightbox');
  if (!lightbox) return;

  const lightboxImg = lightbox.querySelector('.lightbox__image');
  const lightboxCaption = lightbox.querySelector('.lightbox__caption');
  const closeBtn = lightbox.querySelector('.lightbox__close');
  const prevBtn = lightbox.querySelector('.lightbox__nav--prev');
  const nextBtn = lightbox.querySelector('.lightbox__nav--next');

  let currentImages = [];
  let currentIndex = 0;

  // Open lightbox from any gallery trigger
  document.querySelectorAll('[data-lightbox]').forEach(trigger => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      const group = trigger.getAttribute('data-lightbox-group') || 'default';
      currentImages = Array.from(
        document.querySelectorAll(`[data-lightbox-group="${group}"]`)
      );
      currentIndex = currentImages.indexOf(trigger);
      openLightbox();
    });
  });

  function openLightbox() {
    updateImage();
    lightbox.classList.add('lightbox--open');
    document.body.style.overflow = 'hidden';
    lightbox.focus();
  }

  function closeLightbox() {
    lightbox.classList.remove('lightbox--open');
    document.body.style.overflow = '';
    if (currentImages[currentIndex]) {
      currentImages[currentIndex].focus();
    }
  }

  function updateImage() {
    const trigger = currentImages[currentIndex];
    const src = trigger.getAttribute('data-lightbox') || trigger.getAttribute('href') || trigger.querySelector('img')?.src;
    const caption = trigger.getAttribute('data-caption') || trigger.getAttribute('alt') || '';

    lightboxImg.src = src;
    lightboxImg.alt = caption;
    if (lightboxCaption) {
      lightboxCaption.textContent = caption;
    }
  }

  function nextImage() {
    currentIndex = (currentIndex + 1) % currentImages.length;
    updateImage();
  }

  function prevImage() {
    currentIndex = (currentIndex - 1 + currentImages.length) % currentImages.length;
    updateImage();
  }

  if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
  if (nextBtn) nextBtn.addEventListener('click', nextImage);
  if (prevBtn) prevBtn.addEventListener('click', prevImage);

  // Close on backdrop click
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  // Keyboard controls
  lightbox.addEventListener('keydown', (e) => {
    switch (e.key) {
      case 'Escape': closeLightbox(); break;
      case 'ArrowRight': nextImage(); break;
      case 'ArrowLeft': prevImage(); break;
    }
  });
});
