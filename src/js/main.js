/* Interações leves, sem bibliotecas externas. */
(() => {
  const root = document.documentElement;
  const menuButton = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('.primary-navigation');
  const progressBar = document.querySelector('#reading-progress-bar');
  const year = document.querySelector('#current-year');
  const heroVideo = document.querySelector('.hero-video');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  if (year) year.textContent = String(new Date().getFullYear());

  const closeMenu = () => {
    if (!menuButton || !navigation) return;
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Abrir menu');
    navigation.classList.remove('is-open');
  };

  if (menuButton && navigation) {
    menuButton.addEventListener('click', () => {
      const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
      menuButton.setAttribute('aria-expanded', String(!isOpen));
      menuButton.setAttribute('aria-label', isOpen ? 'Abrir menu' : 'Fechar menu');
      navigation.classList.toggle('is-open', !isOpen);
    });

    navigation.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeMenu();
    });
    document.addEventListener('click', (event) => {
      if (!navigation.contains(event.target) && !menuButton.contains(event.target)) closeMenu();
    });
  }

  const updateProgress = () => {
    if (!progressBar) return;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = scrollable > 0 ? window.scrollY / scrollable : 0;
    progressBar.style.width = `${Math.min(100, Math.max(0, ratio * 100))}%`;
  };
  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress);
  updateProgress();

  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion.matches) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

  // Vídeo de fundo: respeita "reduzir movimento" e economia de dados, mas o visitante pode ligar no botão.
  const toggle = document.querySelector('.video-toggle');
  if (heroVideo && toggle) {
    const saveData = Boolean(navigator.connection && navigator.connection.saveData);
    let wanted = !(reduceMotion.matches || saveData);
    let visible = true;
    const sync = () => {
      if (wanted && visible) heroVideo.play().catch(() => {});
      else heroVideo.pause();
      toggle.textContent = wanted ? 'Pausar vídeo' : 'Animar vídeo';
    };
    if (!wanted) heroVideo.removeAttribute('autoplay');
    toggle.addEventListener('click', () => { wanted = !wanted; sync(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(heroVideo);
    }
    sync();
  }
})();

// Efeito de digitação no cargo
(() => {
  const el = document.querySelector('#typed');
  if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const words = el.dataset.words.split('|');
  let word = 0, size = words[0].length, step = -1;
  const tick = () => {
    size += step;
    el.textContent = words[word].slice(0, size);
    let wait = step > 0 ? 80 : 40;
    if (size === 0) { step = 1; word = (word + 1) % words.length; }
    else if (size === words[word].length) { step = -1; wait = 1800; }
    setTimeout(tick, wait);
  };
  setTimeout(tick, 1800);
})();
