/* Progressive enhancement: the complete portfolio remains readable without JavaScript. */
(() => {
  'use strict';
  const menu = document.querySelector('[data-menu-toggle]');
  const navigation = document.querySelector('#primary-navigation');
  const setMenu = (open) => {
    if (!menu || !navigation) return;
    menu.setAttribute('aria-expanded', String(open));
    navigation.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
    menu.querySelector('[data-menu-label]').textContent = open ? 'Close' : 'Menu';
  };
  menu?.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu?.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      menu.focus();
    }
  });
  navigation?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));
  window.matchMedia('(min-width: 768px)').addEventListener('change', event => {
    if (event.matches) setMenu(false);
  });

  const activities = [...document.querySelectorAll('details.activity')];
  const categories = [...document.querySelectorAll('[data-pcr-category]')];
  const search = document.querySelector('[data-activity-search]');
  const empty = document.querySelector('[data-search-empty]');
  const result = document.querySelector('[data-search-result]');
  document.querySelector('[data-expand-all]')?.addEventListener('click', () => {
    activities.forEach(activity => { activity.open = true; });
  });
  document.querySelector('[data-collapse-all]')?.addEventListener('click', () => {
    activities.forEach(activity => { activity.open = false; });
  });
  search?.addEventListener('input', () => {
    const query = search.value.trim().toLocaleLowerCase();
    let matches = 0;
    activities.forEach(activity => {
      const match = activity.textContent.toLocaleLowerCase().includes(query);
      activity.hidden = !match;
      if (match) {
        matches++;
        if (query) activity.open = true;
      }
    });
    categories.forEach(category => {
      category.hidden = [...category.querySelectorAll('details.activity')].every(activity => activity.hidden);
    });
    if (empty) empty.hidden = matches !== 0;
    if (result) result.textContent = query ? `${matches} ${matches === 1 ? 'activity' : 'activities'} found.` : '';
  });

  document.querySelectorAll('.pcr-nav a').forEach(link => {
    link.addEventListener('click', () => {
      if (search?.value) {
        search.value = '';
        search.dispatchEvent(new Event('input'));
      }
    });
  });
  if ('IntersectionObserver' in window && categories.length) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          document.querySelectorAll('.pcr-nav a').forEach(link => {
            link.classList.toggle('is-active', link.getAttribute('href') === `#${entry.target.id}`);
          });
        }
      });
    }, {rootMargin: '-5% 0px -75% 0px', threshold: 0});
    categories.forEach(category => observer.observe(category));
  }

  let printState = null;
  const preparePrint = () => {
    if (printState) return;
    printState = {
      activities: activities.map(activity => ({element:activity, open:activity.open, hidden:activity.hidden})),
      categories: categories.map(category => ({element:category, hidden:category.hidden})),
      emptyHidden: empty?.hidden
    };
    activities.forEach(activity => { activity.open = true; activity.hidden = false; });
    categories.forEach(category => { category.hidden = false; });
    if (empty) empty.hidden = true;
  };
  const restorePrint = () => {
    if (!printState) return;
    printState.activities.forEach(item => { item.element.open = item.open; item.element.hidden = item.hidden; });
    printState.categories.forEach(item => { item.element.hidden = item.hidden; });
    if (empty) empty.hidden = printState.emptyHidden;
    printState = null;
  };
  window.addEventListener('beforeprint', preparePrint);
  window.addEventListener('afterprint', restorePrint);
  document.querySelectorAll('[data-print]').forEach(button => button.addEventListener('click', () => {
    preparePrint();
    window.print();
  }));

  document.querySelector('[data-copy-email]')?.addEventListener('click', async (event) => {
    const button = event.currentTarget;
    const status = document.querySelector('[data-copy-status]');
    const email = button.dataset.copyEmail;
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard is unavailable');
      await navigator.clipboard.writeText(email);
      status.textContent = 'Email copied.';
    } catch {
      status.textContent = `Select and copy: ${email}`;
    }
  });
})();
