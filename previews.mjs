export function setupPreviews({ document, window, translate }) {
  const cards = [...document.querySelectorAll('[data-preview-card]')];
  let active = null;
  const states = new Map();
  function close(card) {
    const state = states.get(card);
    const panel = card.querySelector('[data-preview-panel]');
    const hadFocus = panel.contains(document.activeElement);
    if (state) {
      clearTimeout(state.timeout);
      state.observer?.disconnect();
      window.removeEventListener('resize', state.resize);
      state.frame.remove();
      states.delete(card);
    }
    card.querySelector('[data-preview-toggle]').setAttribute('aria-expanded', 'false');
    panel.setAttribute('inert', '');
    panel.setAttribute('aria-hidden', 'true');
    card.classList.remove('expanded');
    if (hadFocus) card.querySelector('[data-preview-toggle]').focus();
    if (active === card) active = null;
  }
  function open(card) {
    if (active === card) { close(card); return; }
    if (active) close(active);
    active = card;
    const panel = card.querySelector('[data-preview-panel]');
    const viewport = card.querySelector('[data-device-viewport]');
    const status = card.querySelector('[data-preview-status]');
    const retry = card.querySelector('[data-preview-retry]');
    panel.removeAttribute('inert');
    panel.setAttribute('aria-hidden', 'false');
    card.classList.add('expanded');
    card.querySelector('[data-preview-toggle]').setAttribute('aria-expanded', 'true');
    status.setAttribute('data-i18n', 'loadingApp');
    status.textContent = translate('loadingApp');
    status.hidden = false;
    retry.hidden = true;
    const frame = document.createElement('iframe');
    frame.title = card.dataset.appName;
    frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-modals allow-downloads');
    frame.setAttribute('allow', 'autoplay; microphone; camera; clipboard-write; fullscreen; picture-in-picture');
    frame.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
    frame.setAttribute('width', '390');
    frame.setAttribute('height', '820');
    const state = {frame};
    const stillActive = () => states.get(card) === state;
    const failed = () => {
      if (!stillActive()) return;
      status.setAttribute('data-i18n', 'loadHelp');
      status.textContent = translate('loadHelp');
      status.hidden = false;
      retry.hidden = false;
    };
    frame.addEventListener('load', () => {
      if (!stillActive()) return;
      clearTimeout(state.timeout);
      status.hidden = true;
      retry.hidden = true;
    });
    frame.addEventListener('error', failed);
    state.resize = () => {
      if (!stillActive()) return;
      const width = viewport.getBoundingClientRect().width;
      if (width > 0) frame.style.transform = `scale(${width / 390})`;
    };
    states.set(card, state);
    // No iframe, network requests or hidden audio before an explicit expansion.
    frame.src = card.dataset.appUrl;
    viewport.append(frame);
    state.resize();
    if (typeof window.ResizeObserver === 'function') {
      state.observer = new window.ResizeObserver(state.resize);
      state.observer.observe(viewport);
    } else window.addEventListener('resize', state.resize);
    state.timeout = setTimeout(failed, 18000);
  }
  for (const card of cards) {
    card.querySelector('[data-preview-toggle]').addEventListener('click', () => open(card));
    card.querySelector('[data-preview-close]').addEventListener('click', () => close(card));
    card.querySelector('[data-preview-retry]').addEventListener('click', () => { close(card); open(card); });
    card.addEventListener('keydown', event => {
      if (event.key === 'Escape' && active === card) { event.preventDefault(); close(card); }
    });
  }
  return { closeAll() { if (active) close(active); } };
}
