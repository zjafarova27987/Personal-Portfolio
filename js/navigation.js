(function () {
  function initializeNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('main section[id]');
    const navToggle = document.querySelector('.nav-toggle');
    const siteNav = document.getElementById('siteNavigation');

    const setMenuOpen = (isOpen) => {
      if (!navToggle || !siteNav) {
        return;
      }

      siteNav.classList.toggle('is-open', isOpen);
      navToggle.setAttribute('aria-expanded', String(isOpen));
      navToggle.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
    };

    const setActiveLink = (id) => {
      navLinks.forEach((link) => {
        const isActive = link.getAttribute('href') === `#${id}`;
        link.classList.toggle('active', isActive);
      });
    };

    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        setMenuOpen(false);

        const target = link.getAttribute('href');
        if (!target || !target.startsWith('#')) {
          return;
        }

        const id = target.slice(1);
        setActiveLink(id);
      });
    });

    if (navToggle) {
      navToggle.addEventListener('click', () => {
        const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
        setMenuOpen(!isOpen);
      });
    }

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 700) {
        setMenuOpen(false);
      }
    });

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleEntry = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        if (!visibleEntry) {
          return;
        }

        setActiveLink(visibleEntry.target.id);
      },
      {
        threshold: [0.35, 0.6, 0.9],
        rootMargin: '-10% 0px -35% 0px',
      }
    );

    sections.forEach((section) => observer.observe(section));
  }

  window.initializeNavigation = initializeNavigation;
})();
