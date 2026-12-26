(() => {
  const root = document.documentElement;
  const cookiePath = new URL('.', document.currentScript.src).pathname;
  const cookieAge = 60 * 60 * 24 * 180;
  function readCookie(name) {
    try {
      const item = document.cookie.split('; ').find(part => part.startsWith(name + '='));
      return item ? decodeURIComponent(item.slice(name.length + 1)) : '';
    } catch { return ''; }
  }
  function writeCookie(name, value, age = cookieAge) {
    try {
      document.cookie = name + '=' + encodeURIComponent(value) + '; Path=' + cookiePath +
        '; Max-Age=' + age + '; SameSite=Lax' + (location.protocol === 'https:' ? '; Secure' : '');
    } catch { /* The site remains usable if cookies are unavailable. */ }
  }
  const banner = document.querySelector('[data-cookie-banner]');
  const settings = document.querySelector('#cookie-settings');
  const contrast = document.querySelector('[data-contrast]');
  let choice = readCookie('hbh_cookie_choice');
  if (!['necessary', 'preferences'].includes(choice)) choice = '';
  let highContrast = choice === 'preferences' && readCookie('hbh_contrast') === '1';
  function displayContrast() {
    root.classList.toggle('high-contrast', highContrast);
    if (contrast) contrast.setAttribute('aria-pressed', String(highContrast));
  }
  function displayChoice() {
    if (banner) banner.hidden = Boolean(choice);
    document.querySelectorAll('[data-choice-status]').forEach(el => {
      el.textContent = choice === 'preferences' ? 'Preference cookies are allowed.' :
        choice === 'necessary' ? 'Only the cookie choice is saved.' : 'No cookie choice has been saved.';
    });
  }
  function setChoice(value) {
    const moveFocus = banner && banner.contains(document.activeElement);
    choice = value;
    writeCookie('hbh_cookie_choice', value);
    if (value === 'preferences') writeCookie('hbh_contrast', highContrast ? '1' : '0');
    else writeCookie('hbh_contrast', '', 0);
    displayChoice();
    if (settings && settings.open) settings.close();
    if (moveFocus) document.querySelector('#main').focus();
  }
  document.querySelectorAll('[data-cookie-choice]').forEach(button => {
    button.addEventListener('click', () => setChoice(button.dataset.cookieChoice));
  });
  document.querySelectorAll('[data-cookie-settings]').forEach(button => {
    button.hidden = !settings;
    button.addEventListener('click', () => { if (settings) settings.showModal(); });
  });
  if (settings) settings.querySelector('[data-close-settings]').addEventListener('click', () => settings.close());
  if (contrast) {
    contrast.hidden = false;
    contrast.addEventListener('click', () => {
      highContrast = !highContrast;
      displayContrast();
      if (choice === 'preferences') writeCookie('hbh_contrast', highContrast ? '1' : '0');
    });
  }
  displayContrast();
  displayChoice();

  const menus = [...document.querySelectorAll('.site-nav details')];
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') menus.forEach(menu => {
      if (menu.open) { menu.open = false; menu.querySelector('summary').focus(); }
    });
  });
  document.addEventListener('click', event => {
    menus.forEach(menu => { if (menu.open && !menu.contains(event.target)) menu.open = false; });
  });

  const links = [...document.querySelectorAll('[data-photo]')];
  const viewer = document.querySelector('#photo-viewer');
  if (viewer && links.length && typeof viewer.showModal === 'function') {
    const image = viewer.querySelector('img');
    const counter = viewer.querySelector('[data-photo-count]');
    let current = 0;
    let opener;
    function show(index) {
      current = (index + links.length) % links.length;
      image.src = links[current].href;
      image.alt = links[current].dataset.caption;
      counter.textContent = 'Photo ' + (current + 1) + ' of ' + links.length;
    }
    links.forEach((link, index) => link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      show(index);
      viewer.showModal();
      viewer.querySelector('[data-close-photo]').focus();
    }));
    viewer.querySelector('[data-close-photo]').addEventListener('click', () => viewer.close());
    viewer.querySelector('[data-prev-photo]').addEventListener('click', () => show(current - 1));
    viewer.querySelector('[data-next-photo]').addEventListener('click', () => show(current + 1));
    viewer.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        show(current + (event.key === 'ArrowRight' ? 1 : -1));
      }
    });
    viewer.addEventListener('close', () => {
      image.removeAttribute('src');
      if (opener) opener.focus();
    });
  }
  const form = document.querySelector('[data-email-form]');
  if (form) form.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(form);
    const body = 'Name: ' + (data.get('name') || '') + '\nEmail: ' + data.get('email') +
      '\nProject details:\n' + data.get('message');
    const status = document.querySelector('[data-form-status]');
    if (status) status.textContent = 'Your email app should open. Please send the message from your email app.';
    location.href = 'mailto:Hbhconstructioninc@gmail.com?subject=' +
      encodeURIComponent('HBH Construction project inquiry') + '&body=' + encodeURIComponent(body);
  });
})();
