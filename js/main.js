/* ============================================
   MIRAI Constructions — Main JS
   Mobile menu, sticky header, smooth scroll,
   UTM tracking, phone click tracking
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
  initStickyHeader();
  initMobileMenu();
  initSmoothScroll();
  initAccordions();
  captureUTMParams();
  initPhoneTracking();
});

/* ---- Sticky Header ---- */
function initStickyHeader() {
  const header = document.querySelector('.header');
  if (!header) return;

  const scrollThreshold = 50;

  function handleScroll() {
    if (window.scrollY > scrollThreshold) {
      header.classList.add('header--scrolled');
    } else {
      header.classList.remove('header--scrolled');
    }
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();
}

/* ---- Mobile Menu ---- */
function initMobileMenu() {
  const toggle = document.querySelector('.menu-toggle');
  const mobileMenu = document.querySelector('.mobile-menu');
  if (!toggle || !mobileMenu) return;

  toggle.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.contains('mobile-menu--open');
    toggle.classList.toggle('menu-toggle--active');
    mobileMenu.classList.toggle('mobile-menu--open');
    document.body.style.overflow = isOpen ? '' : 'hidden';
    toggle.setAttribute('aria-expanded', !isOpen);
  });

  // Close on link click
  mobileMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      toggle.classList.remove('menu-toggle--active');
      mobileMenu.classList.remove('mobile-menu--open');
      document.body.style.overflow = '';
      toggle.setAttribute('aria-expanded', 'false');
    });
  });

  // Mobile dropdown toggle
  const dropdownToggle = mobileMenu.querySelector('.mobile-menu__dropdown-toggle');
  const dropdownMenu = mobileMenu.querySelector('.mobile-menu__dropdown-menu');
  if (dropdownToggle && dropdownMenu) {
    dropdownToggle.addEventListener('click', () => {
      const isOpen = dropdownMenu.classList.contains('mobile-menu__dropdown-menu--open');
      dropdownMenu.classList.toggle('mobile-menu__dropdown-menu--open');
      dropdownToggle.setAttribute('aria-expanded', !isOpen);
    });
  }

  // Close on escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileMenu.classList.contains('mobile-menu--open')) {
      toggle.classList.remove('menu-toggle--active');
      mobileMenu.classList.remove('mobile-menu--open');
      document.body.style.overflow = '';
      toggle.setAttribute('aria-expanded', 'false');
      toggle.focus();
    }
  });
}

/* ---- Smooth Scroll ---- */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;

      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();
      const headerOffset = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-height')) || 80;
      const elementPosition = target.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.scrollY - headerOffset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    });
  });
}

/* ---- Accordions ---- */
function initAccordions() {
  document.querySelectorAll('.accordion__trigger').forEach(trigger => {
    trigger.addEventListener('click', () => {
      const item = trigger.closest('.accordion__item');
      const content = item.querySelector('.accordion__content');
      const isOpen = item.classList.contains('accordion__item--active');

      // Close all siblings
      const accordion = item.closest('.accordion');
      accordion.querySelectorAll('.accordion__item--active').forEach(openItem => {
        openItem.classList.remove('accordion__item--active');
        openItem.querySelector('.accordion__content').style.maxHeight = null;
        openItem.querySelector('.accordion__trigger').setAttribute('aria-expanded', 'false');
      });

      // Toggle clicked
      if (!isOpen) {
        item.classList.add('accordion__item--active');
        content.style.maxHeight = content.scrollHeight + 'px';
        trigger.setAttribute('aria-expanded', 'true');
      }
    });
  });
}

/* ---- UTM Parameter Capture ---- */
function captureUTMParams() {
  const params = new URLSearchParams(window.location.search);
  const utmKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];
  const utmData = {};

  utmKeys.forEach(key => {
    const value = params.get(key);
    if (value) {
      utmData[key] = value;
    }
  });

  if (Object.keys(utmData).length > 0) {
    sessionStorage.setItem('mirai_utm', JSON.stringify(utmData));
  }

  // Populate hidden UTM fields in forms
  const storedUTM = sessionStorage.getItem('mirai_utm');
  if (storedUTM) {
    const data = JSON.parse(storedUTM);
    document.querySelectorAll('form').forEach(form => {
      Object.entries(data).forEach(([key, value]) => {
        const hidden = form.querySelector(`input[name="${key}"]`);
        if (hidden) {
          hidden.value = value;
        }
      });
    });
  }
}

/* ---- Phone Click Tracking ---- */
function initPhoneTracking() {
  document.querySelectorAll('a[href^="tel:"]').forEach(link => {
    link.addEventListener('click', () => {
      // Google Ads conversion tracking
      if (typeof gtag === 'function') {
        gtag('event', 'conversion', {
          send_to: 'AW-XXXXXXXXX/XXXXX', // Replace with actual conversion ID
          event_callback: function() {}
        });
      }
      // Facebook Pixel tracking
      if (typeof fbq === 'function') {
        fbq('track', 'Contact');
      }
    });
  });
}

/* ---- Active nav link highlighting ---- */
(function setActiveNav() {
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav__link, .mobile-menu__link').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('nav__link--active');
    }
  });
})();
