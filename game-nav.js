// Keep the portfolio navigation available in both standalone game editions.
(() => {
  const menu = document.querySelector('.menu');
  const links = document.querySelector('#primary-navigation');
  if (!menu || !links) return;
  links.querySelector('.nav-game')?.classList.add('active');
  const closeMenu = () => {
    links.classList.remove('open');
    menu.setAttribute('aria-expanded', 'false');
    menu.setAttribute('aria-label', 'Open menu');
  };
  menu.addEventListener('click', () => {
    if (links.classList.contains('open')) {
      closeMenu();
      return;
    }
    // Visitors can browse the menu without taking damage behind it.
    const pause = document.querySelector('#pause-button');
    if (pause && !pause.disabled && pause.textContent === 'Pause') pause.click();
    links.classList.add('open');
    menu.setAttribute('aria-expanded', 'true');
    menu.setAttribute('aria-label', 'Close menu');
    links.querySelector('a')?.focus({preventScroll: true});
  });
  links.addEventListener('click', event => {
    if (event.target.closest('a')) closeMenu();
  });
  document.addEventListener('click', event => {
    if (!event.target.closest('.nav')) closeMenu();
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !links.classList.contains('open')) return;
    event.preventDefault();
    event.stopPropagation();
    closeMenu();
    menu.focus({preventScroll: true});
  }, true);
})();
