import { copyProjectLink } from './copy-link.mjs';
import { t } from './i18n.mjs';
import { setupPreviews } from './previews.mjs';

setupPreviews({ document, window, translate: t });

const status = document.querySelector('#copy-status');
const dialog = document.querySelector('#copy-dialog');
const address = document.querySelector('#copy-address');
let toastTimer;
const timers = new WeakMap();

for (const button of document.querySelectorAll('[data-copy]')) {
  button.addEventListener('click', async () => {
    if (button.disabled) return;
    button.disabled = true;
    let clipboard;
    try { clipboard = navigator.clipboard; } catch { /* Use the manual fallback. */ }
    const copied = await copyProjectLink(button.dataset.copy, clipboard);
    button.disabled = false;
    if (!copied) {
      address.value = button.dataset.copy;
      if (!dialog.open) dialog.showModal();
      address.focus();
      address.select();
      return;
    }
    clearTimeout(toastTimer);
    clearTimeout(timers.get(button));
    const label = button.querySelector('.copy-label');
    label.textContent = t('copied');
    button.classList.add('copied');
    status.textContent = t('copied');
    status.classList.add('visible');
    toastTimer = setTimeout(() => { status.classList.remove('visible'); }, 2500);
    timers.set(button, setTimeout(() => {
      label.textContent = t(label.getAttribute('data-i18n'));
      button.classList.remove('copied');
    }, 2500));
  });
}

dialog.addEventListener('click', event => {
  if (event.target === dialog) {
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  }
});
