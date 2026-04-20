/* ============================================
   Portfolio Category Filtering
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
  const filterBtns = document.querySelectorAll('[data-filter]');
  const projects = document.querySelectorAll('[data-category]');

  if (!filterBtns.length || !projects.length) return;

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter');

      // Update active button
      filterBtns.forEach(b => b.classList.remove('filter-btn--active'));
      btn.classList.add('filter-btn--active');

      // Filter projects
      projects.forEach(project => {
        const category = project.getAttribute('data-category');
        const shouldShow = filter === 'all' || category === filter;

        if (shouldShow) {
          project.style.display = '';
          requestAnimationFrame(() => {
            project.style.opacity = '1';
            project.style.transform = 'scale(1)';
          });
        } else {
          project.style.opacity = '0';
          project.style.transform = 'scale(0.95)';
          setTimeout(() => {
            project.style.display = 'none';
          }, 300);
        }
      });
    });
  });
});
