/* ==========================================================================
   IT Infrastructure Portfolio — Minimal Progressive Enhancement TS
   1. Two-state color-scheme toggle (System default <-> opposite override)
   2. Responsive header measurement (popover when narrow, inline when it fits)
   3. Scrollspy aria-current sync (with IntersectionObserver fallback)
   4. Lightweight case-study domain filter
   5. Dynamic copyright year
   ========================================================================== */

type ColorScheme = 'light' | 'dark';

// -------------------------------------------------------------------------
// 1. Two-state theme toggle (follows modern-web-guidance dark-mode-toggle)
//    Never pins a value equal to the current OS preference at toggle time;
//    removes storage entry to return to system default.
// -------------------------------------------------------------------------
const metaScheme = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
const themeToggle = document.querySelector<HTMLButtonElement>('[data-theme-toggle]');
const systemDarkQuery = window.matchMedia('(prefers-color-scheme: dark)');

const getStoredScheme = (): ColorScheme | null => {
  try {
    const value = localStorage.getItem('color-scheme');
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null;
  }
};

const applyScheme = (scheme: ColorScheme | null): void => {
  if (!metaScheme) return;
  metaScheme.content = scheme === 'light' || scheme === 'dark' ? scheme : 'light dark';
};

const getRenderedScheme = (): ColorScheme => {
  const stored = getStoredScheme();
  if (stored) return stored;
  return systemDarkQuery.matches ? 'dark' : 'light';
};

const updateToggleLabel = (): void => {
  if (!themeToggle) return;
  const next: ColorScheme = getRenderedScheme() === 'dark' ? 'light' : 'dark';
  themeToggle.setAttribute('aria-label', `Switch to ${next} theme`);
  themeToggle.setAttribute('title', `Switch to ${next} theme`);
};

if (themeToggle && metaScheme) {
  updateToggleLabel();

  themeToggle.addEventListener('click', () => {
    const target: ColorScheme = getRenderedScheme() === 'dark' ? 'light' : 'dark';
    const systemScheme: ColorScheme = systemDarkQuery.matches ? 'dark' : 'light';

    try {
      if (target === systemScheme) {
        localStorage.removeItem('color-scheme');
        applyScheme(null);
      } else {
        localStorage.setItem('color-scheme', target);
        applyScheme(target);
      }
    } catch {
      applyScheme(target === systemScheme ? null : target);
    }

    updateToggleLabel();
  });

  // Keep open tabs in sync
  window.addEventListener('storage', (event: StorageEvent) => {
    if (event.key === 'color-scheme') {
      applyScheme(getStoredScheme());
      updateToggleLabel();
    }
  });

  // Update label when OS preference changes (never deletes stored override)
  systemDarkQuery.addEventListener('change', updateToggleLabel);
}

// -------------------------------------------------------------------------
// 2. Adaptive site header navigation
//    Uses popover when collapsed, inline row when it fits.
// -------------------------------------------------------------------------
const header = document.querySelector<HTMLElement>('.site-header');
const headerInner = header?.querySelector<HTMLElement>('.header-inner') ?? null;
const siteMenu = document.getElementById('site-menu');

if (header && headerInner && siteMenu) {
  let lastWidth = 0;

  const measureHeader = (force = false): void => {
    const width = header.getBoundingClientRect().width;
    const isWide = header.classList.contains('is-wide');

    // Avoid thrashing while collapsed unless width grew or forced
    if (!force && !isWide && width <= lastWidth) return;
    lastWidth = width;

    const wasOpen =
      typeof siteMenu.matches === 'function' && siteMenu.hasAttribute('popover')
        ? siteMenu.matches(':popover-open')
        : false;

    header.classList.add('is-measuring');
    header.classList.add('is-wide');
    siteMenu.removeAttribute('popover');

    const fitsInline = headerInner.scrollWidth <= headerInner.clientWidth + 1;

    if (!fitsInline) {
      header.classList.remove('is-wide');
      siteMenu.setAttribute('popover', 'auto');
      if (wasOpen && typeof siteMenu.showPopover === 'function') {
        try {
          siteMenu.showPopover();
        } catch {
          // Ignore if browser rejects re-opening mid-layout
        }
      }
    }

    requestAnimationFrame(() => header.classList.remove('is-measuring'));
  };

  // Initial measurement
  measureHeader(true);

  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(() => measureHeader(false));
    ro.observe(header);
    ro.observe(siteMenu);
  } else {
    window.addEventListener('resize', () => measureHeader(true));
  }

  // Close mobile popover after clicking an in-page link
  siteMenu.addEventListener('click', (event: MouseEvent) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const link = target.closest('a');
    if (!link) return;
    if (siteMenu.hasAttribute('popover') && typeof siteMenu.hidePopover === 'function') {
      try {
        siteMenu.hidePopover();
      } catch {
        // Safe no-op if already closed
      }
    }
  });
}

// -------------------------------------------------------------------------
// 3. Scrollspy active-section tracking (only on single-page index)
// -------------------------------------------------------------------------
const navLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('.site-menu a[href^="#"]'));
if (navLinks.length > 0) {
  const sections = navLinks
    .map((link) => {
      const href = link.getAttribute('href');
      return href ? document.querySelector(href) : null;
    })
    .filter((section): section is Element => section !== null);

  const setActiveLink = (activeLink: HTMLAnchorElement): void => {
    for (const link of navLinks) {
      const isCurrent = link === activeLink;
      link.classList.toggle('target-current', isCurrent);
      if (isCurrent) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
    }
  };

  if (typeof CSS !== 'undefined' && typeof CSS.supports === 'function' && CSS.supports('scroll-target-group: auto')) {
    const syncAriaCurrent = (): void => {
      const currentLink = document.querySelector<HTMLAnchorElement>('.site-menu a[href^="#"]:target-current');
      if (currentLink) setActiveLink(currentLink);
    };
    syncAriaCurrent();
    document.addEventListener('scrollend', syncAriaCurrent);
  } else if ('IntersectionObserver' in window && sections.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            const match = navLinks.find((link) => link.getAttribute('href') === `#${id}`);
            if (match) setActiveLink(match);
          }
        }
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
    );

    for (const section of sections) observer.observe(section);
  }
}

// -------------------------------------------------------------------------
// 4. Case-study domain filter (progressive enhancement)
// -------------------------------------------------------------------------
const filterButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-case-filter]'));
const caseCards = Array.from(document.querySelectorAll<HTMLElement>('[data-case-category]'));

if (filterButtons.length > 0 && caseCards.length > 0) {
  for (const button of filterButtons) {
    button.addEventListener('click', () => {
      const selected = button.getAttribute('data-case-filter');

      for (const btn of filterButtons) {
        btn.setAttribute('aria-pressed', String(btn === button));
      }

      for (const card of caseCards) {
        const category = card.getAttribute('data-case-category');
        card.hidden = selected !== 'all' && category !== selected;
      }
    });
  }
}

// -------------------------------------------------------------------------
// 5. Scroll reveal (progressive enhancement)
// -------------------------------------------------------------------------
type RevealDirection = 'left' | 'right' | 'left-short' | 'right-short' | 'center' | 'up';

const revealTargets = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (revealTargets.length > 0 && !prefersReducedMotion && 'IntersectionObserver' in window) {
  document.documentElement.classList.add('reveal-enabled');

  const revealGroups = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal-group]'));
  const groupObservedItems = new Set<HTMLElement>();

  const updateRevealLayout = (): void => {
    for (const group of revealGroups) {
      const items = Array.from(group.querySelectorAll<HTMLElement>('[data-reveal]'));
      if (items.length === 0) continue;

      const fixedDir = group.getAttribute('data-reveal-direction') as RevealDirection | null;
      const isGroupMode = group.getAttribute('data-reveal-mode') === 'group';

      if (fixedDir) {
        items.forEach((item, index) => {
          item.setAttribute('data-reveal-dir', fixedDir);
          item.style.setProperty('--reveal-delay', `${index * 200}ms`);
          if (isGroupMode) groupObservedItems.add(item);
        });
        continue;
      }

      if (items.length === 1) {
        items[0].setAttribute('data-reveal-dir', 'up');
        items[0].style.setProperty('--reveal-delay', '0ms');
        continue;
      }

      // Group items into visual columns by layout offsetLeft (unaffected by CSS transform)
      const colPositions: number[] = [];
      for (const item of items) {
        const left = item.offsetLeft;
        if (!colPositions.some((pos) => Math.abs(pos - left) <= 4)) {
          colPositions.push(left);
        }
      }
      colPositions.sort((a, b) => a - b);

      const colCount = colPositions.length;

      items.forEach((item, index) => {
        if (isGroupMode) groupObservedItems.add(item);

        if (colCount <= 1) {
          // Phone / single-column view: alternate left and right with a short distance
          item.setAttribute('data-reveal-dir', index % 2 === 0 ? 'left-short' : 'right-short');
          item.style.setProperty('--reveal-delay', '0ms');
          return;
        }

        // Full-width spanning card inside a multi-column container
        if (group.clientWidth > 0 && item.offsetWidth > group.clientWidth * 0.75) {
          item.setAttribute('data-reveal-dir', 'up');
          item.style.setProperty('--reveal-delay', '0ms');
          return;
        }

        const colIndex = colPositions.findIndex((pos) => Math.abs(pos - item.offsetLeft) <= 4);
        let dir: RevealDirection;
        if (colIndex === 0) {
          dir = 'left';
        } else if (colIndex === colCount - 1) {
          dir = 'right';
        } else {
          dir = 'center';
        }

        item.setAttribute('data-reveal-dir', dir);
        item.style.setProperty('--reveal-delay', `${Math.max(0, colIndex) * 200}ms`);
      });
    }

    // Standalone [data-reveal] elements (not inside any group) span full width -> slide up
    const groupedAll = new Set<HTMLElement>(
      revealGroups.flatMap((group) => Array.from(group.querySelectorAll<HTMLElement>('[data-reveal]')))
    );
    for (const item of revealTargets) {
      if (!groupedAll.has(item)) {
        item.setAttribute('data-reveal-dir', 'up');
        item.style.setProperty('--reveal-delay', '0ms');
      }
    }
  };

  updateRevealLayout();

  if (typeof ResizeObserver !== 'undefined') {
    const revealResizeObserver = new ResizeObserver(() => updateRevealLayout());
    revealResizeObserver.observe(document.documentElement);
  } else {
    window.addEventListener('resize', updateRevealLayout);
  }

  const setRevealed = (el: HTMLElement, revealed: boolean): void => {
    el.classList.toggle('is-revealed', revealed);
  };

  const revealObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const target = entry.target as HTMLElement;

        if (entry.intersectionRatio >= 0.1) {
          if (target.hasAttribute('data-reveal-group')) {
            const items = target.querySelectorAll<HTMLElement>('[data-reveal]');
            for (const item of items) {
              setRevealed(item, true);
            }
          } else {
            setRevealed(target, true);
          }
        } else if (!entry.isIntersecting && !target.contains(document.activeElement) && document.activeElement !== target) {
          if (target.hasAttribute('data-reveal-group')) {
            const items = target.querySelectorAll<HTMLElement>('[data-reveal]');
            for (const item of items) {
              setRevealed(item, false);
            }
          } else {
            setRevealed(target, false);
          }
        }
      }
    },
    { threshold: [0, 0.1] }
  );

  requestAnimationFrame(() => {
    for (const group of revealGroups) {
      if (group.getAttribute('data-reveal-mode') === 'group') {
        revealObserver.observe(group);
      }
    }
    for (const item of revealTargets) {
      if (!groupObservedItems.has(item)) {
        revealObserver.observe(item);
      }
    }
  });
}

// -------------------------------------------------------------------------
// 6. Dynamic copyright year
// -------------------------------------------------------------------------
const yearEl = document.querySelector<HTMLElement>('[data-year]');
if (yearEl) {
  yearEl.textContent = String(new Date().getFullYear());
}
